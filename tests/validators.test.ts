import { describe, expect, it } from 'vitest';
import {
  MOBILE_FORMATS,
  cnicGender,
  formatCnic,
  formatIban,
  formatMobile,
  ibanBankCode,
  isValidCnic,
  isValidIban,
  isValidMobile,
  isValidNtn,
  isValidPostalCode,
  normalizeCnic,
  normalizeIban,
  normalizeMobile,
} from '../src/index.js';
import type { MobileFormat } from '../src/index.js';

const nonStrings: Array<[string, unknown]> = [
  ['null', null],
  ['undefined', undefined],
  ['boolean', true],
  ['object', {}],
  ['array', ['35202-1234567-1']],
  ['function', () => '35202-1234567-1'],
  ['NaN', Number.NaN],
  ['Infinity', Number.POSITIVE_INFINITY],
  ['float', 3520212345.5],
  ['bigint', BigInt(1)],
  ['symbol', Symbol('x')],
];

describe('CNIC', () => {
  it.each([
    ['with dashes', '35202-1234567-1'],
    ['without dashes', '3520212345671'],
    ['surrounding spaces', '  42101-1234567-2  '],
    ['surrounding tabs and newlines', '\t42101-1234567-2\n'],
    ['integer', 3520212345671],
  ])('accepts %s', (_label, cnic) => {
    expect(isValidCnic(cnic)).toBe(true);
  });

  it.each([
    ['too short', '35202-123456-1'],
    ['too long', '35202-12345678-1'],
    ['only one dash', '35202-12345671'],
    ['only the second dash', '352021234567-1'],
    ['misplaced dashes', '3520-21234567-1'],
    ['letters', '3520A-1234567-1'],
    ['starts with zero', '05202-1234567-1'],
    ['spaces inside', '35202 1234567 1'],
    ['empty', ''],
    ['form feed is not trimmed (PHP trim parity)', '35202-1234567-1\f'],
    ['non-digit Unicode characters', '٣٥٢٠٢-١٢٣٤٥٦٧-x'],
  ])('rejects %s', (_label, cnic) => {
    expect(isValidCnic(cnic)).toBe(false);
  });

  it.each(nonStrings)('rejects %s without throwing', (_label, value) => {
    expect(isValidCnic(value)).toBe(false);
    expect(formatCnic(value)).toBeNull();
    expect(normalizeCnic(value)).toBeNull();
    expect(cnicGender(value)).toBeNull();
  });

  it('formats and normalizes', () => {
    expect(formatCnic('3520212345671')).toBe('35202-1234567-1');
    expect(formatCnic(' 35202-1234567-1 ')).toBe('35202-1234567-1');
    expect(formatCnic(3520212345671)).toBe('35202-1234567-1');
    expect(normalizeCnic('35202-1234567-1')).toBe('3520212345671');
    expect(formatCnic('invalid')).toBeNull();
    expect(normalizeCnic('invalid')).toBeNull();
  });

  it('reads gender from the last digit', () => {
    expect(cnicGender('35202-1234567-1')).toBe('male');
    expect(cnicGender('35202-1234567-9')).toBe('male');
    expect(cnicGender('35202-1234567-4')).toBe('female');
    expect(cnicGender('35202-1234567-0')).toBe('female');
    expect(cnicGender('nope')).toBeNull();
  });
});

describe('Mobile numbers', () => {
  it.each([
    ['local', '03001234567'],
    ['local with dash', '0300-1234567'],
    ['local with space', '0300 1234567'],
    ['e164', '+923001234567'],
    ['e164 with spaces', '+92 300 1234567'],
    ['country code without plus', '923001234567'],
    ['international prefix', '00923001234567'],
    ['brackets and dots', '(0300) 123.4567'],
    ['bracketed trunk zero', '+92 (0)300 1234567'],
    ['bracketed trunk zero, no spaces', '+92(0)3001234567'],
    ['bracketed trunk zero after 0092', '0092 (0) 300-1234567'],
    ['surrounding whitespace', '  0300-1234567\n'],
    ['integer with country code', 923001234567],
  ])('normalizes %s', (_label, input) => {
    expect(normalizeMobile(input)).toBe('+923001234567');
    expect(isValidMobile(input)).toBe(true);
  });

  it.each([
    ['landline', '021-35123456'],
    ['too short', '0300123456'],
    ['too long', '030012345678'],
    ['not a 3 after the prefix', '04001234567'],
    ['other country', '+913001234567'],
    ['trunk zero after country code without brackets', '+9203001234567'],
    ['letters', '0300-ABCDEFG'],
    ['integer loses leading zero', 3001234567],
    ['non-breaking space is not a separator (PCRE parity)', '0300 1234567'],
    ['plus in the middle', '0300+1234567'],
    ['unbalanced closing bracket', '0300-1234567)'],
    ['unbalanced opening bracket', '(0300 1234567'],
    ['nested brackets', '((0300)) 1234567'],
    ['empty brackets', '() 0300-1234567'],
  ])('rejects %s', (_label, input) => {
    expect(normalizeMobile(input)).toBeNull();
    expect(isValidMobile(input)).toBe(false);
  });

  it.each(nonStrings)('rejects %s without throwing', (_label, value) => {
    expect(normalizeMobile(value)).toBeNull();
    expect(isValidMobile(value)).toBe(false);
    expect(formatMobile(value)).toBeNull();
  });

  it('formats in every style', () => {
    expect(formatMobile('0300-1234567')).toBe('+923001234567');
    expect(formatMobile('0300-1234567', 'e164')).toBe('+923001234567');
    expect(formatMobile('+923001234567', 'local')).toBe('0300-1234567');
    expect(formatMobile('03001234567', 'international')).toBe('+92 300 1234567');
    expect(formatMobile('12345')).toBeNull();
  });

  it('falls back to e164 for an unknown style', () => {
    expect(formatMobile('03001234567', 'nope' as MobileFormat)).toBe('+923001234567');
  });

  it('exposes the list of styles', () => {
    expect(MOBILE_FORMATS).toEqual(['e164', 'local', 'international']);
  });

  it('cannot be changed by a caller at runtime', () => {
    const list = MOBILE_FORMATS as MobileFormat[];
    expect(Object.isFrozen(MOBILE_FORMATS)).toBe(true);
    expect(() => list.sort()).toThrow(TypeError);
    expect(() => list.push('e164')).toThrow(TypeError);
    expect(MOBILE_FORMATS).toEqual(['e164', 'local', 'international']);
  });
});

