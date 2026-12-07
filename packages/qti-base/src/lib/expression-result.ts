/** @internal */
export interface directedPair {
  destination: string;
  source: string;
}

// PK: EVENT: response from a INTERACTION_RESPONSE qti-interaction
/** @internal */
export interface ResponseInteraction {
  responseIdentifier: string;
  response: string | string[];
  state?: string | null;
}

/** @internal */
export interface Calculate {
  calculate: () => string | string[];
}

/** @internal */
export type float = number;
/** @internal */
export type integer = number;

// export type string|string[] = string | string[];

/** @public */
export type BaseType =
  | 'boolean'
  | 'directedPair'
  | 'duration'
  | 'float'
  | 'integer'
  | 'string'
  | 'identifier'
  | 'pair'
  | 'point'
  | 'record'; // record is a special type for QTI context variables

/** @internal */
export type Multiple = string | string[][];
/** @internal */
export type Ordered = string | string[][];

/** @public */
export type Cardinality = 'multiple' | 'ordered' | 'single' | 'record';
