import { GamePhase } from '../types/game';

type TransitionCallback = (from: GamePhase, to: GamePhase) => void;

export class GameStateMachine {
  private currentPhase: GamePhase = 'SETUP';
  private onEnterCallbacks: Map<GamePhase, TransitionCallback[]> = new Map();
  private onExitCallbacks: Map<GamePhase, TransitionCallback[]> = new Map();
  private validTransitions: Map<GamePhase, GamePhase[]>;

  constructor() {
    this.validTransitions = new Map([
      ['SETUP', ['AIMING']],
      ['INTRO', ['AIMING']],
      ['AIMING', ['SHOOTING']],
      ['SHOOTING', ['HIT', 'MISS']],
      ['HIT', ['PAGE_TRANSITION']],
      ['PAGE_TRANSITION', ['AIMING', 'WIN']],
      ['MISS', ['TURN_CHANGE']],
      ['TURN_CHANGE', ['AIMING']],
      ['WIN', ['SETUP']],
    ]);
  }

  getPhase(): GamePhase {
    return this.currentPhase;
  }

  canTransition(to: GamePhase): boolean {
    const valid = this.validTransitions.get(this.currentPhase);
    return valid ? valid.includes(to) : false;
  }

  transition(to: GamePhase): boolean {
    if (!this.canTransition(to)) {
      console.warn(`Invalid transition from ${this.currentPhase} to ${to}`);
      return false;
    }
    const from = this.currentPhase;
    
    const exitCbs = this.onExitCallbacks.get(from);
    if (exitCbs) exitCbs.forEach(cb => cb(from, to));

    this.currentPhase = to;

    const enterCbs = this.onEnterCallbacks.get(to);
    if (enterCbs) enterCbs.forEach(cb => cb(from, to));

    return true;
  }

  onEnter(phase: GamePhase, cb: TransitionCallback): void {
    if (!this.onEnterCallbacks.has(phase)) {
      this.onEnterCallbacks.set(phase, []);
    }
    this.onEnterCallbacks.get(phase)!.push(cb);
  }

  onExit(phase: GamePhase, cb: TransitionCallback): void {
    if (!this.onExitCallbacks.has(phase)) {
      this.onExitCallbacks.set(phase, []);
    }
    this.onExitCallbacks.get(phase)!.push(cb);
  }

  reset(): void {
    this.currentPhase = 'SETUP';
  }
}
