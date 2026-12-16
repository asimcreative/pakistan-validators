/**
 * Shared helpers. These intentionally reproduce PHP's behaviour (trim,
 * PCRE \s without the u flag, ASCII-only strtoupper) so results are
 * identical to the companion PHP package.
 */

/** Characters removed by PHP's trim(): space, \t, \n, \r, \0 and \x0B. */
const PHP_TRIM = /^[ \t\n\r\0\x0B]+|[ \t\n\r\0\x0B]+$/g;

/**
 * Converts accepted input to a string: strings as-is, safe integers via
 * String(). Anything else (null, floats, objects, ...) returns null.
 */
export function scalarString(value: unknown): string | null {
  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'number' && Number.isSafeInteger(value)) {
    return String(value);
  }

  return null;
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
