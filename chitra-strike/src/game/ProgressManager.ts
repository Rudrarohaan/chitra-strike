import { PlayerId, Player } from '../types/game';

export class ProgressManager {
  private players: { player1: Player; player2: Player };
  private raceTarget: number;

  constructor(p1Name: string, p2Name: string, raceTarget: number) {
    this.raceTarget = raceTarget;
    this.players = {
      player1: {
        id: 'player1',
        name: p1Name,
        currentPage: 1,
        hits: 0,
        misses: 0,
        shotsTaken: 0,
        isWinner: false
      },
      player2: {
        id: 'player2',
        name: p2Name,
        currentPage: 1,
        hits: 0,
        misses: 0,
        shotsTaken: 0,
        isWinner: false
      }
    };
  }

  advancePage(playerId: PlayerId): number { 
    const player = this.players[playerId];
    player.currentPage += 1;
    return player.currentPage;
  }

  recordHit(playerId: PlayerId): void { 
    const player = this.players[playerId];
    player.hits += 1;
    player.shotsTaken += 1;
  }

  recordMiss(playerId: PlayerId): void { 
    const player = this.players[playerId];
    player.misses += 1;
    player.shotsTaken += 1;
  }

  getPlayer(id: PlayerId): Player { 
    return this.players[id]; 
  }

  getPlayers(): { player1: Player; player2: Player } { 
    return this.players; 
  }

  checkWin(playerId: PlayerId): boolean { 
    return this.players[playerId].currentPage >= this.raceTarget; 
  }

  reset(p1Name: string, p2Name: string, raceTarget: number): void { 
    this.raceTarget = raceTarget;
    this.players.player1 = {
      id: 'player1',
      name: p1Name,
      currentPage: 1,
      hits: 0,
      misses: 0,
      shotsTaken: 0,
      isWinner: false
    };
    this.players.player2 = {
      id: 'player2',
      name: p2Name,
      currentPage: 1,
      hits: 0,
      misses: 0,
      shotsTaken: 0,
      isWinner: false
    };
  }
}
