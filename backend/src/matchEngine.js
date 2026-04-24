// cricket-broadcast/backend/src/matchEngine.js
// Core cricket logic and state management

function createInitialMatchState() {
  return {
    matchId: null,
    status: 'NOT_STARTED', // NOT_STARTED, INNINGS1, INNINGS2, COMPLETE
    teams: {
      team1: { name: '', shortName: '' },
      team2: { name: '', shortName: '' }
    },
    totalOvers: 20,
    currentInnings: 1,
    battingTeam: 'team1',
    bowlingTeam: 'team2',
    innings: {
      1: createInningsState(),
      2: createInningsState()
    },
    lastEvent: null, // 'FOUR', 'SIX', 'WICKET', 'WIDE', 'NOBALL', null
    lastEventTimestamp: null,
    ballHistory: []
  };
}

function createInningsState() {
  return {
    runs: 0,
    wickets: 0,
    overs: 0,
    balls: 0, // legal balls in current over
    extras: { wide: 0, noBall: 0, bye: 0, legBye: 0, total: 0 },
    runRate: 0,
    batsmen: {
      striker: null,
      nonStriker: null
    },
    currentBowler: null,
    players: {}, // keyed by player name: { name, runs, balls, fours, sixes, isOut, howOut }
    bowlers: {}, // keyed by player name: { name, overs, balls, runs, wickets, wides, noBalls }
    fallOfWickets: [],
    partnerships: []
  };
}

class MatchEngine {
  constructor() {
    this.state = createInitialMatchState();
  }

  getState() {
    return JSON.parse(JSON.stringify(this.state));
  }

  startMatch({ team1Name, team2Name, totalOvers, battingTeam }) {
    this.state = createInitialMatchState();
    this.state.matchId = Date.now().toString();
    this.state.teams.team1.name = team1Name;
    this.state.teams.team1.shortName = team1Name.substring(0, 3).toUpperCase();
    this.state.teams.team2.name = team2Name;
    this.state.teams.team2.shortName = team2Name.substring(0, 3).toUpperCase();
    this.state.totalOvers = parseInt(totalOvers) || 20;
    this.state.battingTeam = battingTeam || 'team1';
    this.state.bowlingTeam = battingTeam === 'team1' ? 'team2' : 'team1';
    this.state.status = 'INNINGS1';
    this.state.currentInnings = 1;
    return this.getState();
  }

  setOpeners({ striker, nonStriker }) {
    const inn = this._currentInnings();
    inn.batsmen.striker = striker;
    inn.batsmen.nonStriker = nonStriker;
    if (!inn.players[striker]) {
      inn.players[striker] = this._newBatsmanRecord(striker);
    }
    if (!inn.players[nonStriker]) {
      inn.players[nonStriker] = this._newBatsmanRecord(nonStriker);
    }
    return this.getState();
  }

  setBowler({ name }) {
    const inn = this._currentInnings();
    inn.currentBowler = name;
    if (!inn.bowlers[name]) {
      inn.bowlers[name] = this._newBowlerRecord(name);
    }
    return this.getState();
  }

