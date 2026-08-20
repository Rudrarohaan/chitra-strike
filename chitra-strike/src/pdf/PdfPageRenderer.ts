import * as pdfjsLib from 'pdfjs-dist';
import { pdfCache } from './PdfCache';

export interface RenderDimensions {
  width: number;
  height: number;
  scale: number;
}

export class PdfPageRenderer {
  private currentRenderTask: pdfjsLib.RenderTask | null = null;
  private renderSequence: number = 0;

  async renderPage(
    pdfDoc: pdfjsLib.PDFDocumentProxy,
    pageNumber: number,
    targetCanvas: HTMLCanvasElement,
    containerWidth: number,
    containerHeight: number,
    bookId: string = 'book'
  ): Promise<RenderDimensions> {
    const seq = ++this.renderSequence;

    // Check fast cache first
    const cacheKey = pdfCache.getCacheKey(bookId, pageNumber, containerWidth, containerHeight);
    const cachedCanvas = pdfCache.getRenderedPage(cacheKey);

    if (cachedCanvas) {
      if (targetCanvas) {
        targetCanvas.width = cachedCanvas.width;
        targetCanvas.height = cachedCanvas.height;
        const ctx = targetCanvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
          ctx.drawImage(cachedCanvas, 0, 0);
        }
      }
      return {
        width: cachedCanvas.width,
        height: cachedCanvas.height,
        scale: 1.0,
      };
    }

    // Cancel any ongoing render
    this.cancelRender();

    // Get page
    const page = await pdfDoc.getPage(pageNumber);
    if (seq !== this.renderSequence) {
      // Obsolete sequence
      const vp = page.getViewport({ scale: 1.0 });
      return { width: vp.width, height: vp.height, scale: 1.0 };
    }

    const unscaledViewport = page.getViewport({ scale: 1.0 });
    const scaleX = containerWidth / unscaledViewport.width;
    const scaleY = containerHeight / unscaledViewport.height;
    const scale = Math.min(scaleX, scaleY);
    const viewport = page.getViewport({ scale });

    const width = Math.floor(viewport.width);
    const height = Math.floor(viewport.height);

    // ALWAYS render to a dedicated offscreen canvas first to prevent canvas re-use collisions
    const offscreen = document.createElement('canvas');
    offscreen.width = width;
    offscreen.height = height;

    const offscreenContext = offscreen.getContext('2d', { alpha: false });
    if (!offscreenContext) {
      throw new Error('Could not create offscreen canvas context');
    }

    const renderTask = page.render({
      canvasContext: offscreenContext,
      viewport: viewport,
      canvas: offscreen,
    });

    this.currentRenderTask = renderTask;

    try {
      await renderTask.promise;
    } catch (err: unknown) {
      if (typeof err === 'object' && err !== null && 'name' in err && (err as { name: string }).name === 'RenderingCancelledException') {
        return { width, height, scale };
      }
      throw err;
    } finally {
      if (this.currentRenderTask === renderTask) {
        this.currentRenderTask = null;
      }
    }

    // Check if this render is still the active one
    if (seq === this.renderSequence && targetCanvas) {
      targetCanvas.width = width;
      targetCanvas.height = height;
      const ctx = targetCanvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(offscreen, 0, 0);
      }
    }

    // Cache the rendered page
    pdfCache.storeRenderedPage(cacheKey, offscreen);

    return { width, height, scale };
  }

  async preloadPage(
    pdfDoc: pdfjsLib.PDFDocumentProxy,
    pageNumber: number,
    containerWidth: number,
    containerHeight: number,
    bookId: string
  ): Promise<void> {
    const cacheKey = pdfCache.getCacheKey(bookId, pageNumber, containerWidth, containerHeight);
    if (pdfCache.hasRenderedPage(cacheKey)) return;

    try {
      const page = await pdfDoc.getPage(pageNumber);
      const unscaledViewport = page.getViewport({ scale: 1.0 });
      const scale = Math.min(containerWidth / unscaledViewport.width, containerHeight / unscaledViewport.height);
      const viewport = page.getViewport({ scale });

      const width = Math.floor(viewport.width);
      const height = Math.floor(viewport.height);

      const offscreen = document.createElement('canvas');
      offscreen.width = width;
      offscreen.height = height;

      const ctx = offscreen.getContext('2d', { alpha: false });
      if (!ctx) return;

      const renderTask = page.render({
        canvasContext: ctx,
        viewport,
        canvas: offscreen,
      });

      await renderTask.promise;
      pdfCache.storeRenderedPage(cacheKey, offscreen);
    } catch {
      // Preload errors silently ignored
    }
  }

  cancelRender(): void {
    if (this.currentRenderTask) {
      try {
        this.currentRenderTask.cancel();
      } catch {}
      this.currentRenderTask = null;
    }
  }
}

export const pdfPageRenderer = new PdfPageRenderer();
