# Tarif — TR-01M-05

[Mastering API Reference](README.md) · DRAFT · Base /api/v1 · Tanpa mock/backend.

**Traceability:** FR-025/026/065/077 · FHIR Tidak default · BPJS Tarif lokal bukan kapitasi · Akreditasi TKK1/PKP1 · EA Billing/MDM.

**Data model kandidat:** billing.tariff_version. **Event terkait:** TariffPublished. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

## GET `/tariff-versions`

Operation ID: `holistikListTariffs` · Dokumen 06 · **Kandidat tambahan**

**Permission:** billing.read.

**Aturan dan alur:** Filter versi efektif; histori tetap.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `serviceId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `payerId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `asOf` | string (date-time) | Opsional/kondisional | Field kandidat asOf; lihat aturan operasi. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Filter versi efektif; histori tetap.

---

## POST `/tariff-versions`

Operation ID: `holistikCreateTariff` · Dokumen 06 · **Kandidat tambahan**

**Permission:** billing.manage.

**Aturan dan alur:** Decimal string ≥0, IDR baseline; KPTL bukan harga; FK scoped.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `serviceId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `payerId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `amount` | string | Ya | Decimal string nonnegatif; bukan float. |
| `currency` | string [IDR] | Ya | Field kandidat currency; lihat aturan operasi. |
| `financingConceptId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `effectiveFrom` | string (date-time) | Ya | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional/kondisional | Akhir eksklusif; sesudah awal. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Decimal string ≥0, IDR baseline; KPTL bukan harga; FK scoped.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

## POST `/tariff-versions/{id}/publish`

Operation ID: `holistikPublishTariff` · Dokumen 06 · **Kandidat tambahan**

**Permission:** billing.approve.

**Aturan dan alur:** No overlap org/service/payer/currency; tutup versi sebelumnya eksplisit; 409 TARIFF_OVERLAP.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: No overlap org/service/payer/currency; tutup versi sebelumnya eksplisit; 409 TARIFF_OVERLAP.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

## GET `/tariffs/resolve`

Operation ID: `holistikResolveTariff` · Dokumen 06 · **Kandidat tambahan**

**Permission:** billing.read.

**Aturan dan alur:** Read-only candidate snapshot; 422 no applicable tariff, 409 ambiguous; tidak membuat charge.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `serviceId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `payerId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `asOf` | string (date-time) | Ya | Field kandidat asOf; lihat aturan operasi. |
| `currency` | string [IDR] | Ya | Field kandidat currency; lihat aturan operasi. |

Path/header: Bearer token

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Read-only candidate snapshot; 422 no applicable tariff, 409 ambiguous; tidak membuat charge.
