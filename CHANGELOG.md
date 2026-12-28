# Changelog

All notable changes to this project are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/).

## 1.2.1 - 2026-12-28

### Fixed

- A valid number pasted with invisible formatting characters was rejected. Copy and paste from WhatsApp or Urdu text often wraps a number in direction marks or embeddings (for example U+202A ... U+202C or U+200E), and the BOM or a zero-width space can end up inside it. Every validator now removes U+200B to U+200F, U+202A to U+202E, U+2060, U+2066 to U+2069, U+061C and U+FEFF wherever they appear, before the format checks. A number that is wrong without them is still rejected. Same change as in `laravel-pakistan-rules`.

## 1.2.0 - 2026-12-24

### Added

- Digits typed on an Urdu or Arabic keyboard are accepted. Urdu/Persian digits (`۰` to `۹`, U+06F0 to U+06F9) and Eastern Arabic digits (`٠` to `٩`, U+0660 to U+0669) are read as `0` to `9` by every validator, and the normalise and format functions return plain `0` to `9`. Before, a valid CNIC such as `۳۵۲۰۲-۱۲۳۴۵۶۷-۱` or a mobile number such as `۰۳۰۰-۱۲۳۴۵۶۷` was rejected. The format rules themselves are unchanged. Same change as in `laravel-pakistan-rules`.

### Changed

- Published on npm as `@asimcreative/pakistan-validators`. The README installs it with `npm install @asimcreative/pakistan-validators` and imports it in the browser from jsDelivr; installing from GitHub still works.

### Fixed

- IBAN: the 16-character account part was accepted only as digits. The SWIFT IBAN registry defines Pakistani IBANs as `PK2!n4!a16!c`, so the account part may also contain letters, and a valid IBAN such as `PK42 HABB 0012 ZX34 5678 90AB` was rejected. Letters are now accepted there; the mod-97 check is unchanged. Same change as in `laravel-pakistan-rules`.
- Mobile: unbalanced brackets were accepted, so `0300-1234567)` or `(0300 1234567` normalised as a valid number. Brackets must now come in non-empty, non-nested pairs, as in `(0300) 1234567` or `+92 (0)300 1234567`. Same change as in `laravel-pakistan-rules`.

## 1.1.0 - 2026-12-21

### Added

- Mobile numbers with the trunk zero in brackets after the country code, such as `+92 (0)300 1234567`, are accepted and normalised to `+923001234567`. They were rejected, while `laravel-pakistan-rules` already accepts them. Without brackets (`+9203001234567`) the number is still rejected.

### Fixed

- `MOBILE_FORMATS` is now frozen at runtime. It was only `readonly` in TypeScript, so plain JavaScript that sorted or pushed to it (for example while building a select box) changed the shared list for every other importer.

### Documentation

- README: how to validate the tax number of an individual. FBR uses the CNIC for individuals, which `isValidNtn()` rejects, so a form for both has to check `isValidNtn(value) || isValidCnic(value)`. Also states that the last NTN digit is not verified as a check digit.

## 1.0.1 - 2026-12-16

### Fixed

- Installing from GitHub (`npm install github:asimcreative/pakistan-validators`) now gives a working package. `dist/` is not committed, so a new `prepare` script builds it during the install; before, the package had no entry files.
- README: install instructions use the GitHub install, because the package is not on npm yet. The jsDelivr npm CDN snippet, which returned 404, is replaced with instructions for serving the built ES module yourself.

### Added

- `npm run test:pack` checks that the packed package contains every file that `main`, `module`, `types` and `exports` point to.

## 1.0.0 - 2026-12-16

### Added

- CNIC: `isValidCnic`, `formatCnic`, `normalizeCnic`, `cnicGender`.
- Mobile numbers: `normalizeMobile`, `isValidMobile`, `formatMobile` with the `e164`, `local` and `international` styles, and the `MOBILE_FORMATS` list.
- IBAN: `isValidIban` (with ISO 13616 mod-97 check), `formatIban`, `normalizeIban`, `ibanBankCode`.
- `isValidNtn` and `isValidPostalCode`.
- TypeScript types `CnicGender` and `MobileFormat`.
- ESM and CommonJS builds with type declarations; no runtime dependencies.
- Behaviour matches the PHP package [laravel-pakistan-rules](https://github.com/asimcreative/laravel-pakistan-rules).
