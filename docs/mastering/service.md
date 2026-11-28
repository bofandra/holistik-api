# Katalog layanan — TR-01M-01

[Mastering API Reference](README.md) · DRAFT · Base /api/v1 · Tanpa mock/backend.

**Traceability:** FR-003/016/025/074; US-CORE-06 · FHIR Procedure.code / ServiceRequest.code kondisional · BPJS Kode layanan kondisional · Akreditasi TKK1/PKP5 · EA MDM/clinical.

**Data model kandidat:** master.service_catalog. **Event terkait:** ServiceCatalogChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

## GET `/service-catalog`

Operation ID: `holistikListServiceCatalog` · Dokumen 06 · **REUSE Sprint 01** ([kontrak](../endpoints/holistikListServiceCatalog.md))

**Permission:** master.read.

**Aturan dan alur:** Reuse; filter tambahan admin kandidat.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `unitId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `serviceType` | string | Opsional/kondisional | Field kandidat serviceType; lihat aturan operasi. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |
| `search` | string | Opsional/kondisional | Field kandidat search; lihat aturan operasi. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** Reuse response Sprint 01, perluasan admin masih gap.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Reuse; filter tambahan admin kandidat.

---

## POST `/service-catalog`

Operation ID: `holistikCreateService` · Dokumen 06 · **Kandidat tambahan**

**Permission:** master.manage.

**Aturan dan alur:** Draft; unit/izin scoped; billable bukan trigger charge.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `code` | string | Ya | Kode stabil; string menjaga leading zero. |
| `name` | string | Ya | Field kandidat name; lihat aturan operasi. |
| `serviceType` | string | Ya | Field kandidat serviceType; lihat aturan operasi. |
| `unitId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `licenseId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `requiresConsent` | boolean | Ya | Field kandidat requiresConsent; lihat aturan operasi. |
| `requiresPrivilege` | boolean | Ya | Field kandidat requiresPrivilege; lihat aturan operasi. |
| `billable` | boolean | Ya | Field kandidat billable; lihat aturan operasi. |
| `clinicalConceptId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Draft; unit/izin scoped; billable bukan trigger charge.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

## PATCH `/service-catalog/{id}`

Operation ID: `holistikPatchService` · Dokumen 06 · **Kandidat tambahan**

**Permission:** master.manage.

**Aturan dan alur:** Allowlist kandidat; immutable code; active change melalui revisi/audit.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `name` | string | Opsional/kondisional | Field kandidat name; lihat aturan operasi. |
| `serviceType` | string | Opsional/kondisional | Field kandidat serviceType; lihat aturan operasi. |
| `unitId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `licenseId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `requiresConsent` | boolean | Opsional/kondisional | Field kandidat requiresConsent; lihat aturan operasi. |
| `requiresPrivilege` | boolean | Opsional/kondisional | Field kandidat requiresPrivilege; lihat aturan operasi. |
| `billable` | boolean | Opsional/kondisional | Field kandidat billable; lihat aturan operasi. |
| `clinicalConceptId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |

Path/header: `id`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Allowlist kandidat; immutable code; active change melalui revisi/audit.
- AC-4: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

## POST `/service-catalog/{id}/activate`

Operation ID: `holistikActivateService` · Dokumen 06 · **Kandidat tambahan**

**Permission:** master.approve.

**Aturan dan alur:** Cek izin, unit aktif, privilege policy dan tarif jika billable.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Cek izin, unit aktif, privilege policy dan tarif jika billable.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

## POST `/service-catalog/{id}/deactivate`

Operation ID: `holistikDeactivateService` · Dokumen 06 · **Kandidat tambahan**

**Permission:** master.approve.

**Aturan dan alur:** Cek konsumen aktif; retain history, blokir pemilihan baru.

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
- AC-3: Cek konsumen aktif; retain history, blokir pemilihan baru.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.


