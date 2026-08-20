import * as pdfjsLib from './node_modules/pdfjs-dist/build/pdf.mjs';
import fs from 'fs';

async function test() {
  const books = ['science', 'evs', 'maths', 'hindi', 'english'];
  for (const b of books) {
    try {
      const data = new Uint8Array(fs.readFileSync(`public/books/${b}.pdf`));
      const doc = await pdfjsLib.getDocument({ data }).promise;
      console.log(`Loaded ${b}.pdf successfully! Pages: ${doc.numPages}`);
      const page = await doc.getPage(1);
      const vp = page.getViewport({ scale: 1.0 });
      console.log(`Page 1 viewport for ${b}: ${vp.width}x${vp.height}`);
    } catch (e) {
      console.error(`Error loading ${b}.pdf:`, e);
    }
  }
}

test();