  addBall({ type, runs, extraType, wicketType, outBatsmanName, newBatsmanName }) {
    const inn = this._currentInnings();
    if (!inn.batsmen.striker || !inn.currentBowler) {
      throw new Error('Set openers and bowler first');
    }

    const ballRecord = {
      innings: this.state.currentInnings,
      over: inn.overs,
      ball: inn.balls,
      striker: inn.batsmen.striker,
      nonStriker: inn.batsmen.nonStriker,
      bowler: inn.currentBowler,
      type,
      runs: runs || 0,
      extraType: extraType || null,
      wicketType: wicketType || null,
      outBatsmanName: outBatsmanName || null,
      newBatsmanName: newBatsmanName || null,
      scoreSnapshot: { runs: inn.runs, wickets: inn.wickets }
    };

    this.state.lastEvent = null;
    this.state.lastEventTimestamp = Date.now();

    const bowler = inn.bowlers[inn.currentBowler];
    const striker = inn.players[inn.batsmen.striker];

    if (type === 'NORMAL') {
      const r = parseInt(runs) || 0;
      inn.runs += r;
      striker.runs += r;
      striker.balls += 1;
      bowler.runs += r;
      bowler.balls += 1;
      inn.balls += 1;

      if (r === 4) { striker.fours += 1; this.state.lastEvent = 'FOUR'; }
      if (r === 6) { striker.sixes += 1; this.state.lastEvent = 'SIX'; }

      // Rotate strike on odd runs
      if (r % 2 !== 0) this._rotateStrike();

      this._checkOverCompletion(inn, bowler);

    } else if (type === 'WIDE') {
      inn.runs += 1 + (parseInt(runs) || 0);
      inn.extras.wide += 1 + (parseInt(runs) || 0);
      inn.extras.total += 1 + (parseInt(runs) || 0);
      bowler.runs += 1 + (parseInt(runs) || 0);
      bowler.wides += 1;
      // Wide does NOT count as legal ball

    } else if (type === 'NO_BALL') {
      const r = parseInt(runs) || 0;
      inn.runs += 1 + r;
      inn.extras.noBall += 1;
      inn.extras.total += 1;
      bowler.runs += 1 + r;
      bowler.noBalls += 1;
      // Runs off bat credited to batsman
      if (extraType === 'BAT') {
        striker.runs += r;
        if (r === 4) striker.fours += 1;
        if (r === 6) striker.sixes += 1;
      }
      if (r === 6) { this.state.lastEvent = 'SIX'; }
      if (r === 4 && extraType === 'BAT') { this.state.lastEvent = 'FOUR'; }
      striker.balls += 1;
      // No ball does NOT count as legal ball for over

    } else if (type === 'BYE') {
      const r = parseInt(runs) || 0;
      inn.runs += r;
      inn.extras.bye += r;
      inn.extras.total += r;
      inn.balls += 1;
      striker.balls += 1;
      bowler.balls += 1;
      if (r % 2 !== 0) this._rotateStrike();
      this._checkOverCompletion(inn, bowler);

    } else if (type === 'LEG_BYE') {
      const r = parseInt(runs) || 0;
      inn.runs += r;
      inn.extras.legBye += r;
      inn.extras.total += r;
      inn.balls += 1;
      striker.balls += 1;
      bowler.balls += 1;
      if (r % 2 !== 0) this._rotateStrike();
      this._checkOverCompletion(inn, bowler);

    } else if (type === 'WICKET') {
      const r = parseInt(runs) || 0;
      inn.runs += r;
      inn.wickets += 1;
      bowler.balls += 1;
      bowler.runs += r;
      inn.balls += 1;

      const outBatsman = outBatsmanName || inn.batsmen.striker;
      if (inn.players[outBatsman]) {
        inn.players[outBatsman].runs += r;
        inn.players[outBatsman].balls += 1;
        inn.players[outBatsman].isOut = true;
        inn.players[outBatsman].howOut = wicketType || 'DISMISSED';
      }

      // Only catch/bowled/lbw etc. count as bowler's wicket (not run outs)
      if (wicketType !== 'RUN_OUT') {
        bowler.wickets += 1;
      }

      this.state.lastEvent = 'WICKET';

      inn.fallOfWickets.push({
        wicket: inn.wickets,
        score: inn.runs,
        batsman: outBatsman,
        overs: `${inn.overs}.${inn.balls}`
      });

      // Replace dismissed batsman
      if (outBatsman === inn.batsmen.striker) {
        inn.batsmen.striker = newBatsmanName || null;
      } else {
        inn.batsmen.nonStriker = newBatsmanName || null;
      }

      if (newBatsmanName) {
        if (!inn.players[newBatsmanName]) {
          inn.players[newBatsmanName] = this._newBatsmanRecord(newBatsmanName);
        }
      }

      if (r % 2 !== 0) this._rotateStrike();
      this._checkOverCompletion(inn, bowler);
    }

    this._recalcRunRate(inn);
    ballRecord.lastEvent = this.state.lastEvent;
    this.state.ballHistory.push(ballRecord);
    return this.getState();
  }

  undoLastBall() {
    if (this.state.ballHistory.length === 0) return this.getState();
    
    const last = this.state.ballHistory.pop();
    // Reload from ballHistory by replaying - simpler: restore snapshot
    // For simplicity, restore the score snapshot and recalculate
    // Full undo: rebuild innings from ballHistory
    this._rebuildInningsFromHistory();
    this.state.lastEvent = null;
    return this.getState();
  }

