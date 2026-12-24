/**
 * Shared helpers. These intentionally reproduce PHP's behaviour (trim,
 * PCRE \s without the u flag, ASCII-only strtoupper) so results are
 * identical to the companion PHP package.
 */

/** Characters removed by PHP's trim(): space, \t, \n, \r, \0 and \x0B. */
const PHP_TRIM = /^[ \t\n\r\0\x0B]+|[ \t\n\r\0\x0B]+$/g;

/**
 * Converts accepted input to a string: strings with Arabic and Urdu digits
 * turned into 0-9, safe integers via String(). Anything else (null, floats,
 * objects, ...) returns null.
 */
export function scalarString(value: unknown): string | null {
  if (typeof value === 'string') {
    return localDigitsToAscii(value);
  }

  if (typeof value === 'number' && Number.isSafeInteger(value)) {
    return String(value);
  }

  return null;
}

/** Eastern Arabic (U+0660-U+0669) and Urdu/Persian (U+06F0-U+06F9) digits. */
const LOCAL_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;

/**
 * Turns digits typed on an Arabic or Urdu keyboard into 0-9, so such input is
 * checked like any other. Same mapping as the companion PHP package.
 */
export function localDigitsToAscii(value: string): string {
  return value.replace(LOCAL_DIGITS, (digit) => String(digit.charCodeAt(0) % 16));
}

export function phpTrim(value: string): string {
  return value.replace(PHP_TRIM, '');
}

export function digitsOnly(value: string): string {
  return value.replace(/\D+/g, '');
}

/** Uppercases a-z only, like PHP 8's locale-independent strtoupper(). */
export function asciiUpper(value: string): string {
  return value.replace(/[a-z]+/g, (match) => match.toUpperCase());
}
