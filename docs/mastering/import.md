# Impor — TR-01M-07

[Mastering API Reference](README.md) · DRAFT · Base /api/v1 · Tanpa mock/backend.

**Traceability:** FR-031/032/042/078/079/082 · FHIR Validator/provenance · BPJS Mapping per environment · Akreditasi PKP12/PMKP1 · EA ETL/outbox.

**Data model kandidat:** master.import_batch, import_row. **Event terkait:** MasterImportPublished. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

## POST `/master-imports`

Operation ID: `holistikCreateMasterImport` · Dokumen 06 · **Kandidat tambahan**

**Permission:** master.import / global steward.

**Aturan dan alur:** Hash server; file authorized; provenance bukan URL fetch arbitrer; global steward bukan tenant palsu.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `sourceFileId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `scopeKind` | string | Ya | Field kandidat scopeKind; lihat aturan operasi. |
| `importKind` | string | Ya | Field kandidat importKind; lihat aturan operasi. |
| `sourceUri` | string | Ya | Provenance, bukan instruksi fetch. |
| `releaseVersion` | string | Opsional/kondisional | Field kandidat releaseVersion; lihat aturan operasi. |

Path/header: `Idempotency-Key`

**Respons:** 202 accepted, belum selesai. Identitas job dan status belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 202; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Hash server; file authorized; provenance bukan URL fetch arbitrer; global steward bukan tenant palsu.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

## GET `/master-imports/{id}`

Operation ID: `holistikGetMasterImport` · Dokumen 06 · **Kandidat tambahan**

**Permission:** authorized owner.

**Aturan dan alur:** Status, count, ringkasan error; queued bukan publish.

**Query**

Tidak ada field tambahan pada sumber.

Path/header: `id`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Status, count, ringkasan error; queued bukan publish.

---

## GET `/master-imports/{id}/rows`

Operation ID: `holistikListImportRows` · Dokumen 06 · **Kandidat tambahan**

**Permission:** authorized owner.

**Aturan dan alur:** Filter rejected; raw payload dibatasi, retensi dan masking perlu freeze.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |

Path/header: `id`; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Filter rejected; raw payload dibatasi, retensi dan masking perlu freeze.

---

## POST `/master-imports/{id}/validate`

Operation ID: `holistikValidateImport` · Dokumen 06 · **Kandidat tambahan**

**Permission:** import.review.

**Aturan dan alur:** Dry-run tanpa mutasi katalog; 202 accepted.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 202 accepted, belum selesai. Identitas job dan status belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 202; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Dry-run tanpa mutasi katalog; 202 accepted.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

## POST `/master-imports/{id}/publish`

Operation ID: `holistikPublishImport` · Dokumen 06 · **Kandidat tambahan**

**Permission:** import.approve.

**Aturan dan alur:** Validated dan approved, maker-checker, durable audit; job terpisah; 202 accepted.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 202 accepted, belum selesai. Identitas job dan status belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 202; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Validated dan approved, maker-checker, durable audit; job terpisah; 202 accepted.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.