  _rebuildInningsFromHistory() {
    // Save team/match config
    const config = {
      matchId: this.state.matchId,
      teams: this.state.teams,
      totalOvers: this.state.totalOvers,
      battingTeam: this.state.battingTeam,
      bowlingTeam: this.state.bowlingTeam,
      status: this.state.status,
      currentInnings: this.state.currentInnings
    };

    this.state.innings[1] = createInningsState();
    this.state.innings[2] = createInningsState();

    const history = [...this.state.ballHistory];
    this.state.ballHistory = [];

    // Restore openers/bowler context from history
    // We need to replay - but we need the striker/nonStriker/bowler at each point
    // They are stored in ballRecord, so we replay
    for (const ball of history) {
      const inn = this.state.innings[ball.innings];
      inn.batsmen.striker = ball.striker;
      inn.batsmen.nonStriker = ball.nonStriker;
      inn.currentBowler = ball.bowler;

      if (!inn.players[ball.striker]) inn.players[ball.striker] = this._newBatsmanRecord(ball.striker);
      if (!inn.players[ball.nonStriker]) inn.players[ball.nonStriker] = this._newBatsmanRecord(ball.nonStriker);
      if (!inn.bowlers[ball.bowler]) inn.bowlers[ball.bowler] = this._newBowlerRecord(ball.bowler);

      this.addBall({
        type: ball.type,
        runs: ball.runs,
        extraType: ball.extraType,
        wicketType: ball.wicketType,
        outBatsmanName: ball.outBatsmanName,
        newBatsmanName: ball.newBatsmanName
      });
    }

    Object.assign(this.state, config);
  }

  startNextInnings({ striker, nonStriker, bowler }) {
    if (this.state.currentInnings === 2) throw new Error('Match already in 2nd innings');
    this.state.currentInnings = 2;
    this.state.status = 'INNINGS2';

    // Swap batting/bowling teams
    const tmp = this.state.battingTeam;
    this.state.battingTeam = this.state.bowlingTeam;
    this.state.bowlingTeam = tmp;

    const inn = this.state.innings[2];
    inn.batsmen.striker = striker;
    inn.batsmen.nonStriker = nonStriker;
    inn.players[striker] = this._newBatsmanRecord(striker);
    inn.players[nonStriker] = this._newBatsmanRecord(nonStriker);
    inn.currentBowler = bowler;
    inn.bowlers[bowler] = this._newBowlerRecord(bowler);
    this.state.lastEvent = null;
    return this.getState();
  }

  endMatch() {
    this.state.status = 'COMPLETE';
    this.state.lastEvent = null;
    return this.getState();
  }

  resetMatch() {
    this.state = createInitialMatchState();
    return this.getState();
  }

  swapStrike() {
    this._rotateStrike();
    return this.getState();
  }

  changeStriker({ name }) {
    const inn = this._currentInnings();
    if (!inn.players[name]) inn.players[name] = this._newBatsmanRecord(name);
    inn.batsmen.striker = name;
    return this.getState();
  }

  changeNonStriker({ name }) {
    const inn = this._currentInnings();
    if (!inn.players[name]) inn.players[name] = this._newBatsmanRecord(name);
    inn.batsmen.nonStriker = name;
    return this.getState();
  }

  toggleScorecard({ show }) {
    this.state.showScorecard = !!show;
    return this.getState();
  }

  toggleOverlay({ show }) {
    this.state.showOverlay = show !== undefined ? show : true;
    return this.getState();
  }

  _currentInnings() {
    return this.state.innings[this.state.currentInnings];
  }

  _rotateStrike() {
    const inn = this._currentInnings();
    const tmp = inn.batsmen.striker;
    inn.batsmen.striker = inn.batsmen.nonStriker;
    inn.batsmen.nonStriker = tmp;
  }

  _checkOverCompletion(inn, bowler) {
    if (inn.balls >= 6) {
      inn.overs += 1;
      inn.balls = 0;
      bowler.overs += 1;
      bowler.balls = 0;
      // Rotate strike at end of over
      this._rotateStrike();
      // Reset bowler slot - admin must select new bowler
      inn.currentBowler = null;
    }
  }

  _recalcRunRate(inn) {
    const totalBalls = inn.overs * 6 + inn.balls;
    inn.runRate = totalBalls > 0 ? ((inn.runs / totalBalls) * 6).toFixed(2) : '0.00';
  }

  _newBatsmanRecord(name) {
    return { name, runs: 0, balls: 0, fours: 0, sixes: 0, isOut: false, howOut: null, strikeRate: 0 };
  }

  _newBowlerRecord(name) {
    return { name, overs: 0, balls: 0, runs: 0, wickets: 0, wides: 0, noBalls: 0, economy: 0 };
  }
}

module.exports = { MatchEngine };
