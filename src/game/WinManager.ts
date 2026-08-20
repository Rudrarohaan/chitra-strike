import { Player } from '../types/game';

export interface WinStats {
  winner: Player;
  loser: Player;
  totalShots: number;
  accuracy: number;
}

export class WinManager {
  static computeStats(winner: Player, loser: Player): WinStats { 
    return {
      winner,
      loser,
      totalShots: winner.shotsTaken,
      accuracy: winner.shotsTaken > 0 ? (winner.hits / winner.shotsTaken) * 100 : 0
    };
  }
}
