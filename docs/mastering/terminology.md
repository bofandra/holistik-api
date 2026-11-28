# Terminologi — TR-01M-02

[Mastering API Reference](README.md) · DRAFT · Base /api/v1 · Tanpa mock/backend.

**Traceability:** FR-003/032; US-CORE-07 · FHIR Condition.code, Procedure.code, Observation.code · BPJS Mapping terpisah · Akreditasi PKP4/PKP12 · EA Terminology/integration.

**Data model kandidat:** master.terminology_release, terminology_concept, terminology_map. **Event terkait:** TerminologyReleasePublished, TerminologyMapChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

## GET `/terminology/releases`

Operation ID: `holistikListTerminologyReleases` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.read.

**Aturan dan alur:** Global read-only bagi tenant; rilis dan provenance dipertahankan.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `systemUri` | string | Opsional/kondisional | Field kandidat systemUri; lihat aturan operasi. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Global read-only bagi tenant; rilis dan provenance dipertahankan.

---

## GET `/terminology/concepts`

Operation ID: `holistikSearchConcepts` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.read.

**Aturan dan alur:** Published default; code string leading zero; retired bukan pilihan baru.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `systemUri` | string | Opsional/kondisional | Field kandidat systemUri; lihat aturan operasi. |
| `releaseId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `query` | string | Opsional/kondisional | Field kandidat query; lihat aturan operasi. |
| `code` | string | Opsional/kondisional | Kode stabil; string menjaga leading zero. |
| `active` | boolean | Opsional/kondisional | Field kandidat active; lihat aturan operasi. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Published default; code string leading zero; retired bukan pilihan baru.

---

## POST `/terminology/validate`

Operation ID: `holistikValidateConcept` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.read.

**Aturan dan alur:** Read-only POST; validasi binding/status rilis, bukan publish.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `conceptId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `useCase` | string | Ya | Field kandidat useCase; lihat aturan operasi. |
| `targetPath` | string | Ya | Field kandidat targetPath; lihat aturan operasi. |

Path/header: Bearer token

**Respons:** 200 {valid,reasons,releaseVersion}; tipe reasons kandidat.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Read-only POST; validasi binding/status rilis, bukan publish.

---

## GET `/terminology/mappings`

Operation ID: `holistikListMappings` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.read.

**Aturan dan alur:** Tenant scoped; histori periode tetap.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `sourceKind` | string | Opsional/kondisional | Field kandidat sourceKind; lihat aturan operasi. |
| `localCode` | string | Opsional/kondisional | Field kandidat localCode; lihat aturan operasi. |
| `targetSystem` | string | Opsional/kondisional | Field kandidat targetSystem; lihat aturan operasi. |
| `useCase` | string | Opsional/kondisional | Field kandidat useCase; lihat aturan operasi. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Tenant scoped; histori periode tetap.

---

## POST `/terminology/mappings`

Operation ID: `holistikCreateMapping` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.manage.

**Aturan dan alur:** Draft; target global sah; unmatched tanpa target melalui exception, bukan concept palsu.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `sourceKind` | string | Ya | Field kandidat sourceKind; lihat aturan operasi. |
| `localCode` | string | Ya | Field kandidat localCode; lihat aturan operasi. |
| `targetConceptId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `targetSystem` | string | Ya | Field kandidat targetSystem; lihat aturan operasi. |
| `useCase` | string | Ya | Field kandidat useCase; lihat aturan operasi. |
| `targetPath` | string | Ya | Field kandidat targetPath; lihat aturan operasi. |
| `equivalence` | string [equivalent, broader, narrower, unmatched] | Ya | Field kandidat equivalence; lihat aturan operasi. |
| `effectiveFrom` | string (date-time) | Ya | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional/kondisional | Akhir eksklusif; sesudah awal. |
| `rationale` | string | Ya | Field kandidat rationale; lihat aturan operasi. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Draft; target global sah; unmatched tanpa target melalui exception, bukan concept palsu.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

## POST `/terminology/mappings/{id}/validate`

Operation ID: `holistikValidateMapping` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.review.

**Aturan dan alur:** Review semantik dan target binding; payload reason kandidat.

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
- AC-3: Review semantik dan target binding; payload reason kandidat.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

## POST `/terminology/mappings/{id}/activate`

Operation ID: `holistikActivateMapping` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.approve.

**Aturan dan alur:** Tidak overlap per mapping key; non-equivalent tidak otomatis outbound.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Tidak overlap per mapping key; non-equivalent tidak otomatis outbound.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

## POST `/terminology/mappings/{id}/retire`

Operation ID: `holistikRetireMapping` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.approve.

**Aturan dan alur:** Histori tetap resolve; blokir penggunaan baru.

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
- AC-3: Histori tetap resolve; blokir penggunaan baru.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.


