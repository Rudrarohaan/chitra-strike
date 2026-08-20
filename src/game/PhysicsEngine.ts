import { Vector2D, PhysicsConfig, Rect } from '../types/game';

export const DEFAULT_PHYSICS_CONFIG: PhysicsConfig = {
  friction: 0.985,
  restitution: 0.65,
  maxPower: 26,
  minPower: 4,
  stopThreshold: 0.25,
  shotTimeout: 6000,
  targetExpansion: 0.0,
};

export class PhysicsEngine {
  private position: Vector2D = { x: 0, y: 0 };
  private velocity: Vector2D = { x: 0, y: 0 };
  private rotation: number = 0;
  private config: PhysicsConfig;
  private bounds: Rect = { x: 0, y: 0, width: 0, height: 0 };
  private isActive: boolean = false;
  private readonly SHARPENER_RADIUS = 16; // Collision radius

  constructor(config: PhysicsConfig = DEFAULT_PHYSICS_CONFIG) {
    this.config = config;
  }

  update(dt: number): void {
    if (!this.isActive) return;

    this.position.x += this.velocity.x * dt;
    this.position.y += this.velocity.y * dt;

    // Apply friction damping
    this.velocity.x *= Math.pow(this.config.friction, dt);
    this.velocity.y *= Math.pow(this.config.friction, dt);

    const speed = Math.hypot(this.velocity.x, this.velocity.y);
    this.rotation += speed * 0.06 * dt;

    // Wall collision boundaries
    if (this.position.x - this.SHARPENER_RADIUS < this.bounds.x) {
      this.position.x = this.bounds.x + this.SHARPENER_RADIUS;
      this.velocity.x = Math.abs(this.velocity.x) * this.config.restitution;
    } else if (this.position.x + this.SHARPENER_RADIUS > this.bounds.x + this.bounds.width) {
      this.position.x = this.bounds.x + this.bounds.width - this.SHARPENER_RADIUS;
      this.velocity.x = -Math.abs(this.velocity.x) * this.config.restitution;
    }

    if (this.position.y - this.SHARPENER_RADIUS < this.bounds.y) {
      this.position.y = this.bounds.y + this.SHARPENER_RADIUS;
      this.velocity.y = Math.abs(this.velocity.y) * this.config.restitution;
    } else if (this.position.y + this.SHARPENER_RADIUS > this.bounds.y + this.bounds.height) {
      this.position.y = this.bounds.y + this.bounds.height - this.SHARPENER_RADIUS;
      this.velocity.y = -Math.abs(this.velocity.y) * this.config.restitution;
    }

    // Stop check
    if (speed < this.config.stopThreshold) {
      this.velocity = { x: 0, y: 0 };
      this.isActive = false;
    }
  }

  launch(velocity: Vector2D): void {
    this.velocity = { ...velocity };
    this.isActive = true;
  }

  stop(): void {
    this.velocity = { x: 0, y: 0 };
    this.isActive = false;
  }

  setBounds(rect: Rect): void {
    this.bounds = { ...rect };
  }

  getBounds(): Rect {
    return { ...this.bounds };
  }

  getPosition(): Vector2D {
    return { ...this.position };
  }

  getVelocity(): Vector2D {
    return { ...this.velocity };
  }

  getRotation(): number {
    return this.rotation;
  }

  isMoving(): boolean {
    return this.isActive;
  }

  isStopped(): boolean {
    return !this.isActive;
  }

  reset(pos: Vector2D): void {
    this.position = { ...pos };
    this.velocity = { x: 0, y: 0 };
    this.rotation = 0;
    this.isActive = false;
  }

  getConfig(): PhysicsConfig {
    return this.config;
  }
}
