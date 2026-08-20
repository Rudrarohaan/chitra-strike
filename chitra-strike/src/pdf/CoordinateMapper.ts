import { Rect, Vector2D } from '../types/game';
import { TargetZone } from '../types/target';

export class CoordinateMapper {
  /**
   * Default target scaling factor (0.55 = 55% of original bounding box)
   * Focuses directly on the center focal illustration of the page.
   */
  static readonly TARGET_SCALE_FACTOR = 0.55;

  /**
   * Convert normalized target coordinates (0..1) to pixel coordinates
   * relative to the board bounds, scaled down and centered on illustration.
   */
  static targetToPixels(
    target: TargetZone,
    boardBounds: Rect,
    scaleFactor: number = CoordinateMapper.TARGET_SCALE_FACTOR
  ): Rect {
    const origW = target.width * boardBounds.width;
    const origH = target.height * boardBounds.height;
    const scaledW = origW * scaleFactor;
    const scaledH = origH * scaleFactor;

    const centerX = boardBounds.x + target.x * boardBounds.width + origW / 2;
    const centerY = boardBounds.y + target.y * boardBounds.height + origH / 2;

    return {
      x: centerX - scaledW / 2,
      y: centerY - scaledH / 2,
      width: scaledW,
      height: scaledH,
    };
  }

  /**
   * Convert pixel coordinates to normalized coordinates (0..1)
   */
  static pixelsToNormalized(
    pixelPos: Vector2D,
    boardBounds: Rect
  ): Vector2D {
    return {
      x: (pixelPos.x - boardBounds.x) / boardBounds.width,
      y: (pixelPos.y - boardBounds.y) / boardBounds.height,
    };
  }

  /**
   * Get board bounds as a Rect
   */
  static getBoardBounds(
    renderedWidth: number,
    renderedHeight: number,
    offsetX: number = 0,
    offsetY: number = 0
  ): Rect {
    return {
      x: offsetX,
      y: offsetY,
      width: renderedWidth,
      height: renderedHeight,
    };
  }
}
