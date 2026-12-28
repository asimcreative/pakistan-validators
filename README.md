# Pakistan Validators: CNIC, mobile number, IBAN, NTN and postal code validation in JavaScript

pakistan-validators is a free, open-source JavaScript and TypeScript library for developers that validates, normalises and formats Pakistani CNICs, mobile numbers, IBANs, NTNs and postal codes, in the browser or in Node, with zero dependencies. It is built by [Muhammad Asim Saleem](https://www.asimsaleem.dev) and gives the same results as the Laravel package [laravel-pakistan-rules](https://github.com/asimcreative/laravel-pakistan-rules).

**Install:** `npm install @asimcreative/pakistan-validators` · **Try the same checks online:** [Pakistan Developer Toolkit](https://asimcreative.github.io/pk-dev-toolkit/)

[![CI](https://github.com/asimcreative/pakistan-validators/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/pakistan-validators/actions/workflows/ci.yml) [![npm](https://img.shields.io/npm/v/@asimcreative/pakistan-validators.svg)](https://www.npmjs.com/package/@asimcreative/pakistan-validators) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE) [![TypeScript](https://img.shields.io/badge/language-TypeScript-3178c6.svg)](https://www.typescriptlang.org/) [![Dependencies: none](https://img.shields.io/badge/dependencies-none-brightgreen.svg)](package.json)

- **Matches the PHP version.** Same rules and same results as the Laravel package [laravel-pakistan-rules](https://github.com/asimcreative/laravel-pakistan-rules). Your front end and back end accept exactly the same input.
- **Accepts input as people type it.** `0300-1234567`, `+92 300 1234567`, `+92 (0)300 1234567` and `00923001234567` all normalise to `+923001234567`.
- **Never throws.** Every function takes `unknown`. Bad input gives `false` or `null`.
- **Small and typed.** ESM and CommonJS builds, TypeScript declarations included, tree-shakeable.

## Contents

- [Installation](#installation)
- [Usage](#usage)
  - [Node](#node)
  - [Browser](#browser)
  - [React form](#react-form)
  - [Vue](#vue)
- [API reference](#api-reference)
- [Rules in detail](#rules-in-detail)
- [Parity with the PHP package](#parity-with-the-php-package)
- [FAQ](#faq)
- [Contributing](#contributing)
- [License](#license)

## Installation

```bash
npm install @asimcreative/pakistan-validators
```

Or with another package manager: `pnpm add @asimcreative/pakistan-validators`, `yarn add @asimcreative/pakistan-validators`.

Works in Node 18+ and in any modern browser or bundler (Vite, webpack, Next.js, Nuxt and others).

> The unscoped npm name `pakistan-validators` belongs to an unrelated package, so this one uses the `@asimcreative` scope.

## Usage

### Node

```js
// ESM
import { isValidCnic, formatMobile, isValidIban } from '@asimcreative/pakistan-validators';

// CommonJS
const { isValidCnic, formatMobile, isValidIban } = require('@asimcreative/pakistan-validators');

isValidCnic('35202-1234567-1');                 // true
formatMobile('0300 1234567', 'international');  // '+92 300 1234567'
isValidIban('PK36 SCBL 0000 0011 2345 6702');   // true
```

A quick tour:

```ts
import {
  isValidCnic, formatCnic, normalizeCnic, cnicGender,
  normalizeMobile, isValidMobile, formatMobile,
  isValidIban, formatIban, normalizeIban, ibanBankCode,
  isValidNtn, isValidPostalCode,
} from '@asimcreative/pakistan-validators';

// CNIC
isValidCnic('3520212345671');       // true  (dashes are optional...)
isValidCnic('35202-12345671');      // false (...but must be in both places)
formatCnic('3520212345671');        // '35202-1234567-1'
normalizeCnic('35202-1234567-1');   // '3520212345671'
cnicGender('35202-1234567-1');      // 'male'
cnicGender('35202-1234567-4');      // 'female'

// Mobile numbers
normalizeMobile('(0300) 123.4567');            // '+923001234567'
isValidMobile('021-35123456');                 // false (landline)
formatMobile('+923001234567', 'local');        // '0300-1234567'
formatMobile('03001234567', 'international');  // '+92 300 1234567'
formatMobile('03001234567');                   // '+923001234567' (e164 is the default)

// IBAN
isValidIban('pk36scbl0000001123456702');       // true
isValidIban('PK37SCBL0000001123456702');       // false (check digits do not match)
formatIban('pk36scbl0000001123456702');        // 'PK36 SCBL 0000 0011 2345 6702'
normalizeIban('PK36 SCBL 0000 0011 2345 6702');// 'PK36SCBL0000001123456702'
ibanBankCode('PK36SCBL0000001123456702');      // 'SCBL'

// NTN and postal codes
isValidNtn('1234567-8');       // true
isValidNtn('35202-1234567-1'); // false (a CNIC; see "How do I validate the tax number of an individual?")
isValidPostalCode('74200');    // true
isValidPostalCode(44000);      // true (integers are accepted)
```

### Browser

Import the ES module straight from a CDN, with no build step:

```html
<input id="cnic" placeholder="35202-1234567-1">
<p id="result"></p>

<script type="module">
  import { isValidCnic, formatCnic } from 'https://cdn.jsdelivr.net/npm/@asimcreative/pakistan-validators@1/dist/esm/index.js';

  const input = document.querySelector('#cnic');
  const result = document.querySelector('#result');

  input.addEventListener('input', () => {
    result.textContent = isValidCnic(input.value)
      ? `Valid: ${formatCnic(input.value)}`
      : 'Not a valid CNIC';
  });
</script>
```

To host it yourself instead, copy `node_modules/@asimcreative/pakistan-validators/dist/esm/` to your site and import `index.js` from there. With a bundler, import it the same way as in Node.

### React form

```tsx
import { useState, type FormEvent } from 'react';
import { isValidCnic, normalizeCnic, normalizeMobile } from '@asimcreative/pakistan-validators';

export function SignupForm() {
  const [cnic, setCnic] = useState('');
  const [mobile, setMobile] = useState('');
  const [touched, setTouched] = useState(false);

  const mobileE164 = normalizeMobile(mobile);
  const cnicOk = isValidCnic(cnic);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);

    if (!cnicOk || mobileE164 === null) {
      return;
    }

    // Send normalised values so the server stores one format.
    fetch('/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cnic: normalizeCnic(cnic), mobile: mobileE164 }),
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label>
        CNIC
        <input value={cnic} onChange={(e) => setCnic(e.target.value)} placeholder="35202-1234567-1" />
      </label>
      {touched && !cnicOk && <p role="alert">Enter a 13-digit CNIC, for example 35202-1234567-1.</p>}

      <label>
        Mobile
        <input value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="0300 1234567" />
      </label>
      {touched && mobileE164 === null && <p role="alert">Enter a Pakistani mobile number.</p>}

      <button type="submit">Sign up</button>
    </form>
  );
}
```

The same functions plug into form libraries. For example, with React Hook Form:

```tsx
<input {...register('mobile', { validate: (v) => isValidMobile(v) || 'Enter a Pakistani mobile number' })} />
```

### Vue

```vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import { formatIban, ibanBankCode, isValidIban } from '@asimcreative/pakistan-validators';

const iban = ref('');
const valid = computed(() => isValidIban(iban.value));
const pretty = computed(() => formatIban(iban.value));
const bank = computed(() => ibanBankCode(iban.value));
</script>

<template>
  <label>
    IBAN
    <input v-model="iban" placeholder="PK36 SCBL 0000 0011 2345 6702" />
  </label>

  <p v-if="iban && !valid">This is not a valid Pakistani IBAN.</p>
  <p v-else-if="valid">{{ pretty }} (bank code {{ bank }})</p>
</template>
```

## API reference

Every function accepts `unknown` and never throws.

| Function | Returns | Description |
| --- | --- | --- |
| `isValidCnic(value)` | `boolean` | 13-digit CNIC, with dashes in both standard places or none. |
| `formatCnic(value)` | `string \| null` | `XXXXX-XXXXXXX-X`. |
| `normalizeCnic(value)` | `string \| null` | The 13 digits without dashes. |
| `cnicGender(value)` | `'male' \| 'female' \| null` | From the last digit: odd is male, even is female. |
| `normalizeMobile(value)` | `string \| null` | E.164 form, for example `+923001234567`. |
| `isValidMobile(value)` | `boolean` | `true` when `normalizeMobile` returns a value. |
| `formatMobile(value, style?)` | `string \| null` | `style` is a `MobileFormat`: `'e164'` (default), `'local'` or `'international'`. |
| `isValidIban(value)` | `boolean` | Pakistani IBAN with a valid ISO 13616 mod-97 checksum. |
| `formatIban(value)` | `string \| null` | Groups of four, for example `PK36 SCBL 0000 0011 2345 6702`. |
| `normalizeIban(value)` | `string \| null` | Uppercase, no whitespace. |
| `ibanBankCode(value)` | `string \| null` | The 4-letter bank code (characters 5 to 8), for example `SCBL`. |
| `isValidNtn(value)` | `boolean` | 7 digits and a check digit, with an optional dash: `1234567-8`. |
| `isValidPostalCode(value)` | `boolean` | 5 digits, not starting with `0`. |

### Types and constants

```ts
type CnicGender = 'male' | 'female';
type MobileFormat = 'e164' | 'local' | 'international';

const MOBILE_FORMATS: readonly MobileFormat[]; // ['e164', 'local', 'international']
```

| Style | Example |
| --- | --- |
| `'e164'` | `+923001234567` |
| `'local'` | `0300-1234567` |
| `'international'` | `+92 300 1234567` |

An unknown `style` at runtime falls back to `'e164'`.

## Rules in detail

These are format checks. They tell you a value is well formed. They cannot tell you that a CNIC was actually issued or that a bank account exists.

| Data | Input accepted | Rule |
| --- | --- | --- |
| CNIC | string or integer | After trimming: `^[1-9]\d{4}(-?)\d{7}\1\d$`. Dashes are optional but must appear in both positions. |
| Mobile | string or integer | ASCII whitespace, `-` and `.` are removed, then a trunk zero in brackets after the country code (`+92 (0)300 1234567`), then other brackets, which must come in non-empty, non-nested pairs. After that `^(?:\+92\|0092\|92\|0)(3\d{9})$` must match. The result is `+92` followed by the 10 captured digits. |
| IBAN | string only | Whitespace removed and uppercased, then `^PK\d{2}[A-Z]{4}[A-Z0-9]{16}$` (24 characters; the account part may contain letters, as the IBAN registry allows) and ISO 13616 mod-97 must equal 1. |
| NTN | string or integer | After trimming: `^\d{7}-?\d$`. Only the format is checked; the last digit is not verified as a check digit. A CNIC is rejected. |
| Postal code | string or integer | After trimming: `^[1-9]\d{4}$`. |

Before any rule runs, digits typed on an Urdu or Arabic keyboard (`۰` to `۹`, U+06F0 to U+06F9, and `٠` to `٩`, U+0660 to U+0669) are turned into `0` to `9`, so `۳۵۲۰۲-۱۲۳۴۵۶۷-۱` is a valid CNIC and `normalizeCnic()` returns `3520212345671`. No other Unicode digits are converted. Invisible formatting characters that copy and paste carries along, such as the direction marks WhatsApp and Urdu text put around a number (U+200B to U+200F, U+202A to U+202E, U+2060, U+2066 to U+2069, U+061C and U+FEFF), are removed wherever they appear.

Anything else (`null`, `undefined`, booleans, objects, arrays, `NaN`, non-integer numbers) is rejected.

Integers work where they make sense: `isValidCnic(3520212345671)` and `isValidPostalCode(74200)` are `true`. A mobile number stored as an integer loses its leading `0`, so `3001234567` is rejected, while `923001234567` is accepted.

## Parity with the PHP package

This library is a port of the `Pakistan` helper class in [laravel-pakistan-rules](https://github.com/asimcreative/laravel-pakistan-rules), so a value accepted in the browser is also accepted by Laravel validation, and the other way round. To keep results identical, it copies PHP's behaviour where JavaScript would differ:

- Trimming removes the same characters as PHP's `trim()` (space, `\t`, `\n`, `\r`, `\0`, `\x0B`). JavaScript's `String.prototype.trim()` also strips characters such as the non-breaking space and form feed. This library does not.
- "Whitespace" means ASCII whitespace only, as in PHP regular expressions without the `u` flag. A non-breaking space inside a mobile number makes it invalid in both.
- IBAN uppercasing only touches `a` to `z`, like PHP 8's `strtoupper()`.
- Urdu and Arabic keyboard digits are turned into `0` to `9`, and the same invisible formatting characters are removed, in both packages.

One difference is unavoidable. PHP rejects floats such as `3520212345671.0`, but JavaScript has a single number type and cannot tell `3520212345671.0` from `3520212345671`, so this library accepts it. Numbers that are not whole are always rejected.

## FAQ

### How do I validate a CNIC number in JavaScript?

Call `isValidCnic('35202-1234567-1')`. It accepts 13 digits with dashes in both standard places (`XXXXX-XXXXXXX-X`) or none, and `formatCnic` and `normalizeCnic` give you either form back. `cnicGender` reads the last digit: odd is male, even is female.

### What is the regex for a Pakistani mobile number?

After removing spaces, `-`, `(`, `)` and `.` (brackets must be in matching pairs, so `0300-1234567)` is rejected, and a bracketed trunk zero after the country code, as in `+92 (0)300 1234567`), the number must match `^(?:\+92|0092|92|0)(3\d{9})$`. `isValidMobile` does this for you, and `normalizeMobile` returns the E.164 form such as `+923001234567`, so `0300-1234567`, `+92 300 1234567` and `00923001234567` all count as the same number.

### How do I validate the tax number of an individual?

FBR uses the 13-digit CNIC as the [registration number of an individual](https://fbr.gov.pk/categ/register-income-tax/51147/30846/71148), while companies and AOPs (associations of persons) get a separate NTN. A form that takes both should accept either:

```js
import { isValidCnic, isValidNtn } from '@asimcreative/pakistan-validators';

const isTaxNumber = (value) => isValidNtn(value) || isValidCnic(value);

isTaxNumber('1234567-8');       // true  (company or AOP)
isTaxNumber('35202-1234567-1'); // true  (individual)
isTaxNumber('1234567');         // false (the digit after the dash is missing)
```

This is the same check as `Ntn::make()->orCnic()` in the Laravel package.

### Does it check the Pakistani IBAN checksum?

Yes. `isValidIban` checks the `PK` format (24 characters: `PK`, two check digits, a 4-letter bank code and a 16-character account number of letters or digits) and the ISO 13616 mod-97 checksum. `ibanBankCode` returns the bank code, for example `SCBL`.

### Can it tell me whether a CNIC or bank account is real?

No. These are format checks: they tell you a value is well formed, not that a CNIC was issued or that an account exists.

### Does it work with React, Vue, Next.js or plain HTML?

Yes. It ships ESM and CommonJS builds with TypeScript types and no dependencies, so it works in Node 18+, in any modern browser and with bundlers such as Vite, webpack, Next.js and Nuxt. See [Usage](#usage) for React and Vue examples.

### Is it free?

Yes, it is free and open source under the MIT licence.

## Contributing

Issues and pull requests are welcome at [github.com/asimcreative/pakistan-validators](https://github.com/asimcreative/pakistan-validators).

```bash
npm install
npm test            # unit tests (vitest)
npm run typecheck   # strict TypeScript check of src and tests
npm run test:dist   # build ESM + CJS and load both builds
npm run test:pack   # check the installable package contains every entry point
```

If you change a rule, please change it in [laravel-pakistan-rules](https://github.com/asimcreative/laravel-pakistan-rules) as well, so the two packages keep giving the same results.

## License

MIT. Copyright (c) 2026 [Muhammad Asim Saleem](https://www.asimsaleem.dev). See [LICENSE](LICENSE).
