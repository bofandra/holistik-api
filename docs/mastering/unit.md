# Lokasi dan poli — TR-00-02

[Mastering API Reference](README.md) · DRAFT · Base /api/v1 · Tanpa mock/backend.

**Traceability:** FR-003/069; US-CORE-05 · FHIR Location.identifier/name/status/partOf/managingOrganization · BPJS Kode poli kandidat · Akreditasi TKK1#02/PKP3 · EA MDM.

**Data model kandidat:** master.location, service_unit. **Event terkait:** LocationChanged, ServiceUnitChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

## GET `/locations`

Operation ID: `holistikListLocations` · Dokumen 03 · **Kandidat tambahan**

**Permission:** master.read.

**Aturan dan alur:** Hierarki lokasi berbeda dari hierarki poli; filter scoped.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `parentId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |
| `search` | string | Opsional/kondisional | Field kandidat search; lihat aturan operasi. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Hierarki lokasi berbeda dari hierarki poli; filter scoped.

---

## POST `/locations`

Operation ID: `holistikCreateLocation` · Dokumen 03 · **Kandidat tambahan**

**Permission:** master.manage.

**Aturan dan alur:** Code unik/org; no cycle, parent scoped; draft.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `code` | string | Ya | Kode stabil; string menjaga leading zero. |
| `name` | string | Ya | Field kandidat name; lihat aturan operasi. |
| `physicalType` | string | Ya | Field kandidat physicalType; lihat aturan operasi. |
| `parentLocationId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `addressLine` | string | Opsional/kondisional | Field kandidat addressLine; lihat aturan operasi. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Code unik/org; no cycle, parent scoped; draft.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

## PATCH `/locations/{id}`

Operation ID: `holistikPatchLocation` · Dokumen 03 · **Kandidat tambahan**

**Permission:** master.manage.

**Aturan dan alur:** Allowlist kandidat; code immutable; validasi transisi/no cycle; null semantics belum freeze.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `name` | string | Opsional/kondisional | Field kandidat name; lihat aturan operasi. |
| `physicalType` | string | Opsional/kondisional | Field kandidat physicalType; lihat aturan operasi. |
| `parentLocationId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `addressLine` | string | Opsional/kondisional | Field kandidat addressLine; lihat aturan operasi. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |

Path/header: `id`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Allowlist kandidat; code immutable; validasi transisi/no cycle; null semantics belum freeze.
- AC-4: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

## GET `/service-units`

Operation ID: `holistikListUnits` · Dokumen 03 · **REUSE Sprint 01** ([kontrak](../endpoints/holistikListUnits.md))

**Permission:** master.read.

**Aturan dan alur:** Reuse; admin lifecycle filter belum freeze.

**Query**

Tidak ada field tambahan pada sumber.

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** Reuse response Sprint 01, perluasan admin masih gap.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Reuse; admin lifecycle filter belum freeze.

---

## POST `/service-units`

Operation ID: `holistikCreateUnit` · Dokumen 03 · **Kandidat tambahan**

**Permission:** master.manage.

**Aturan dan alur:** Draft; code unik/org; parent/location scoped; no cycle.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `code` | string | Ya | Kode stabil; string menjaga leading zero. |
| `name` | string | Ya | Field kandidat name; lihat aturan operasi. |
| `serviceType` | string | Ya | Field kandidat serviceType; lihat aturan operasi. |
| `locationId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `parentUnitId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Draft; code unik/org; parent/location scoped; no cycle.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

## PATCH `/service-units/{id}`

Operation ID: `holistikPatchUnit` · Dokumen 03 · **Kandidat tambahan**

**Permission:** master.manage.

**Aturan dan alur:** Allowlist kandidat; active butuh izin/lokasi; inactive tidak menghapus histori.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `name` | string | Opsional/kondisional | Field kandidat name; lihat aturan operasi. |
| `serviceType` | string | Opsional/kondisional | Field kandidat serviceType; lihat aturan operasi. |
| `locationId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `parentUnitId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |

Path/header: `id`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Allowlist kandidat; active butuh izin/lokasi; inactive tidak menghapus histori.
- AC-4: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.


