import { PlayerId } from '../types/game';

export class TurnManager {
  private activePlayer: PlayerId = 'player1';
  private onTurnChange: ((playerId: PlayerId) => void) | null = null;

  getActivePlayer(): PlayerId { 
    return this.activePlayer; 
  }

  switchTurn(): void { 
    this.activePlayer = this.activePlayer === 'player1' ? 'player2' : 'player1';
    if (this.onTurnChange) {
      this.onTurnChange(this.activePlayer);
    }
  }

  keepTurn(): void { 
    // no-op, same player continues
  }

  setCallback(cb: (playerId: PlayerId) => void): void { 
    this.onTurnChange = cb; 
  }

  setActivePlayer(playerId: PlayerId): void {
    this.activePlayer = playerId;
    if (this.onTurnChange) {
      this.onTurnChange(this.activePlayer);
    }
  }

  reset(startingPlayer: PlayerId = 'player1'): void { 
    this.activePlayer = startingPlayer; 
    if (this.onTurnChange) {
      this.onTurnChange(this.activePlayer);
    }
  }
}
