# Daftar dokter/praktisi

**GET /api/v1/practitioners** · `holistikListPractitioners` · DRAFT · Dokumen 03 · FE-04 / BE-02

**Tujuan:** Pemilih praktisi yang dapat direncanakan untuk kunjungan.

**Alur:** Pilih poli → load practitioner dengan unitId kandidat → pilih praktisi bila diwajibkan layanan.

**Izin:** staff.read dan scope penugasan unit; kebutuhan privilege divalidasi ulang pada P03.

**Business rules (draft):**
- Filter unitId/status kandidat; jangan menyamakan praktisi aktif dengan privilege klinis sah.
- Tidak expose NIK, credential number atau informasi personal berlebih.
- Daftar bukan jaminan slot atau jadwal; booking di luar sprint.

**Data model:**
- iam.practitioner.id/full_name/status
- Relasi assignment dan clinical privilege perlu dikonfirmasi dari model kanonik.

**Error spesifik (kode kandidat):**
- 422 `VALIDATION_ERROR`: Filter unit/cursor tidak sah. FE: Reset pilihan dokter.
- 403 `FORBIDDEN`: Tidak punya akses staff.read. FE: Tampilkan akses ditolak.

**Acceptance (belum dieksekusi):**
- AC-01: Data hanya praktisi berizin di scope.
- AC-02: Tidak ada dokter yang memenuhi → data [].
- AC-03: P03 tetap menolak dokter yang sudah tidak sah setelah lookup.

**Traceability:** 03/TR-00-04, A05; EA SDM/IAM; FHIR Practitioner/PractitionerRole kandidat, bukan lookup nasional; BPJS kondisional; FR/EP belum terverifikasi.

**Open decisions:** K06/K09: apakah daftar memfilter privilege, jadwal dan unit, serta kapan dokter wajib.

## Header dan parameter

Authorization: Bearer token; Content-Type application/json pada request JSON. Scope organisasi dari sesi server. Lihat [aturan bersama](../contract-conventions.md).

| Nama | Lokasi | Wajib | Tipe | Penjelasan |
|---|---|---|---|---|
| `unitId` | query | Tidak | string (uuid) | UUID poli; wajib pada antrean, filter kandidat pada lookup. |
| `status` | query | Tidak | string | Filter status; nilai yang diizinkan sesuai keputusan K09; default untuk lookup registrasi aktif. |
| `cursor` | query | Tidak | string | Cursor opaque dari meta.nextCursor; reset jika filter atau context berubah. |
| `limit` | query | Tidak | integer min 1 max 100 | Jumlah maksimum record per halaman, 1–100; default perlu disepakati. |

## Request body

Tidak ada request body.

## Response 200

| Field | Tipe | Kehadiran | Penjelasan |
|---|---|---|---|
| `data` | array<Practitioner> | Wajib | Lihat aturan endpoint. |
| `data[].id` | string (uuid) | Wajib | UUID internal yang diberikan server; bukan NIK/IHS. |
| `data[].fullName` | string | Wajib | Nama lengkap; pada input pasien tidak boleh kosong; pada praktisi dibatasi scope. |
| `data[].status` | string | Wajib | Status entitas; daftar enum final menunggu freeze. |
| `meta` | Meta | Wajib | Lihat aturan endpoint. |
| `meta.traceId` | string | Wajib | ID korelasi yang dibuat/diterima server; gunakan saat dukungan tanpa PHI. |
| `meta.nextCursor` | string / null | Opsional/kondisional | Cursor opaque halaman berikutnya; null berarti habis; tidak dipakai lintas filter/scope. |

Kehadiran field nested dinilai relatif terhadap parent; kondisi bisnis tetap harus divalidasi server.

```json
{
  "data": [
    {
      "id": "40000000-0000-4000-8000-000000000004",
      "fullName": "Dokter Demo",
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
| 422 | VALIDATION_ERROR | Filter unit/cursor tidak sah | Reset pilihan dokter. |
| 403 | FORBIDDEN | Tidak punya akses staff.read | Tampilkan akses ditolak. |

Status generik lainnya: 401, 404, 429, 503. Lihat [aturan bersama](../contract-conventions.md). Contoh error spesifik:

```json
{
  "code": "FORBIDDEN",
  "message": "Tidak punya akses staff.read",
  "field_errors": [],
  "trace_id": "demo-forbidden"
}
```

## Batasan

Tidak ada API live atau hasil test backend. Kode error spesifik baru adalah kandidat, tidak mengganti baseline sebelum persetujuan. Contoh seluruhnya sintetis. Lihat [keputusan sprint](../sprint-01.md).
