export interface TargetZone {
  id: string;
  x: number;      // normalized 0-1
  y: number;      // normalized 0-1
  width: number;  // normalized 0-1
  height: number; // normalized 0-1
}

export interface PageTargets {
  target?: TargetZone;
  targets?: TargetZone[];
}

export interface BookTargetManifest {
  bookId: string;
  pages: Record<string, PageTargets>;
}
