# Formularium — TR-01M-04

[Mastering API Reference](README.md) · DRAFT · Base /api/v1 · Tanpa mock/backend.

**Traceability:** FR-020/038/074 · FHIR Tidak default · BPJS Formularium JKN terpisah · Akreditasi PKP15#02/#09 kondisional · EA Pharmacy/CDS.

**Data model kandidat:** pharmacy.formulary_version, formulary_item. **Event terkait:** FormularyPublished. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

## GET `/formularies`

Operation ID: `holistikListFormularies` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.read.

**Aturan dan alur:** Versi efektif dan histori.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `date` | string (date) | Opsional/kondisional | Field kandidat date; lihat aturan operasi. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Versi efektif dan histori.

---

## POST `/formularies`

Operation ID: `holistikCreateFormulary` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.manage.

**Aturan dan alur:** Versi unik per kode; item drug unik/scoped; draft.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `formularyCode` | string | Ya | Field kandidat formularyCode; lihat aturan operasi. |
| `revisionNo` | integer | Ya | Field kandidat revisionNo; lihat aturan operasi. |
| `effectiveFrom` | string (date-time) | Ya | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional/kondisional | Akhir eksklusif; sesudah awal. |
| `evidenceFileId` | string (uuid) | Opsional/kondisional | Referensi metadata berkas privat. |
| `items` | array of object | Ya | Produk unik dalam versi formularium. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Versi unik per kode; item drug unik/scoped; draft.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

## POST `/formularies/{id}/approve`

Operation ID: `holistikApproveFormulary` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.approve.

**Aturan dan alur:** Cek item aktif dan bukti; versi approved tidak diubah.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Cek item aktif dan bukti; versi approved tidak diubah.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

## POST `/formularies/{id}/publish`

Operation ID: `holistikPublishFormulary` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.approve.

**Aturan dan alur:** Approved prerequisite; non-overlap per code; supersede interval eksplisit.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Approved prerequisite; non-overlap per code; supersede interval eksplisit.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.


