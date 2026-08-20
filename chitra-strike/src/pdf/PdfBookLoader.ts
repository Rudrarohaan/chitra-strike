import * as pdfjsLib from 'pdfjs-dist';

// PDF.js worker setup
if (typeof window !== 'undefined') {
  const base = (import.meta.env.BASE_URL || './').replace(/\/$/, '') + '/';
  pdfjsLib.GlobalWorkerOptions.workerSrc = `${base}pdf.worker.min.mjs`;
}

export class PdfBookLoader {
  private documentCache: Map<string, pdfjsLib.PDFDocumentProxy> = new Map();
  private loadingPromises: Map<string, Promise<pdfjsLib.PDFDocumentProxy>> = new Map();

  async loadDocument(pdfPath: string): Promise<pdfjsLib.PDFDocumentProxy> {
    if (this.documentCache.has(pdfPath)) {
      return this.documentCache.get(pdfPath)!;
    }

    if (this.loadingPromises.has(pdfPath)) {
      return this.loadingPromises.get(pdfPath)!;
    }

    const loadingTask = pdfjsLib.getDocument({
      url: pdfPath,
      enableXfa: false,
    });

    const loadingPromise = loadingTask.promise
      .then((doc) => {
        this.documentCache.set(pdfPath, doc);
        this.loadingPromises.delete(pdfPath);
        return doc;
      })
      .catch((err) => {
        this.loadingPromises.delete(pdfPath);
        console.error('Failed to load PDF document from ' + pdfPath, err);
        throw err;
      });

    this.loadingPromises.set(pdfPath, loadingPromise);
    return loadingPromise;
  }

  async getPageCount(pdfPath: string): Promise<number> {
    const doc = await this.loadDocument(pdfPath);
    return doc.numPages;
  }

  getDocument(pdfPath: string): pdfjsLib.PDFDocumentProxy | null {
    return this.documentCache.get(pdfPath) || null;
  }

  clearCache(): void {
    this.documentCache.clear();
    this.loadingPromises.clear();
  }
}

export const pdfBookLoader = new PdfBookLoader();
