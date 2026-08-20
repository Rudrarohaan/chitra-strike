import { Vector2D, Rect } from '../types/game';

export class CollisionSystem {
  /**
   * Circle vs AABB collision with expansion factor
   */
  static checkCircleRect(
    circlePos: Vector2D,
    circleRadius: number,
    rect: Rect,
    expansion: number = 0
  ): boolean {
    const expandedRect = this.getExpandedRect(rect, expansion);

    // Find closest point on rect to circle center
    const closestX = Math.max(expandedRect.x, Math.min(circlePos.x, expandedRect.x + expandedRect.width));
    const closestY = Math.max(expandedRect.y, Math.min(circlePos.y, expandedRect.y + expandedRect.height));

    const distanceX = circlePos.x - closestX;
    const distanceY = circlePos.y - closestY;

    // Check if distance squared < radius squared
    return (distanceX * distanceX + distanceY * distanceY) <= (circleRadius * circleRadius);
  }

  /**
   * Helper to compute the expanded hitbox rect
   */
  static getExpandedRect(rect: Rect, expansion: number = 0): Rect {
    return {
      x: rect.x - (rect.width * expansion) / 2,
      y: rect.y - (rect.height * expansion) / 2,
      width: rect.width * (1 + expansion),
      height: rect.height * (1 + expansion),
    };
  }
}
