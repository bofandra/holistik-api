# Monitoring integrasi — TR-00-06

[Mastering API Reference](README.md) · DRAFT · Base /api/v1 · Tanpa mock/backend.

**Traceability:** FR-031/032/042/067/072/078/079 · FHIR Outbound/ACK · BPJS Bersyarat · Akreditasi PKP12/PMKP1 · EA Integration/DWH.

**Data model kandidat:** delivery_item otoritatif; Doc36/38/39 belum direkonsiliasi. **Event terkait:** Retry delivery, bukan event domain baru. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

## GET `/integration/deliveries`

Operation ID: `holistikListDelivery` · Dokumen 03 · **Kandidat tambahan**

**Permission:** integration.read.

**Aturan dan alur:** Tanpa raw PHI; filter tanggal kandidat; legacy identity belum freeze; delivery_item otoritas tunggal Doc38/39.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `consumer` | string | Opsional/kondisional | Field kandidat consumer; lihat aturan operasi. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |
| `aggregateId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `from` | string (date) | Opsional/kondisional | Field kandidat from; lihat aturan operasi. |
| `to` | string (date) | Opsional/kondisional | Field kandidat to; lihat aturan operasi. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Tanpa raw PHI; filter tanggal kandidat; legacy identity belum freeze; delivery_item otoritas tunggal Doc38/39.

---

## POST `/integration/deliveries/{eventId}/retry`

Operation ID: `holistikRetryDelivery` · Dokumen 03 · **Kandidat tambahan**

**Permission:** integration.retry.

**Aturan dan alur:** 202 accepted bukan ACK; failed/dead_letter setelah review, tidak saat active lease; ambiguous outcome rekonsiliasi; eventId/consumer legacy harus direkonsiliasi Doc36/38/39.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `consumer` | string | Ya | Field kandidat consumer; lihat aturan operasi. |
| `reason` | string | Ya | Alasan tindakan, tanpa PHI. |

Path/header: `eventId`, `Idempotency-Key`

**Respons:** 202 accepted, belum selesai. Identitas job dan status belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 202; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: 202 accepted bukan ACK; failed/dead_letter setelah review, tidak saat active lease; ambiguous outcome rekonsiliasi; eventId/consumer legacy harus direkonsiliasi Doc36/38/39.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.