describe('IBAN', () => {
  it('accepts the registry example in any spacing or case', () => {
    expect(isValidIban('PK36SCBL0000001123456702')).toBe(true);
    expect(isValidIban('PK36 SCBL 0000 0011 2345 6702')).toBe(true);
    expect(isValidIban('pk36scbl0000001123456702')).toBe(true);
    expect(isValidIban('\tPK36 SCBL\n0000 0011 2345 6702 ')).toBe(true);
  });

  it('accepts letters in the account part, as the IBAN registry allows (PK2!n4!a16!c)', () => {
    expect(isValidIban('PK42HABB0012ZX34567890AB')).toBe(true);
    expect(isValidIban('pk42 habb 0012 zx34 5678 90ab')).toBe(true);
    expect(formatIban('pk42habb0012zx34567890ab')).toBe('PK42 HABB 0012 ZX34 5678 90AB');
    expect(normalizeIban('PK42 HABB 0012 ZX34 5678 90AB')).toBe('PK42HABB0012ZX34567890AB');
    expect(ibanBankCode('PK42HABB0012ZX34567890AB')).toBe('HABB');
  });

  it.each([
    ['wrong check digits', 'PK37SCBL0000001123456702'],
    ['letters in the account part with wrong check digits', 'PK43HABB0012ZX34567890AB'],
    ['changed letter in the account part', 'PK42HABB0012ZY34567890AB'],
    ['punctuation in the account part', 'PK36SCBL000000112345670_'],
    ['changed account digit', 'PK36SCBL0000001123456703'],
    ['swapped account digits', 'PK36SCBL0000001123456720'],
    ['other country', 'GB82WEST12345698765432'],
    ['too short', 'PK36SCBL000000112345670'],
    ['too long', 'PK36SCBL00000011234567021'],
    ['digits in bank code', 'PK36SCB10000001123456702'],
    ['dashes', 'PK36-SCBL-0000-0011-2345-6702'],
    ['non-ASCII letter that uppercases to S (strtoupper parity)', 'PK36ſCBL0000001123456702'],
    ['empty', ''],
  ])('rejects %s', (_label, iban) => {
    expect(isValidIban(iban)).toBe(false);
  });

  it.each([...nonStrings, ['integer', 123] as [string, unknown]])(
    'rejects %s without throwing',
    (_label, value) => {
      expect(isValidIban(value)).toBe(false);
      expect(formatIban(value)).toBeNull();
      expect(normalizeIban(value)).toBeNull();
      expect(ibanBankCode(value)).toBeNull();
    },
  );

  it('formats, normalizes and reads the bank code', () => {
    expect(formatIban('pk36scbl0000001123456702')).toBe('PK36 SCBL 0000 0011 2345 6702');
    expect(normalizeIban('PK36 SCBL 0000 0011 2345 6702')).toBe('PK36SCBL0000001123456702');
    expect(ibanBankCode('PK36SCBL0000001123456702')).toBe('SCBL');
    expect(ibanBankCode('PK37SCBL0000001123456702')).toBeNull();
    expect(formatIban('PK37SCBL0000001123456702')).toBeNull();
  });
});

describe('NTN', () => {
  it('validates', () => {
    expect(isValidNtn('1234567-8')).toBe(true);
    expect(isValidNtn('12345678')).toBe(true);
    expect(isValidNtn(' 1234567-8 ')).toBe(true);
    expect(isValidNtn(12345678)).toBe(true);
    expect(isValidNtn('123456-7')).toBe(false);
    expect(isValidNtn('1234567-89')).toBe(false);
    expect(isValidNtn('ABCDEFG-H')).toBe(false);
    expect(isValidNtn('1234567--8')).toBe(false);
  });

  it('does not accept a CNIC, so a form for individuals has to check both (README FAQ)', () => {
    const isTaxNumber = (value: unknown) => isValidNtn(value) || isValidCnic(value);

    expect(isValidNtn('35202-1234567-1')).toBe(false);
    expect(isTaxNumber('1234567-8')).toBe(true);
    expect(isTaxNumber('35202-1234567-1')).toBe(true);
    expect(isTaxNumber('1234567')).toBe(false);
  });

  it.each(nonStrings)('rejects %s without throwing', (_label, value) => {
    expect(isValidNtn(value)).toBe(false);
  });
});

