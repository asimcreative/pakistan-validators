import { phpTrim, scalarString } from './internal.js';

/**
 * Output styles for {@link formatMobile}.
 *
 * - `e164`: +923001234567
 * - `local`: 0300-1234567
 * - `international`: +92 300 1234567
 */
export type MobileFormat = 'e164' | 'local' | 'international';

/**
 * The available {@link MobileFormat} values, handy for select boxes and tests.
 * Frozen, so a caller that sorts or pushes to it cannot change the list for
 * everyone else who imports it.
 */
export const MOBILE_FORMATS: readonly MobileFormat[] = Object.freeze(['e164', 'local', 'international'] as const);

/** Separators people type: whitespace (ASCII, as PCRE's \s), dashes and dots. */
const SEPARATORS = /[ \t\n\x0B\f\r\-.]+/g;

/**
 * "+92 (0)300 1234567": the bracketed trunk zero is dropped when dialling
 * from abroad, so it is removed after a country code.
 */
const BRACKETED_TRUNK_ZERO = /^(\+92|0092|92)\(0\)/;

const BRACKETS = /[()]/g;

/**
 * Brackets must come in non-empty, non-nested pairs, as in "(0300) 1234567".
 * A stray "(" or ")" means the number was mistyped.
 */
const BALANCED_BRACKETS = /^[^()]*(?:\([^()]+\)[^()]*)*$/;

const MOBILE = /^(?:\+92|0092|92|0)(3\d{9})$/;

/**
 * Returns a Pakistani mobile number in E.164 form (+923001234567), or null
 * when it is not valid.
 *
 * Accepts the ways people actually type them: 03001234567, 0300-1234567,
 * 0300 1234567, +92 300 1234567, 923001234567, 00923001234567 and, after a
 * country code, the trunk zero in brackets: +92 (0)300 1234567.
 *
 * @example normalizeMobile('0300-1234567') // '+923001234567'
 */
export function normalizeMobile(value: unknown): string | null {
  const input = scalarString(value);

  if (input === null) {
    return null;
  }

  const stripped = phpTrim(input).replace(SEPARATORS, '');

  if (!BALANCED_BRACKETS.test(stripped)) {
    return null;
  }

  const compact = stripped.replace(BRACKETED_TRUNK_ZERO, '$1').replace(BRACKETS, '');
  const match = MOBILE.exec(compact);

  return match === null ? null : `+92${match[1]}`;
}

/**
 * Checks a Pakistani mobile number in any of the common written forms.
 *
 * @example isValidMobile('+92 300 1234567') // true
 * @example isValidMobile('021-35123456')    // false (landline)
 */
export function isValidMobile(value: unknown): boolean {
  return normalizeMobile(value) !== null;
}

/**
 * Formats a valid mobile number in one of the {@link MobileFormat} styles.
 * Unknown styles fall back to `e164`. Returns null when the number is not valid.
 *
 * @example formatMobile('03001234567')                  // '+923001234567'
 * @example formatMobile('03001234567', 'local')         // '0300-1234567'
 * @example formatMobile('03001234567', 'international') // '+92 300 1234567'
 */
export function formatMobile(value: unknown, style: MobileFormat = 'e164'): string | null {
  const e164 = normalizeMobile(value);

  if (e164 === null) {
    return null;
  }

  const national = e164.slice(3); // 3001234567

  switch (style) {
    case 'local':
      return `0${national.slice(0, 3)}-${national.slice(3)}`;
    case 'international':
      return `+92 ${national.slice(0, 3)} ${national.slice(3)}`;
    default:
      return e164;
  }
}
