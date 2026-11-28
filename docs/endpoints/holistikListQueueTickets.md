# Baca antrean poli

**GET /api/v1/queue-tickets** · `holistikListQueueTickets` · DRAFT · Dokumen 12 · FE-08 / BE-07

**Tujuan:** Menampilkan nomor antrean aktual dari database per poli dan tanggal lokal.

**Alur:** Pilih poli/tanggal → GET queue-tickets → tampil daftar → refresh berkala/manual sesuai kebijakan.

**Izin:** queue.read; scope unit dan organisasi.

**Business rules (draft):**
- unitId dan serviceDate wajib; tanggal mengikuti timezone organisasi.
- Queue status independen dari clinicalStatus; tidak ada call/start/complete dalam sprint.
- Queue list internal bukan public display; hanya field minimum tanpa nama/NIK.
- Cursor opaque dan urutan stabil; sort queueNumber dengan tie-breaker ID adalah usulan untuk K07/K09.

**Data model:**
- visit.queue_ticket.id/encounter_id/queue_number/status/issued_at
- Filter unit_id, service_date, organization_id

**Error spesifik (kode kandidat):**
- 422 `VALIDATION_ERROR`: unitId/serviceDate tidak valid atau hilang. FE: Tandai filter wajib.
- 403 `FORBIDDEN`: Akses queue.read ditolak. FE: Tutup daftar antrean.

**Acceptance (belum dieksekusi):**
- AC-01: Poli/tanggal A hanya memuat antrean yang sesuai.
- AC-02: Dua poli dengan nomor sama tidak tertukar.
- AC-03: Tanggal batas tengah malam dihitung dalam timezone klinik.
- AC-04: Refresh GET tidak membuat nomor baru; daftar kosong 200 [].

**Traceability:** 12/TR-04-04, B08 kandidat; EA queue/visit; FHIR/BPJS tidak default, integrasi antrean kondisional di luar sprint; FR/EP belum direkonsiliasi.

**Open decisions:** K07/K09: daftar status, sorting/cursor, refresh cadence dan aturan conceal untuk unit.

## Header dan parameter

Authorization: Bearer token; Content-Type application/json pada request JSON. Scope organisasi dari sesi server. Lihat [aturan bersama](../contract-conventions.md).

| Nama | Lokasi | Wajib | Tipe | Penjelasan |
|---|---|---|---|---|
| `unitId` | query | Ya | string (uuid) | UUID poli; wajib pada antrean, filter kandidat pada lookup. |
| `serviceDate` | query | Ya | string (date) | Tanggal kalender lokal klinik YYYY-MM-DD, bukan UTC timestamp. |
| `status` | query | Tidak | string | Filter status; nilai yang diizinkan sesuai keputusan K09; default untuk lookup registrasi aktif. |
| `cursor` | query | Tidak | string | Cursor opaque dari meta.nextCursor; reset jika filter atau context berubah. |
| `limit` | query | Tidak | integer min 1 max 100 | Jumlah maksimum record per halaman, 1–100; default perlu disepakati. |

## Request body

Tidak ada request body.

## Response 200

| Field | Tipe | Kehadiran | Penjelasan |
|---|---|---|---|
| `data` | array<QueueTicket> | Wajib | Lihat aturan endpoint. |
| `data[].id` | string (uuid) | Wajib | UUID internal yang diberikan server; bukan NIK/IHS. |
| `data[].encounterId` | string (uuid) | Wajib | UUID episode klinis, terpisah dari registrasi. |
| `data[].queueNumber` | integer | Wajib | Nomor antrean pada DTO list; sama dengan queue.number hasil P03. |
| `data[].status` | string | Wajib | Status entitas; daftar enum final menunggu freeze. |
| `data[].issuedAt` | string (date-time) | Wajib | Waktu penerbitan UTC ISO 8601. |
| `meta` | Meta | Wajib | Lihat aturan endpoint. |
| `meta.traceId` | string | Wajib | ID korelasi yang dibuat/diterima server; gunakan saat dukungan tanpa PHI. |
| `meta.nextCursor` | string / null | Opsional/kondisional | Cursor opaque halaman berikutnya; null berarti habis; tidak dipakai lintas filter/scope. |

Kehadiran field nested dinilai relatif terhadap parent; kondisi bisnis tetap harus divalidasi server.

```json
{
  "data": [
    {
      "id": "40000000-0000-4000-8000-000000000009",
      "encounterId": "40000000-0000-4000-8000-000000000007",
      "queueNumber": 1,
      "status": "waiting",
      "issuedAt": "2026-12-01T02:00:00Z"
    }
  ],
  "meta": {
    "traceId": "demo-trace",
    "nextCursor": null
  }
}
```

## Error response

| HTTP | Code kandidat | Penyebab | Tindakan FE |
|---|---|---|---|
| 422 | VALIDATION_ERROR | unitId/serviceDate tidak valid atau hilang | Tandai filter wajib. |
| 403 | FORBIDDEN | Akses queue.read ditolak | Tutup daftar antrean. |

Status generik lainnya: 401, 404, 429, 503. Lihat [aturan bersama](../contract-conventions.md). Contoh error spesifik:

```json
{
  "code": "FORBIDDEN",
  "message": "Akses queue.read ditolak",
  "field_errors": [],
  "trace_id": "demo-forbidden"
}
```

## Batasan

Tidak ada API live atau hasil test backend. Kode error spesifik baru adalah kandidat, tidak mengganti baseline sebelum persetujuan. Contoh seluruhnya sintetis. Lihat [keputusan sprint](../sprint-01.md).
