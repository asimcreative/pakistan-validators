import { digitsOnly, phpTrim, scalarString } from './internal.js';

/** Gender encoded in the last digit of a CNIC. */
export type CnicGender = 'male' | 'female';

const CNIC = /^[1-9]\d{4}(-?)\d{7}\1\d$/;

/**
 * Checks a CNIC (Computerised National Identity Card) number.
 *
 * 13 digits, written as XXXXX-XXXXXXX-X. Dashes are optional, but when used
 * they must sit in both standard positions. Surrounding whitespace is ignored.
 *
 * @example isValidCnic('35202-1234567-1') // true
 * @example isValidCnic('3520212345671')   // true
 * @example isValidCnic('35202-12345671')  // false (only one dash)
 */
export function isValidCnic(value: unknown): boolean {
  const input = scalarString(value);

  return input !== null && CNIC.test(phpTrim(input));
}

/**
 * Returns the CNIC as XXXXX-XXXXXXX-X, or null when it is not valid.
 *
 * @example formatCnic('3520212345671') // '35202-1234567-1'
 */
export function formatCnic(value: unknown): string | null {
  const digits = normalizeCnic(value);

  if (digits === null) {
    return null;
  }

  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12, 13)}`;
}

/**
 * Returns the 13 CNIC digits without dashes, or null when it is not valid.
 *
 * @example normalizeCnic('35202-1234567-1') // '3520212345671'
 */
export function normalizeCnic(value: unknown): string | null {
  if (!isValidCnic(value)) {
    return null;
  }

  return digitsOnly(scalarString(value) as string);
}

/**
 * NADRA encodes gender in the last digit: odd for male, even for female.
 * Returns 'male', 'female' or null when the CNIC is not valid.
 *
 * @example cnicGender('35202-1234567-1') // 'male'
 * @example cnicGender('35202-1234567-4') // 'female'
 */
export function cnicGender(value: unknown): CnicGender | null {
  const digits = normalizeCnic(value);

  if (digits === null) {
    return null;
  }

  return Number(digits.slice(-1)) % 2 === 1 ? 'male' : 'female';
}
