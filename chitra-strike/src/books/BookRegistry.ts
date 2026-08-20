import { BOOKS, getBook, getBookIds } from '../data/books';
import { BookTargetManifest, TargetZone } from '../types/target';

// Import all target manifests
import scienceTargets from '../data/targets/science.json';
import evsTargets from '../data/targets/evs.json';
import mathsTargets from '../data/targets/maths.json';
import hindiTargets from '../data/targets/hindi.json';
import englishTargets from '../data/targets/english.json';

const targetManifests: Record<string, BookTargetManifest> = {
  science: scienceTargets as BookTargetManifest,
  evs: evsTargets as BookTargetManifest,
  maths: mathsTargets as BookTargetManifest,
  hindi: hindiTargets as BookTargetManifest,
  english: englishTargets as BookTargetManifest,
};

export { BOOKS, getBook, getBookIds };

export function getTargetManifest(bookId: string): BookTargetManifest | null {
  return targetManifests[bookId] || null;
}

export function getPageTargets(bookId: string, page: number): TargetZone[] {
  const manifest = targetManifests[bookId];
  if (!manifest) return [];

  // Direct lookup
  let pageData = manifest.pages[String(page)];
  
  // If not explicitly mapped (e.g. beyond page 25), wrap around cyclic pages (1 to 25)
  if (!pageData) {
    const totalMapped = Object.keys(manifest.pages).length || 25;
    const cyclicPage = ((page - 1) % totalMapped) + 1;
    pageData = manifest.pages[String(cyclicPage)];
  }

  if (!pageData) return [];

  if (Array.isArray(pageData.targets) && pageData.targets.length > 0) {
    return pageData.targets;
  }
  if (pageData.target) {
    return [pageData.target];
  }
  return [];
}

export function getPageTarget(bookId: string, page: number): TargetZone | null {
  const targets = getPageTargets(bookId, page);
  return targets.length > 0 ? targets[0] : null;
}
