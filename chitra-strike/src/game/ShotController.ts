import { Vector2D, AimState, PhysicsConfig, Rect } from '../types/game';

export class ShotController {
  private aimState: AimState = {
    power: 0,
    angle: 0,
    pullPosition: { x: 0, y: 0 },
    sharpenerPosition: { x: 0, y: 0 },
  };
  private boardBounds: Rect = { x: 0, y: 0, width: 0, height: 0 };
  private baselineY: number = 0;
  private isDragging: boolean = false;
  private isPositioning: boolean = false;
  private config: PhysicsConfig;
  private onShot: ((velocity: Vector2D) => void) | null = null;
  private onAimUpdate: ((state: AimState) => void) | null = null;

  private readonly sharpenerRadius: number = 18;
  private readonly maxPullDistance: number = 140;

  constructor(config: PhysicsConfig) {
    this.config = config;
  }

  setOnShot(cb: (velocity: Vector2D) => void): void {
    this.onShot = cb;
  }

  setOnAimUpdate(cb: (state: AimState) => void): void {
    this.onAimUpdate = cb;
  }

  handlePointerDown(pos: Vector2D): boolean {
    const distToSharpener = Math.hypot(
      pos.x - this.aimState.sharpenerPosition.x,
      pos.y - this.aimState.sharpenerPosition.y
    );

    // If tapped directly on or near the sharpener -> Drag & Aim (Generous mobile hit zone)
    const touchRadius = Math.max(56, this.sharpenerRadius * 3.4);
    if (distToSharpener <= touchRadius) {
      this.isDragging = true;
      this.isPositioning = false;
      this.aimState.pullPosition = { ...pos };
      this.computeAim();
      return true;
    }

    // If tapped elsewhere along the bottom baseline zone -> Reposition horizontally
    const baselineDist = Math.abs(pos.y - this.baselineY);
    if (baselineDist <= 60 && pos.x >= this.boardBounds.x - 20 && pos.x <= this.boardBounds.x + this.boardBounds.width + 20) {
      this.isPositioning = true;
      this.isDragging = false;
      this.updatePosition(pos.x);
      return true;
    }

    return false;
  }

  handlePointerMove(pos: Vector2D): void {
    if (this.isPositioning) {
      this.updatePosition(pos.x);
    } else if (this.isDragging) {
      this.aimState.pullPosition = { ...pos };
      this.computeAim();
    }
  }

  handlePointerUp(): boolean {
    let shotFired = false;
    if (this.isDragging) {
      if (this.aimState.power >= 0.08 && this.onShot) {
        const velocity = this.computeVelocity();
        this.onShot(velocity);
        shotFired = true;
      }
      this.isDragging = false;
      this.aimState.power = 0;
      this.aimState.pullPosition = { ...this.aimState.sharpenerPosition };
      if (this.onAimUpdate) this.onAimUpdate(this.aimState);
    }
    this.isPositioning = false;
    return shotFired;
  }

  private updatePosition(x: number): void {
    const clampedX = Math.max(
      this.boardBounds.x + this.sharpenerRadius + 5,
      Math.min(x, this.boardBounds.x + this.boardBounds.width - this.sharpenerRadius - 5)
    );
    this.aimState.sharpenerPosition.x = clampedX;
    this.aimState.sharpenerPosition.y = this.baselineY;
    this.aimState.pullPosition = { ...this.aimState.sharpenerPosition };
    if (this.onAimUpdate) this.onAimUpdate(this.aimState);
  }

  private computeAim(): void {
    const dx = this.aimState.sharpenerPosition.x - this.aimState.pullPosition.x;
    const dy = this.aimState.sharpenerPosition.y - this.aimState.pullPosition.y;
    const dist = Math.hypot(dx, dy);

    this.aimState.power = Math.min(1, dist / this.maxPullDistance);
    this.aimState.angle = Math.atan2(dy, dx);
    if (this.onAimUpdate) this.onAimUpdate(this.aimState);
  }

  getTrajectoryPreview(): Vector2D[] {
    if (!this.isDragging || this.aimState.power < 0.08) return [];

    const points: Vector2D[] = [];
    const velocity = this.computeVelocity();
    let currentPos = { ...this.aimState.sharpenerPosition };
    let currentVel = { ...velocity };
    const dt = 1.8;

    for (let i = 0; i < 10; i++) {
      currentPos.x += currentVel.x * dt;
      currentPos.y += currentVel.y * dt;
      currentVel.x *= this.config.friction;
      currentVel.y *= this.config.friction;
      points.push({ ...currentPos });
    }
    return points;
  }

  computeVelocity(): Vector2D {
    const powerFraction = Math.max(
      this.config.minPower / this.config.maxPower,
      this.aimState.power
    );
    const speed = powerFraction * this.config.maxPower;

    return {
      x: Math.cos(this.aimState.angle) * speed,
      y: Math.sin(this.aimState.angle) * speed,
    };
  }

  setBounds(rect: Rect): void {
    this.boardBounds = { ...rect };
    this.baselineY = rect.y + rect.height * 0.88;
  }

  reset(centerX: number): void {
    this.isDragging = false;
    this.isPositioning = false;
    this.aimState.sharpenerPosition = { x: centerX, y: this.baselineY };
    this.aimState.pullPosition = { x: centerX, y: this.baselineY };
    this.aimState.power = 0;
    this.aimState.angle = 0;
    if (this.onAimUpdate) this.onAimUpdate(this.aimState);
  }

  getSharpenerPosition(): Vector2D {
    return { ...this.aimState.sharpenerPosition };
  }

  getAimState(): AimState {
    return { ...this.aimState };
  }

  isAimDragging(): boolean {
    return this.isDragging;
  }
}
