import { asciiUpper, localDigitsToAscii } from './internal.js';

/** PCRE's \s in non-Unicode mode: space, \t, \n, \x0B, \f and \r. */
const WHITESPACE = /[ \t\n\x0B\f\r]+/g;

// PK2!n4!a16!c in the SWIFT IBAN registry: the 16-character account part may
// contain letters as well as digits.
const PK_IBAN = /^PK\d{2}[A-Z]{4}[A-Z0-9]{16}$/;

function compactIban(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  return asciiUpper(localDigitsToAscii(value).replace(WHITESPACE, ''));
}

/** ISO 13616 mod-97, computed in chunks so it never exceeds safe integer range. */
function ibanChecksum(iban: string): number {
  const rearranged = iban.slice(4) + iban.slice(0, 4);

  let numeric = '';
  for (const char of rearranged) {
    numeric += char >= 'A' && char <= 'Z' ? String(char.charCodeAt(0) - 55) : char;
  }

  let remainder = 0;
  for (let i = 0; i < numeric.length; i += 7) {
    remainder = Number(String(remainder) + numeric.slice(i, i + 7)) % 97;
  }

  return remainder;
}

/**
 * Checks a Pakistani IBAN: 24 characters made of PK, 2 check digits, a
 * 4-letter bank code and a 16-character account number (letters or digits).
 * The check digits are verified with the ISO 13616 mod-97 algorithm. Spaces
 * and lowercase are accepted. Only strings are accepted.
 *
 * @example isValidIban('PK36 SCBL 0000 0011 2345 6702') // true
 * @example isValidIban('PK37SCBL0000001123456702')      // false (bad check digits)
 */
export function isValidIban(value: unknown): boolean {
  const iban = compactIban(value);

  if (iban === null || !PK_IBAN.test(iban)) {
    return false;
  }

  return ibanChecksum(iban) === 1;
}

/**
 * Returns the IBAN in groups of four, or null when it is not valid.
 *
 * @example formatIban('pk36scbl0000001123456702') // 'PK36 SCBL 0000 0011 2345 6702'
 */
export function formatIban(value: unknown): string | null {
  const iban = normalizeIban(value);

  return iban === null ? null : (iban.match(/.{1,4}/g) as string[]).join(' ');
}

/**
 * Returns the IBAN uppercased without spaces, or null when it is not valid.
 *
 * @example normalizeIban('PK36 SCBL 0000 0011 2345 6702') // 'PK36SCBL0000001123456702'
 */
export function normalizeIban(value: unknown): string | null {
  return isValidIban(value) ? compactIban(value) : null;
}

/**
 * Returns the 4-letter bank code (characters 5 to 8), or null when the IBAN
 * is not valid.
 *
 * @example ibanBankCode('PK36SCBL0000001123456702') // 'SCBL'
 */
export function ibanBankCode(value: unknown): string | null {
  const iban = normalizeIban(value);

  return iban === null ? null : iban.slice(4, 8);
}
