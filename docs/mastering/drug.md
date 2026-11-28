# Produk obat — TR-01M-03

[Mastering API Reference](README.md) · DRAFT · Base /api/v1 · Tanpa mock/backend.

**Traceability:** FR-003/037/020/032 · FHIR Medication.code.coding, MedicationRequest.medicationReference · BPJS Referensi kondisional · Akreditasi PKP15#01/FARM kondisional · EA MDM/pharmacy.

**Data model kandidat:** pharmacy.drug_product, drug_ingredient, drug_unit_conversion. **Event terkait:** DrugCatalogChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

## GET `/drug-products`

Operation ID: `holistikListDrugProducts` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.read.

**Aturan dan alur:** SKU lokal berbeda dari KFA; local active ≠ FHIR ready.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `search` | string | Opsional/kondisional | Field kandidat search; lihat aturan operasi. |
| `sku` | string | Opsional/kondisional | Field kandidat sku; lihat aturan operasi. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |
| `mappingStatus` | string | Opsional/kondisional | Field kandidat mappingStatus; lihat aturan operasi. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: SKU lokal berbeda dari KFA; local active ≠ FHIR ready.

---

## POST `/drug-products`

Operation ID: `holistikCreateDrugProduct` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.manage.

**Aturan dan alur:** Draft; SKU unik, konversi positif, konsep sah; mapping KFA terpisah.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `skuCode` | string | Ya | Field kandidat skuCode; lihat aturan operasi. |
| `name` | string | Ya | Field kandidat name; lihat aturan operasi. |
| `genericName` | string | Opsional/kondisional | Field kandidat genericName; lihat aturan operasi. |
| `doseFormConceptId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `baseUnitConceptId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `strengthDisplay` | string | Opsional/kondisional | Field kandidat strengthDisplay; lihat aturan operasi. |
| `highAlert` | boolean | Ya | Field kandidat highAlert; lihat aturan operasi. |
| `lasa` | boolean | Ya | Field kandidat lasa; lihat aturan operasi. |
| `controlledClass` | string | Opsional/kondisional | Field kandidat controlledClass; lihat aturan operasi. |
| `ingredients` | array of object | Ya | Struktur kandidat dari Dok04, aturan kondisional belum final. |
| `unitConversions` | array of object | Ya | Struktur kandidat dari Dok04; faktor harus positif. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Draft; SKU unik, konversi positif, konsep sah; mapping KFA terpisah.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

## PATCH `/drug-products/{id}`

Operation ID: `holistikPatchDrugProduct` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.manage.

**Aturan dan alur:** Allowlist kandidat; SKU immutable; histori dose/strength dan ledger tidak ditimpa.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `name` | string | Opsional/kondisional | Field kandidat name; lihat aturan operasi. |
| `genericName` | string | Opsional/kondisional | Field kandidat genericName; lihat aturan operasi. |
| `doseFormConceptId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `baseUnitConceptId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `strengthDisplay` | string | Opsional/kondisional | Field kandidat strengthDisplay; lihat aturan operasi. |
| `highAlert` | boolean | Opsional/kondisional | Field kandidat highAlert; lihat aturan operasi. |
| `lasa` | boolean | Opsional/kondisional | Field kandidat lasa; lihat aturan operasi. |
| `controlledClass` | string | Opsional/kondisional | Field kandidat controlledClass; lihat aturan operasi. |
| `ingredients` | array of object | Opsional/kondisional | Struktur kandidat dari Dok04, aturan kondisional belum final. |
| `unitConversions` | array of object | Opsional/kondisional | Struktur kandidat dari Dok04; faktor harus positif. |

Path/header: `id`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Allowlist kandidat; SKU immutable; histori dose/strength dan ledger tidak ditimpa.
- AC-4: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

## POST `/drug-products/{id}/activate`

Operation ID: `holistikActivateDrugProduct` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.approve.

**Aturan dan alur:** Aktif lokal tidak sama dengan FHIR ready; unmapped outbound ditahan; bukan aktivasi dispensing.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Aktif lokal tidak sama dengan FHIR ready; unmapped outbound ditahan; bukan aktivasi dispensing.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

## POST `/drug-products/{id}/deactivate`

Operation ID: `holistikDeactivateDrugProduct` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.approve.

**Aturan dan alur:** Cek resep pending; retain history, no delete.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `reason` | string | Ya | Alasan tindakan, tanpa PHI. |

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Cek resep pending; retain history, no delete.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.