describe('Postal codes', () => {
  it('validates', () => {
    expect(isValidPostalCode('74200')).toBe(true);
    expect(isValidPostalCode(' 54000 ')).toBe(true);
    expect(isValidPostalCode(44000)).toBe(true);
    expect(isValidPostalCode('7420')).toBe(false);
    expect(isValidPostalCode('742000')).toBe(false);
    expect(isValidPostalCode('04200')).toBe(false);
    expect(isValidPostalCode('74A00')).toBe(false);
    expect(isValidPostalCode(-7420)).toBe(false);
  });

  it.each(nonStrings)('rejects %s without throwing', (_label, value) => {
    expect(isValidPostalCode(value)).toBe(false);
  });
});

describe('Urdu and Arabic keyboard digits', () => {
  it('reads Urdu/Persian digits (U+06F0-U+06F9) as 0-9', () => {
    expect(formatCnic('۳۵۲۰۲-۱۲۳۴۵۶۷-۱')).toBe('35202-1234567-1');
    expect(normalizeCnic('۳۵۲۰۲۱۲۳۴۵۶۷۱')).toBe('3520212345671');
    expect(cnicGender('۳۵۲۰۲-۱۲۳۴۵۶۷-۴')).toBe('female');
    expect(normalizeMobile('۰۳۰۰-۱۲۳۴۵۶۷')).toBe('+923001234567');
    expect(formatMobile('+۹۲ ۳۰۰ ۱۲۳۴۵۶۷', 'local')).toBe('0300-1234567');
    expect(isValidNtn('۱۲۳۴۵۶۷-۸')).toBe(true);
    expect(isValidPostalCode('۷۴۲۰۰')).toBe(true);
    expect(normalizeIban('PK۳۶ SCBL ۰۰۰۰ ۰۰۱۱ ۲۳۴۵ ۶۷۰۲')).toBe('PK36SCBL0000001123456702');
  });

  it('reads Eastern Arabic digits (U+0660-U+0669) as 0-9', () => {
    expect(normalizeCnic('٣٥٢٠٢-١٢٣٤٥٦٧-١')).toBe('3520212345671');
    expect(normalizeMobile('٠٣٠٠١٢٣٤٥٦٧')).toBe('+923001234567');
  });

  it('treats a mix of Urdu and ASCII digits as one number', () => {
    expect(normalizeCnic('35202-۱۲۳۴۵۶۷-1')).toBe('3520212345671');
  });

  it('still applies the format rules', () => {
    expect(isValidCnic('۳۵۲۰۲-۱۲۳۴۵۶-۱')).toBe(false);
    expect(isValidCnic('۰۵۲۰۲-۱۲۳۴۵۶۷-۱')).toBe(false);
    expect(isValidMobile('۰۲۱-۳۴۵۶۷۸۹۰')).toBe(false);
    expect(isValidNtn('۱۲۳۴۵۶-۷')).toBe(false);
    expect(isValidPostalCode('۰۴۲۰۰')).toBe(false);
    expect(isValidIban('PK۳۷SCBL0000001123456702')).toBe(false);
  });
});

describe('Invisible marks pasted with a number', () => {
  it('treats a mobile number mixing ASCII and Urdu digits as one number', () => {
    expect(normalizeMobile('0300-۱۲۳۴567')).toBe('+923001234567');
    expect(normalizeMobile('+92 ۳00 1234۵۶۷')).toBe('+923001234567');
  });

  it('ignores direction marks, embeddings, zero-width characters and the BOM', () => {
    expect(normalizeMobile('‪+92 300 1234567‬')).toBe('+923001234567');
    expect(normalizeMobile('‎0300-1234567‎')).toBe('+923001234567');
    expect(normalizeMobile('⁦۰۳۰۰-۱۲۳۴۵۶۷⁩')).toBe('+923001234567');
    expect(normalizeCnic('35202-1234567-1‏')).toBe('3520212345671');
    expect(normalizeCnic('﻿3520212345671')).toBe('3520212345671');
    expect(normalizeCnic('35202؜-1234567​-1')).toBe('3520212345671');
    expect(isValidNtn('‏1234567-8')).toBe(true);
    expect(isValidPostalCode('‎74200')).toBe(true);
    expect(normalizeIban('‪PK36 SCBL 0000 0011 2345 6702‬')).toBe('PK36SCBL0000001123456702');
  });

  it('does not rescue an invalid number', () => {
    expect(isValidCnic('‏35202-123456-1')).toBe(false);
    expect(isValidMobile('‪021-34567890‬')).toBe(false);
    expect(isValidMobile('‎')).toBe(false);
  });
});
