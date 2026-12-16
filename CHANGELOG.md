# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## 1.0.0 - 2026-12-16

### Added

- CNIC: `isValidCnic`, `formatCnic`, `normalizeCnic`, `cnicGender`.
- Mobile numbers: `normalizeMobile`, `isValidMobile`, `formatMobile` with the
  `e164`, `local` and `international` styles, and the `MOBILE_FORMATS` list.
- IBAN: `isValidIban` (with ISO 13616 mod-97 check), `formatIban`,
  `normalizeIban`, `ibanBankCode`.
- `isValidNtn` and `isValidPostalCode`.
- TypeScript types `CnicGender` and `MobileFormat`.
- ESM and CommonJS builds with type declarations; no runtime dependencies.
- Behaviour matches the PHP package
  [laravel-pakistan-rules](https://github.com/asimcreative/laravel-pakistan-rules).
