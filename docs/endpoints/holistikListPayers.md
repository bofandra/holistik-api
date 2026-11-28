# Daftar penjamin bayar mandiri

**GET /api/v1/payers** · `holistikListPayers` · DRAFT · Dokumen 06 · FE-04 / BE-02

**Tujuan:** Memilih payer untuk walk-in self-pay tanpa verifikasi kepesertaan.

**Alur:** Load payer aktif → pilih self_pay → kirim payerId P03.

**Izin:** billing.read (konfirmasi role petugas registrasi di K03).

**Business rules (draft):**
- Scope sprint hanya self_pay; jangan menganggap pilihan payer sebagai eligibility.
- P03 memvalidasi ulang payer aktif dan tipe self_pay.
- Tidak memanggil PCare atau menampilkan nomor peserta.

**Data model:**
- billing.payer.id/code/name/payer_type/status

**Error spesifik (kode kandidat):**
- 403 `FORBIDDEN`: Role tidak memiliki billing.read. FE: Tampilkan akses ditolak, eskalasi role.
- 422 `VALIDATION_ERROR`: Filter tidak valid. FE: Perbaiki filter.

**Acceptance (belum dieksekusi):**
- AC-01: Hanya self-pay aktif dapat dipilih dalam sprint.
- AC-02: Payer organisasi lain tidak tampil.
- AC-03: Payer inactive setelah lookup ditolak P03.

**Traceability:** 06/TR-01M-06 kandidat; EA payer/MDM; BPJS eligibility di luar sprint, FHIR Coverage bukan default; FR/EP belum diverifikasi.

**Open decisions:** K03/K06/K09: permission registrasi, apakah tipe self_pay filter server tetap atau query.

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
| `data` | array<Payer> | Wajib | Lihat aturan endpoint. |
| `data[].id` | string (uuid) | Wajib | UUID internal yang diberikan server; bukan NIK/IHS. |
| `data[].code` | string | Wajib | Kode master stabil atau kode error sesuai schema. |
| `data[].name` | string | Wajib | Nama tampilan sesuai konteks dan masking. |
| `data[].payerType` | string | Wajib | Tipe penjamin; sprint hanya self_pay. |
| `data[].status` | string | Wajib | Status entitas; daftar enum final menunggu freeze. |
| `meta` | Meta | Wajib | Lihat aturan endpoint. |
| `meta.traceId` | string | Wajib | ID korelasi yang dibuat/diterima server; gunakan saat dukungan tanpa PHI. |
| `meta.nextCursor` | string / null | Opsional/kondisional | Cursor opaque halaman berikutnya; null berarti habis; tidak dipakai lintas filter/scope. |

Kehadiran field nested dinilai relatif terhadap parent; kondisi bisnis tetap harus divalidasi server.

```json
{
  "data": [
    {
      "id": "40000000-0000-4000-8000-000000000005",
      "code": "DEMO-SELF",
      "name": "Bayar Mandiri",
      "payerType": "self_pay",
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
| 403 | FORBIDDEN | Role tidak memiliki billing.read | Tampilkan akses ditolak, eskalasi role. |
| 422 | VALIDATION_ERROR | Filter tidak valid | Perbaiki filter. |

Status generik lainnya: 401, 404, 429, 503. Lihat [aturan bersama](../contract-conventions.md). Contoh error spesifik:

```json
{
  "code": "FORBIDDEN",
  "message": "Role tidak memiliki billing.read",
  "field_errors": [],
  "trace_id": "demo-forbidden"
}
```

## Batasan

Tidak ada API live atau hasil test backend. Kode error spesifik baru adalah kandidat, tidak mengganti baseline sebelum persetujuan. Contoh seluruhnya sintetis. Lihat [keputusan sprint](../sprint-01.md).
