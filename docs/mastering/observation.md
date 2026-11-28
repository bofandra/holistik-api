# Definisi observasi — TR-01M-02

[Mastering API Reference](README.md) · DRAFT · Base /api/v1 · Tanpa mock/backend.

**Traceability:** FR-003/032; US-CORE-07 · FHIR Observation.code/valueQuantity · BPJS Mapping terpisah · Akreditasi PKP4/PKP12 · EA Terminology.

**Data model kandidat:** master.observation_type, terminology_concept. **Event terkait:** ObservationTypeChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

## GET `/observation-types`

Operation ID: `holistikListObservationTypes` · Dokumen 06 · **Kandidat tambahan**

**Permission:** master.read.

**Aturan dan alur:** Definisi bukan hasil pasien; filter kategori.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |
| `category` | string | Opsional/kondisional | Field kandidat category; lihat aturan operasi. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Definisi bukan hasil pasien; filter kategori.

---

## POST `/observation-types`

Operation ID: `holistikCreateObservationType` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.manage.

**Aturan dan alur:** quantity butuh UCUM; konsep approved; BP sistolik/diastolik terpisah.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `code` | string | Ya | Kode stabil; string menjaga leading zero. |
| `name` | string | Ya | Field kandidat name; lihat aturan operasi. |
| `valueType` | string [quantity, coded, text, boolean] | Ya | Field kandidat valueType; lihat aturan operasi. |
| `conceptId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `unitConceptId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `categoryCode` | string | Opsional/kondisional | Field kandidat categoryCode; lihat aturan operasi. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: quantity butuh UCUM; konsep approved; BP sistolik/diastolik terpisah.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

## POST `/observation-types/{id}/activate`

Operation ID: `holistikActivateObservationType` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.approve.

**Aturan dan alur:** Validasi unit, type, profil dan binding.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Validasi unit, type, profil dan binding.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.


