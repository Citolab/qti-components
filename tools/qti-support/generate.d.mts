export interface StoryRow {
  id: string;
  profile: string;
  folder: string;
  readme: string;
  status: string;
  story: string[];
  alias: string | null;
}
export interface MatrixRow {
  name: string;
  status: string;
  notes: string;
}
export interface OrphanStory {
  name: string;
  file: string;
  status: string;
}
export interface Matrix {
  rows: MatrixRow[];
  criterionRows: StoryRow[];
  orphans: OrphanStory[];
  decisions: { id: string; title: string; rows: string[] }[];
  problems: string[];
}
export declare const PAGE_PATH: string;
export declare const XSD_REFERENCE: string;
export declare const XSD_EARLIER: string;
export declare const repoRoot: string;
export declare function buildMatrix(): Matrix;
export declare function buildPage(): string;
export declare function sha256(file: string): string;
