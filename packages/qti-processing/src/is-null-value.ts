/**
 * Whether an operand value is NULL in QTI terms: no value, an empty string or an empty container
 * (QTI 3 info model §2.2.2: "always treated as NULL values"; §2.11.3.34 repeats it). Operators share
 * this definition. Most yield NULL for a NULL operand, and NULL is false in a condition.
 */
export const isNullValue = (value: unknown): boolean =>
  value === null ||
  value === undefined ||
  value === '' ||
  (Array.isArray(value) ? value.length === 0 : typeof value === 'object' && Object.keys(value).length === 0);
