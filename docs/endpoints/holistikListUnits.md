# Daftar poli aktif

**GET /api/v1/service-units** · `holistikListUnits` · DRAFT · Dokumen 03 · FE-04 / BE-02

**Tujuan:** Isi dropdown poli untuk check-in dan filter antrean.

**Alur:** Konteks aktif → load poli → pilih poli → load layanan dan dokter.

**Izin:** master.read; organisasi dan unit scope server.

**Business rules (draft):**
- Hanya unit aktif yang sesuai izin dan kebutuhan registrasi; status lain tidak boleh dipilih.
- Pagination cursor opaque terikat scope/filter; jangan gabungkan hasil dari org berbeda.
- Jika unit kosong, tampilkan empty state; jangan gunakan hardcoded ID.

**Data model:**
- master.service_unit.id/code/name/status
- service_unit.location_id → lokasi terkait; tidak dipublikasikan di DTO minimum.

**Error spesifik (kode kandidat):**
- 422 `VALIDATION_ERROR`: Filter status/cursor/limit tidak sah. FE: Perbaiki filter atau reset cursor.
- 403 `FORBIDDEN`: Tidak memiliki master.read. FE: Nonaktifkan pemilih poli.

**Acceptance (belum dieksekusi):**
- AC-01: Poli aktif A tampil; unit B atau inactive tidak ditawarkan.
- AC-02: limit 1 dan cursor → halaman berikutnya tanpa duplikasi pada snapshot stabil.
- AC-03: Daftar kosong → 200 data [].

**Traceability:** 03/TR-00-02, A02; EA master lokasi/poli; FHIR Location/Organization mapping kondisional, tidak kirim; FR/EP belum direkonsiliasi.

**Open decisions:** K03/K09: status filter yang diperbolehkan, sorting/cursor dan eligibility unit.

## Header dan parameter

Authorization: Bearer token; Content-Type application/json pada request JSON. Scope organisasi dari sesi server. Lihat [aturan bersama](../contract-conventions.md).

| Nama | Lokasi | Wajib | Tipe | Penjelasan |
|---|---|---|---|---|
| `status` | query | Tidak | string | Filter status; nilai yang diizinkan sesuai keputusan K09; default untuk lookup registrasi aktif. |
| `cursor` | query | Tidak | string | Cursor opaque dari meta.nextCursor; reset jika filter atau context berubah. |
| `limit` | query | Tidak | integer min 1 max 100 | Jumlah maksimum record per halaman, 1–100; default perlu disepakati. |

## Request body

Tidak ada request body.

## Response 200

| Field | Tipe | Kehadiran | Penjelasan |
|---|---|---|---|
| `data` | array<Unit> | Wajib | Lihat aturan endpoint. |
| `data[].id` | string (uuid) | Wajib | UUID internal yang diberikan server; bukan NIK/IHS. |
| `data[].code` | string | Wajib | Kode master stabil atau kode error sesuai schema. |
| `data[].name` | string | Wajib | Nama tampilan sesuai konteks dan masking. |
| `data[].status` | string | Wajib | Status entitas; daftar enum final menunggu freeze. |
| `meta` | Meta | Wajib | Lihat aturan endpoint. |
| `meta.traceId` | string | Wajib | ID korelasi yang dibuat/diterima server; gunakan saat dukungan tanpa PHI. |
| `meta.nextCursor` | string / null | Opsional/kondisional | Cursor opaque halaman berikutnya; null berarti habis; tidak dipakai lintas filter/scope. |

Kehadiran field nested dinilai relatif terhadap parent; kondisi bisnis tetap harus divalidasi server.

```json
{
  "data": [
    {
      "id": "40000000-0000-4000-8000-000000000002",
      "code": "DEMO-UNIT",
      "name": "Poli Demo",
      "status": "active"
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
| 422 | VALIDATION_ERROR | Filter status/cursor/limit tidak sah | Perbaiki filter atau reset cursor. |
| 403 | FORBIDDEN | Tidak memiliki master.read | Nonaktifkan pemilih poli. |

Status generik lainnya: 401, 404, 429, 503. Lihat [aturan bersama](../contract-conventions.md). Contoh error spesifik:

```json
{
  "code": "FORBIDDEN",
  "message": "Tidak memiliki master.read",
  "field_errors": [],
  "trace_id": "demo-forbidden"
}
```

## Batasan

Tidak ada API live atau hasil test backend. Kode error spesifik baru adalah kandidat, tidak mengganti baseline sebelum persetujuan. Contoh seluruhnya sintetis. Lihat [keputusan sprint](../sprint-01.md).
