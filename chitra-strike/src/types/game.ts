// Game phase state machine
export type GamePhase =
  | 'SETUP'
  | 'INTRO'
  | 'AIMING'
  | 'SHOOTING'
  | 'HIT'
  | 'MISS'
  | 'TURN_CHANGE'
  | 'PAGE_TRANSITION'
  | 'WIN';

export type PlayerId = 'player1' | 'player2';

export interface Player {
  id: PlayerId;
  name: string;
  currentPage: number;
  shotsTaken: number;
  hits: number;
  misses: number;
  isWinner: boolean;
}

export interface MatchState {
  bookId: string;
  raceTarget: number;
  activePlayerId: PlayerId;
  phase: GamePhase;
  players: {
    player1: Player;
    player2: Player;
  };
}

export interface Vector2D {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SharpenerState {
  position: Vector2D;
  velocity: Vector2D;
  rotation: number;
  isMoving: boolean;
}

export interface AimState {
  sharpenerPosition: Vector2D;
  pullPosition: Vector2D;
  power: number;
  angle: number;
}

export interface PhysicsConfig {
  friction: number;
  restitution: number;
  maxPower: number;
  minPower: number;
  stopThreshold: number;
  shotTimeout: number;
  targetExpansion: number;
}

export interface GameCallbacks {
  onPhaseChange: (phase: GamePhase) => void;
  onScoreUpdate: (players: MatchState['players']) => void;
  onPageChange: (playerId: PlayerId, page: number) => void;
  onWin: (winnerId: PlayerId) => void;
  onActivePlayerChange: (playerId: PlayerId) => void;
  onPowerChange: (power: number) => void;
  onDebugUpdate: (data: DebugData) => void;
}

export interface DebugData {
  fps: number;
  sharpenerPos: Vector2D;
  sharpenerVel: Vector2D;
  power: number;
  phase: GamePhase;
  activePlayer: PlayerId;
  targetRect?: Rect | null;
  targetRects?: Rect[];
  collisionState: string;
}

export type CoinSide = 'HEADS' | 'TAILS';

export interface TossResult {
  callerId: PlayerId;
  callChoice: CoinSide;
  landedSide: CoinSide;
  winnerId: PlayerId;
  startingPlayerId: PlayerId;
}

export type ScreenState = 'LANDING' | 'SETUP' | 'TOSS' | 'GAME' | 'WIN';
