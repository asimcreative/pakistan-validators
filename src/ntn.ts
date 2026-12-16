import { phpTrim, scalarString } from './internal.js';

const NTN = /^\d{7}-?\d$/;

const POSTAL_CODE = /^[1-9]\d{4}$/;

/**
 * Checks a company/AOP NTN (National Tax Number): 7 digits and a check
 * digit, written as 1234567-8 (the dash is optional).
 *
 * @example isValidNtn('1234567-8') // true
 * @example isValidNtn(12345678)    // true
 */
export function isValidNtn(value: unknown): boolean {
  const input = scalarString(value);

  return input !== null && NTN.test(phpTrim(input));
}

/**
 * Checks a Pakistan Post code: 5 digits, not starting with 0, for example
 * 74200 (Karachi) or 44000 (Islamabad).
 *
 * @example isValidPostalCode('74200') // true
 * @example isValidPostalCode('04200') // false
 */
export function isValidPostalCode(value: unknown): boolean {
  const input = scalarString(value);

  return input !== null && POSTAL_CODE.test(phpTrim(input));
}
