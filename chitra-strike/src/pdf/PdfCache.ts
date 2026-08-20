export class PdfCache {
  private renderedPages: Map<string, HTMLCanvasElement> = new Map();
  private readonly maxCacheSize: number = 25;

  getCacheKey(bookId: string, page: number, width: number, height: number): string {
    return `${bookId}_p${page}_${Math.round(width)}x${Math.round(height)}`;
  }

  hasRenderedPage(key: string): boolean {
    return this.renderedPages.has(key);
  }

  getRenderedPage(key: string): HTMLCanvasElement | undefined {
    return this.renderedPages.get(key);
  }

  storeRenderedPage(key: string, canvas: HTMLCanvasElement): void {
    if (this.renderedPages.size >= this.maxCacheSize) {
      const firstKey = this.renderedPages.keys().next().value;
      if (firstKey) {
        this.renderedPages.delete(firstKey);
      }
    }
    // Store an offscreen copy
    const offscreen = document.createElement('canvas');
    offscreen.width = canvas.width;
    offscreen.height = canvas.height;
    const ctx = offscreen.getContext('2d');
    if (ctx) {
      ctx.drawImage(canvas, 0, 0);
      this.renderedPages.set(key, offscreen);
    }
  }

  clear(): void {
    this.renderedPages.clear();
  }
}

export const pdfCache = new PdfCache();
