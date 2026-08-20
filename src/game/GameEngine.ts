import { GameStateMachine } from './GameStateMachine';
import { PhysicsEngine, DEFAULT_PHYSICS_CONFIG } from './PhysicsEngine';
import { CollisionSystem } from './CollisionSystem';
import { ShotController } from './ShotController';
import { TurnManager } from './TurnManager';
import { ProgressManager } from './ProgressManager';
import { CoordinateMapper } from '../pdf/CoordinateMapper';
import { GameCallbacks, Rect, Vector2D, PlayerId } from '../types/game';
import { TargetZone } from '../types/target';

export class GameEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private stateMachine: GameStateMachine;
  private physics: PhysicsEngine;
  private shotController: ShotController;
  private turnManager: TurnManager;
  private progress: ProgressManager;
  private callbacks: Partial<GameCallbacks> = {};

  private animFrameId: number = 0;
  private lastTime: number = 0;
  private boardBounds: Rect = { x: 0, y: 0, width: 0, height: 0 };
  private currentTargets: Rect[] = [];
  private rawTargetZones: TargetZone[] = [];
  private debugMode: boolean = false;
  private shotStartTime: number = 0;

  // FPS tracking
  private frameCount: number = 0;
  private fpsTime: number = 0;
  private currentFps: number = 0;

  constructor() {
    this.stateMachine = new GameStateMachine();
    this.physics = new PhysicsEngine(DEFAULT_PHYSICS_CONFIG);
    this.shotController = new ShotController(DEFAULT_PHYSICS_CONFIG);
    this.turnManager = new TurnManager();
    this.progress = new ProgressManager('Player 1', 'Player 2', 15);
    this.setupStateMachineCallbacks();

    this.shotController.setOnShot((velocity: Vector2D) => {
      this.physics.launch(velocity);
      this.stateMachine.transition('SHOOTING');
      this.shotStartTime = performance.now();
      if (this.callbacks.onPowerChange) this.callbacks.onPowerChange(0);
    });

    this.shotController.setOnAimUpdate((aimState) => {
      if (this.callbacks.onPowerChange) {
        this.callbacks.onPowerChange(aimState.power);
      }
    });
  }

  private setupStateMachineCallbacks(): void {
    this.stateMachine.onEnter('AIMING', () => {
      if (this.callbacks.onPhaseChange) this.callbacks.onPhaseChange('AIMING');
    });
    this.stateMachine.onEnter('SHOOTING', () => {
      if (this.callbacks.onPhaseChange) this.callbacks.onPhaseChange('SHOOTING');
    });
  }

  // PUBLIC API
  init(canvas: HTMLCanvasElement, callbacks: Partial<GameCallbacks>): void {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks;

    // Attach pointer event listeners with passive: false for smooth touch prevention
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);

    // Start game loop
    this.lastTime = performance.now();
    this.animFrameId = requestAnimationFrame(this.gameLoop);
  }

  startGame(p1Name: string, p2Name: string, _bookId: string, raceTarget: number, startingPlayer: PlayerId = 'player1'): void {
    this.progress.reset(p1Name, p2Name, raceTarget);
    this.turnManager.reset(startingPlayer);
    if (this.callbacks.onScoreUpdate) this.callbacks.onScoreUpdate(this.progress.getPlayers());
    if (this.callbacks.onActivePlayerChange) this.callbacks.onActivePlayerChange(startingPlayer);
    this.stateMachine.transition('AIMING');
  }

  setTargets(targets: TargetZone[] | TargetZone | null, boardBounds: Rect): void {
    if (!targets) {
      this.rawTargetZones = [];
      this.currentTargets = [];
      return;
    }
    const arr = Array.isArray(targets) ? targets : [targets];
    this.rawTargetZones = arr;
    this.currentTargets = arr.map((t) => CoordinateMapper.targetToPixels(t, boardBounds));
  }

  setTarget(target: TargetZone[] | TargetZone | null, boardBounds: Rect): void {
    this.setTargets(target, boardBounds);
  }

  setBoardBounds(bounds: Rect): void {
    this.boardBounds = bounds;
    this.physics.setBounds(bounds);
    this.shotController.setBounds(bounds);
    if (this.rawTargetZones.length > 0) {
      this.currentTargets = this.rawTargetZones.map((t) => CoordinateMapper.targetToPixels(t, bounds));
    }
  }

  toggleDebug(): boolean {
    this.debugMode = !this.debugMode;
    return this.debugMode;
  }

  destroy(): void {
    cancelAnimationFrame(this.animFrameId);
    if (this.canvas) {
      this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    }
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
  }

  // GAME LOOP
  private gameLoop = (timestamp: number): void => {
    const dt = Math.min((timestamp - this.lastTime) / 16.67, 3); // Normalize to ~60fps
    this.lastTime = timestamp;
    this.updateFPS(timestamp);

    if (this.stateMachine.getPhase() === 'SHOOTING') {
      this.physics.update(dt);
      this.checkCollisions();
      this.checkShotTimeout(timestamp);

      if (this.physics.isStopped() && this.stateMachine.getPhase() === 'SHOOTING') {
        this.handleMiss();
      }
    }

    this.render();

    if (this.debugMode && this.callbacks.onDebugUpdate) {
      const pos = this.physics.getPosition();
      const vel = this.physics.getVelocity();
      const aim = this.shotController.getAimState();
      this.callbacks.onDebugUpdate({
        fps: this.currentFps,
        phase: this.stateMachine.getPhase(),
        sharpenerPos: pos,
        sharpenerVel: vel,
        power: aim.power,
        activePlayer: this.turnManager.getActivePlayer(),
        targetRect: this.currentTargets[0] || null,
        targetRects: this.currentTargets,
        collisionState: this.physics.isMoving() ? 'MOVING' : 'IDLE',
      });
    }

    this.animFrameId = requestAnimationFrame(this.gameLoop);
  };

  // COLLISION CHECKING
  private checkCollisions(): void {
    if (this.currentTargets.length === 0) return;
    const pos = this.physics.getPosition();
    for (const target of this.currentTargets) {
      const hit = CollisionSystem.checkCircleRect(
        pos,
        13,
        target,
        this.physics.getConfig().targetExpansion
      );
      if (hit) {
        this.handleHit();
        return;
      }
    }
  }

  // HIT HANDLING
  private handleHit(): void {
    this.physics.stop();
    this.stateMachine.transition('HIT');
    const activePlayer = this.turnManager.getActivePlayer();
    this.progress.recordHit(activePlayer);
    const newPage = this.progress.advancePage(activePlayer);

    if (this.callbacks.onPhaseChange) this.callbacks.onPhaseChange('HIT');
    if (this.callbacks.onScoreUpdate) this.callbacks.onScoreUpdate(this.progress.getPlayers());

    setTimeout(() => {
      if (this.progress.checkWin(activePlayer)) {
        this.progress.getPlayer(activePlayer).isWinner = true;
        this.stateMachine.transition('PAGE_TRANSITION');
        this.stateMachine.transition('WIN');
        if (this.callbacks.onPhaseChange) this.callbacks.onPhaseChange('WIN');
        if (this.callbacks.onWin) this.callbacks.onWin(activePlayer);
      } else {
        this.stateMachine.transition('PAGE_TRANSITION');
        if (this.callbacks.onPageChange) this.callbacks.onPageChange(activePlayer, newPage);
      }
    }, 1400);
  }

  // MISS HANDLING
  private handleMiss(): void {
    this.stateMachine.transition('MISS');
    const activePlayer = this.turnManager.getActivePlayer();
    this.progress.recordMiss(activePlayer);

    if (this.callbacks.onPhaseChange) this.callbacks.onPhaseChange('MISS');
    if (this.callbacks.onScoreUpdate) this.callbacks.onScoreUpdate(this.progress.getPlayers());

    setTimeout(() => {
      this.stateMachine.transition('TURN_CHANGE');
      this.turnManager.switchTurn();
      const newActive = this.turnManager.getActivePlayer();
      if (this.callbacks.onActivePlayerChange) this.callbacks.onActivePlayerChange(newActive);
      if (this.callbacks.onPhaseChange) this.callbacks.onPhaseChange('TURN_CHANGE');
    }, 1400);
  }

  // Called after PDF page is rendered
  resetForNextShot(): void {
    const centerX = this.boardBounds.x + this.boardBounds.width / 2;
    const baselineY = this.boardBounds.y + this.boardBounds.height * 0.88;
    this.physics.reset({ x: centerX, y: baselineY });
    this.shotController.reset(centerX);
    if (this.stateMachine.getPhase() !== 'AIMING') {
      this.stateMachine.transition('AIMING');
    }
    if (this.callbacks.onPhaseChange) this.callbacks.onPhaseChange('AIMING');
  }

  // RENDERING
  private render(): void {
    if (!this.ctx || !this.canvas) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const phase = this.stateMachine.getPhase();

    // Baseline guide & slingshot trajectory
    if (phase === 'AIMING') {
      this.renderBaseline();
      this.renderTrajectory();
    }

    // Realistic Sharpener
    this.renderSharpener();

    // Debug visualization
    if (this.debugMode) {
      this.renderDebug();
    }
  }

  private renderSharpener(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;

    const isAiming = this.stateMachine.getPhase() === 'AIMING';
    const pos = isAiming
      ? this.shotController.getSharpenerPosition()
      : this.physics.getPosition();
    const rotation = this.physics.getRotation();

    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(rotation);

    // 1. Drop shadow
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.roundRect(-14, -16 + 3, 28, 32, 4);
    ctx.fill();
    ctx.restore();

    // 2. Metallic Sharpener Body (Beveled Aluminum Block)
    const bodyGrad = ctx.createLinearGradient(-14, 0, 14, 0);
    bodyGrad.addColorStop(0, '#CBD5E1');
    bodyGrad.addColorStop(0.2, '#F1F5F9');
    bodyGrad.addColorStop(0.5, '#E2E8F0');
    bodyGrad.addColorStop(0.8, '#94A3B8');
    bodyGrad.addColorStop(1, '#64748B');

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-13, -16, 26, 32, 3);
    ctx.fill();
    ctx.stroke();

    // 3. Contoured Grip Grooves on the sides
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.6)';
    ctx.lineWidth = 1;
    for (let i = -10; i <= 10; i += 4) {
      // Left grip notches
      ctx.beginPath();
      ctx.moveTo(-13, i);
      ctx.lineTo(-10, i);
      ctx.stroke();
      // Right grip notches
      ctx.beginPath();
      ctx.moveTo(10, i);
      ctx.lineTo(13, i);
      ctx.stroke();
    }

    // 4. Slanted Blade Slot & Blade
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(-7, -13);
    ctx.lineTo(7, -10);
    ctx.lineTo(7, 13);
    ctx.lineTo(-7, 10);
    ctx.closePath();
    ctx.fill();

    // Steel Blade
    const bladeGrad = ctx.createLinearGradient(-6, -10, 6, 10);
    bladeGrad.addColorStop(0, '#FFFFFF');
    bladeGrad.addColorStop(0.5, '#94A3B8');
    bladeGrad.addColorStop(1, '#475569');
    ctx.fillStyle = bladeGrad;
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.lineTo(6, -9);
    ctx.lineTo(6, 12);
    ctx.lineTo(-6, 9);
    ctx.closePath();
    ctx.fill();

    // 5. Center Phillips Screw
    ctx.fillStyle = '#E2E8F0';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Screw Cross (+)
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.lineTo(2, 0);
    ctx.moveTo(0, -2);
    ctx.lineTo(0, 2);
    ctx.stroke();

    // 6. Pencil entry hole at top edge
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(0, -16, 4.5, 0, Math.PI);
    ctx.fill();

    ctx.restore();
  }

  private renderTrajectory(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const points = this.shotController.getTrajectoryPreview();
    const aimState = this.shotController.getAimState();
    const isDragging = this.shotController.isAimDragging();

    // Pullback elastic line when dragging to aim
    if (isDragging && aimState.power > 0.04) {
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(aimState.sharpenerPosition.x, aimState.sharpenerPosition.y);
      ctx.lineTo(aimState.pullPosition.x, aimState.pullPosition.y);
      ctx.stroke();

      // Pullback finger anchor indicator
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(aimState.pullPosition.x, aimState.pullPosition.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (points.length === 0) return;

    // Draw connecting guide line in BLACK
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    const startPos = this.shotController.getSharpenerPosition();
    ctx.moveTo(startPos.x, startPos.y);
    points.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw prediction dots in BLACK with high contrast
    points.forEach((p, index) => {
      const radius = Math.max(2.2, 5.5 - index * 0.35);
      const alpha = Math.max(0.2, 1 - index * 0.08);

      // Subtle light backdrop ring so dots are crisp even over dark images
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.7})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius + 1, 0, Math.PI * 2);
      ctx.fill();

      // Core black aim dot
      ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  private renderBaseline(): void {
    if (!this.ctx) return;
    const baselineY = this.boardBounds.y + this.boardBounds.height * 0.88;
    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.setLineDash([6, 6]);
    this.ctx.moveTo(this.boardBounds.x, baselineY);
    this.ctx.lineTo(this.boardBounds.x + this.boardBounds.width, baselineY);
    this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    this.ctx.lineWidth = 1.5;
    this.ctx.stroke();
    this.ctx.setLineDash([]);
    this.ctx.restore();
  }

  private renderDebug(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;

    // Draw all target bounding boxes
    this.currentTargets.forEach((target, idx) => {
      ctx.save();
      // Target Box (Red)
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
      ctx.lineWidth = 2;
      ctx.strokeRect(
        target.x,
        target.y,
        target.width,
        target.height
      );

      ctx.fillStyle = 'rgba(239, 68, 68, 0.9)';
      ctx.font = '10px monospace';
      ctx.fillText(
        `TARGET #${idx + 1}: (${target.x.toFixed(0)}, ${target.y.toFixed(0)})`,
        target.x,
        Math.max(12, target.y - 4)
      );
      ctx.restore();
    });

    // Draw sharpener collision radius
    const pos = this.physics.getPosition();
    ctx.save();
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 16, 0, Math.PI * 2);
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Draw velocity vector
    const vel = this.physics.getVelocity();
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.lineTo(pos.x + vel.x * 2.5, pos.y + vel.y * 2.5);
    ctx.strokeStyle = '#06B6D4';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // POINTER EVENTS
  private getCanvasPointerPos(e: PointerEvent): Vector2D {
    if (!this.canvas) return { x: 0, y: 0 };
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (this.canvas.width / rect.width),
      y: (e.clientY - rect.top) * (this.canvas.height / rect.height),
    };
  }

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.stateMachine.getPhase() !== 'AIMING') return;
    const pos = this.getCanvasPointerPos(e);
    const handled = this.shotController.handlePointerDown(pos);
    if (handled && this.canvas) {
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch {}
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.stateMachine.getPhase() !== 'AIMING') return;
    const pos = this.getCanvasPointerPos(e);
    this.shotController.handlePointerMove(pos);
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (this.stateMachine.getPhase() !== 'AIMING') return;
    if (this.canvas) {
      try {
        this.canvas.releasePointerCapture(e.pointerId);
      } catch {}
    }
    this.shotController.handlePointerUp();
  };

  private updateFPS(timestamp: number): void {
    this.frameCount++;
    if (timestamp - this.fpsTime >= 1000) {
      this.currentFps = this.frameCount;
      this.frameCount = 0;
      this.fpsTime = timestamp;
    }
  }

  private checkShotTimeout(timestamp: number): void {
    if (timestamp - this.shotStartTime > this.physics.getConfig().shotTimeout) {
      this.physics.stop();
    }
  }
}
