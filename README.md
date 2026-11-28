# HOLISTIK API

**Status: DRAFT — 28 November 2026.** Kontrak, bukan backend. Clinic Ready tanpa lab. Hanya data sintetis; dilarang memasukkan credential, data pasien, URL internal. Tidak ada API produksi atau mock server aktif.

## Mulai

1. Baca [kontrak Sprint 01](openapi/sprint-01.json) (OpenAPI 3.0.3).
2. Import [Postman collection](postman/sprint-01.postman_collection.json) dan [environment](postman/local.postman_environment.json). Request memakai placeholder localhost; isi token lokal sendiri. Saved examples dapat diperiksa tanpa server.
3. Baca [keputusan terbuka dan traceability](docs/sprint-01.md) sebelum coding.
4. Jalankan `node scripts/check-contract.mjs` (Node 20+). Validasi struktur dasar dan parity; bukan integration test.

## Scope
12 operasi: IAM/context, lookup, P01, P02, P03, Encounter dan queue. Tidak ada login provisioning, klinis nyata, billing, farmasi, BPJS/SATUSEHAT live. Postman public workspace dan GitHub Pages belum diaktifkan.

## Portal dokumentasi (Swagger UI)

- [Panduan publikasi dan preview lokal](docs/portal.md).
- GitHub Pages: `https://bofandra.github.io/holistik-api/` adalah alamat yang direncanakan, belum aktif/terverifikasi.
- Portal read-only, menggunakan kontrak yang sama tanpa duplikasi schema; tidak ada Try it out, token atau API live.

## Spesifikasi lengkap v0.1.1-draft

- [API Reference per endpoint](docs/api-reference.md): 43 acceptance scenarios, 26 error cases, field dictionary, rules, mapping and traceability.
- [Konvensi kontrak bersama](docs/contract-conventions.md).
- Scope repo: kontrak/spesifikasi dan dokumentasi saja. Mock API/server tidak direncanakan. Tidak ada implementasi backend.

## Mastering extension v0.2.1-draft

- [Mastering API Reference](docs/mastering/README.md): 14 kelompok, 69 operasi sumber (62 tambahan + 7 reuse).
- [OpenAPI extension](openapi/mastering-extension.json) dan [registry](openapi/mastering-catalog.json). 60 DTO dan 14 command body kandidat; 2 legacy routes blocked; tidak mengubah Sprint 01.
- Validasi: `node scripts/check-mastering.mjs`. Tidak ada mock atau backend.

- [DTO, enum dan contoh JSON](docs/mastering/dto-reference.md) · [Mastering Postman Collection](postman/mastering-extension.postman_collection.json).
- Validasi contoh: `node scripts/check-mastering-examples.mjs`.

## Patient & MPI extension v0.3.0-draft

- [Patient API Reference](docs/patient/README.md), [OpenAPI](openapi/patient-extension.json), [catalog](openapi/patient-catalog.json), [Postman](postman/patient-extension.postman_collection.json).
- 23 new candidate operations, 2 reuse (P01/P02), 251 saved response examples, 115 acceptance items. No backend/mock. DTO and privacy decisions require freeze.
