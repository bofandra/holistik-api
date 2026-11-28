# HOLISTIK API

**Status: DRAFT — 29 November 2026.** Kontrak, bukan backend. Clinic Ready tanpa lab. Hanya data sintetis; dilarang memasukkan credential, data pasien, URL internal. Tidak ada API produksi atau mock server aktif.

## Mulai

1. Baca [kontrak Sprint 01](openapi/sprint-01.json) (OpenAPI 3.0.3).
2. Import [Postman collection](postman/sprint-01.postman_collection.json) dan [environment](postman/local.postman_environment.json). Request memakai placeholder localhost; isi token lokal sendiri. Saved examples dapat diperiksa tanpa server.
3. Baca [keputusan terbuka dan traceability](docs/sprint-01.md) sebelum coding.
4. Jalankan `node scripts/check-contract.mjs` (Node 20+). Validasi struktur dasar dan parity; bukan integration test.

## Scope baseline Sprint 01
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

## Indeks lengkap kontrak

| Domain | Penjelasan | Kontrak dan contoh | Cakupan registry |
|---|---|---|---|
| Fondasi & pendaftaran | [Panduan](docs/api-reference.md) | [OpenAPI](openapi/sprint-01.json) · [Postman](postman/sprint-01.postman_collection.json) | 12 baseline |
| Mastering | [Panduan](docs/mastering/README.md) | [OpenAPI](openapi/mastering-extension.json) · [Postman](postman/mastering-extension.postman_collection.json) | 69 registry (62 tambahan, 7 reuse) |
| Patient & MPI | [Panduan](docs/patient/README.md) | [OpenAPI](openapi/patient-extension.json) · [Postman](postman/patient-extension.postman_collection.json) | 25 registry (23 tambahan, 2 reuse) |
| Kunjungan & operasional poli | [Panduan](docs/visit/README.md) | [OpenAPI](openapi/visit-extension.json) · [Postman](postman/visit-extension.postman_collection.json) | 28 operasi |
| Asesmen | [Panduan](docs/assessment/README.md) | [OpenAPI](openapi/assessment-extension.json) · [Postman](postman/assessment-extension.postman_collection.json) | 33 operasi |
| Dokumentasi klinis | [Panduan](docs/clinical/README.md) | [OpenAPI](openapi/clinical-extension.json) · [Postman](postman/clinical-extension.postman_collection.json) | 43 operasi |
| Rujukan & hasil eksternal | [Panduan](docs/referral/README.md) | [OpenAPI](openapi/referral-extension.json) · [Postman](postman/referral-extension.postman_collection.json) | 42 operasi |
| Resep & Farmasi | [Panduan](docs/pharmacy/README.md) | [OpenAPI](openapi/pharmacy-extension.json) · [Postman](postman/pharmacy-extension.postman_collection.json) | 14 operasi D08–D11; D12–D18 menyusul |

Registry tidak boleh dijumlahkan menjadi jumlah endpoint unik karena reuse dan variasi status. Extension belum freeze; lihat deferred masing-masing registry. Baseline tetap menjadi rujukan operasi reuse. Portal menyediakan pilihan delapan domain pada preview PR; publikasi Pages belum terverifikasi.

### Alur penggunaan lintas domain

1. Konteks organisasi dan izin → mastering.
2. Patient & MPI → pendaftaran, antrean, Encounter.
3. Asesmen → catatan klinis → tindakan atau rujukan → penyelesaian Encounter sesuai lifecycle.
4. Persiapan/dispensing, retur/MESO, persediaan, billing, mutu, audit, dan integrasi enterprise: pendalaman kontrak berikutnya; urutan final mengikuti sprint planning dan dokumen kanonik.

### Review gate

- Method/path dan operationId harus konsisten di OpenAPI, Postman dan registry; reuse tidak diduplikasi.
- Scope server-derived, privilege, masking, no-store, idempotency, version guard, transaksi, audit/outbox sesuai domain.
- Draft berbeda dengan signed; revisi klinis melalui addendum; ACK delivery bukan acceptance klinis.
- Verifikasi FR, EP akreditasi, FHIR SATUSEHAT, BPJS, canonical data model dan EA terhadap sumber. Mapping kandidat bukan persetujuan resmi.
- Saved examples, lint/schema validation dan acceptance/UAT adalah bukti yang berbeda. Tidak ada mock atau backend.
