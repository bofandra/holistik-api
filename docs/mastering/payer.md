# Penjamin — TR-01M-06

[Mastering API Reference](README.md) · DRAFT · Base /api/v1 · Tanpa mock/backend.

**Traceability:** FR-027/064/067/079 · FHIR Coverage kondisional · BPJS FKTP kondisional · Akreditasi PKP1/PKP3/TKK4 · EA Billing/adapter.

**Data model kandidat:** billing.payer, payer_contract. **Event terkait:** PayerChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

## GET `/payers`

Operation ID: `holistikListPayers` · Dokumen 06 · **REUSE Sprint 01** ([kontrak](../endpoints/holistikListPayers.md))

**Permission:** billing.read.

**Aturan dan alur:** Reuse; self-pay sprint, admin DTO belum freeze; bukan eligibility.

**Query**

Tidak ada field tambahan pada sumber.

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** Reuse response Sprint 01, perluasan admin masih gap.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Reuse; self-pay sprint, admin DTO belum freeze; bukan eligibility.

---

## POST `/payers`

Operation ID: `holistikCreatePayer` · Dokumen 06 · **Kandidat tambahan**

**Permission:** billing.manage.

**Aturan dan alur:** Code unik/org; status draft; bukan eligibility pasien.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `code` | string | Ya | Kode stabil; string menjaga leading zero. |
| `name` | string | Ya | Field kandidat name; lihat aturan operasi. |
| `payerType` | string [self_pay, BPJS, insurance, other] | Ya | Field kandidat payerType; lihat aturan operasi. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Code unik/org; status draft; bukan eligibility pasien.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

## POST `/payers/{id}/activate`

Operation ID: `holistikActivatePayer` · Dokumen 06 · **Kandidat tambahan**

**Permission:** billing.approve.

**Aturan dan alur:** Kontrak efektif jika applicable; tidak memanggil eligibility.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Kontrak efektif jika applicable; tidak memanggil eligibility.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

## POST `/payer-contracts`

Operation ID: `holistikCreatePayerContract` · Dokumen 06 · **Kandidat tambahan**

**Permission:** billing.manage.

**Aturan dan alur:** FK payer, interval, bukti privat; draft.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `payerId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `contractNo` | string | Ya | Field kandidat contractNo; lihat aturan operasi. |
| `paymentModel` | string [self_pay, capitation, non_capitation, contractual] | Ya | Field kandidat paymentModel; lihat aturan operasi. |
| `effectiveFrom` | string (date-time) | Ya | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional/kondisional | Akhir eksklusif; sesudah awal. |
| `evidenceFileId` | string (uuid) | Opsional/kondisional | Referensi metadata berkas privat. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: FK payer, interval, bukti privat; draft.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

## POST `/payer-contracts/{id}/publish`

Operation ID: `holistikPublishPayerContract` · Dokumen 06 · **Kandidat tambahan**

**Permission:** billing.approve.

**Aturan dan alur:** Approval/interval checks; tidak mengubah histori claim.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Approval/interval checks; tidak mengubah histori claim.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.


