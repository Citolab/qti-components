import type { BaseType, Cardinality } from './expression-result';

/** @public */
export type QtiAreaMapping = {
  defaultValue: number;
  lowerBound?: number;
  upperBound?: number;
  areaMapEntries: QtiAreaMapEntry[];
};

/** @public */
export type QtiAreaMapEntry = {
  shape: areaShape;
  coords: string;
  mappedValue: number;
  defaultValue: number;
};

/** @public */
export type QtiMapping = {
  defaultValue: number;
  lowerBound?: number;
  upperBound?: number;
  mapEntries: QtiMapEntry[];
};

/** @public */
export type QtiMapEntry = { mapKey: string; mappedValue: number; caseSensitive: boolean };

/** @public */
export type areaShape = 'default' | 'circle' | 'rect' | 'ellipse' | 'poly';
/** @public */
export interface VariableValue<T> {
  identifier: string;
  value: Readonly<T>;
  defaultValue?: T | null;
  type: 'outcome' | 'response' | 'context' | 'template';
}

/** @public */
export interface VariableDeclaration<T> extends VariableValue<T> {
  cardinality?: Cardinality;
  baseType?: BaseType;
}

/**
 * One `qti-interpolation-table-entry`. `sourceValue` is the *lower bound* of a
 * range rather than a value to match exactly, so the entries have to keep their
 * document order: the first whose bound the source value clears wins.
 *
 * @public
 */
export interface InterpolationTableEntry {
  sourceValue: number;
  targetValue: number;
  /** Whether `sourceValue` itself is in range. Defaults to true, per the spec. */
  includeBoundary: boolean;
}

/** @public */
export interface OutcomeVariable extends VariableDeclaration<string | string[] | null> {
  // specific to outcome variables
  interpolationTable?: InterpolationTableEntry[];
  /**
   * A qti-match-table's entries. Its targets are not necessarily numeric — a
   * match table may map onto identifiers or strings — so they stay as written.
   */
  matchTable?: Map<number, string>;
  externalScored?: 'human' | 'externalMachine' | null;
}

/** @public */
export interface ResponseVariable extends VariableDeclaration<string | string[] | null> {
  // specific to response variables
  candidateResponse?: string | string[] | null;
  mapping?: QtiMapping;
  areaMapping?: QtiAreaMapping; // Optional property for area mappings
  correctResponse?: string | string[] | null;
  /**
   * For `record` cardinality: the base type of each field, by field identifier, as declared on the
   * `qti-value` elements of the correct response. A record declaration has no `base-type` of its
   * own, so this is the only place the field types are known once the value is stored.
   */
  fieldBaseTypes?: Record<string, BaseType>;
}

/** @internal */
export interface TemplateVariable extends VariableDeclaration<string | string[] | number | boolean | null> {
  type: 'template';
  mathVariable?: boolean;
  paramVariable?: boolean;
}
