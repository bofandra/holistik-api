# Daftar layanan poli

**GET /api/v1/service-catalog** · `holistikListServiceCatalog` · DRAFT · Dokumen 06 · FE-04 / BE-02

**Tujuan:** Pemilih layanan pada form check-in; memberi petunjuk kebutuhan privilege.

**Alur:** Pilih poli → GET service-catalog → pilih layanan → validasi dokter kondisional.

**Izin:** master.read; unit dan organisasi scope.

**Business rules (draft):**
- Hanya layanan aktif yang sesuai poli untuk registrasi sprint ini.
- requiresPrivilege bukan bukti bahwa dokter telah memiliki kewenangan.
- Perubahan poli mengosongkan serviceId yang lama; server P03 revalidasi.

**Data model:**
- master.service_catalog.id/code/name/unit_id/status/requires_privilege
- service_catalog.unit_id → master.service_unit.id

**Error spesifik (kode kandidat):**
- 422 `VALIDATION_ERROR`: Filter unit tidak sah. FE: Pilih poli lagi.
- 403 `FORBIDDEN`: Akses master tidak diberikan. FE: Blokir pemilihan.

**Acceptance (belum dieksekusi):**
- AC-01: Unit A hanya menawarkan layanan yang sah untuk A.
- AC-02: Layanan inactive tidak ditawarkan.
- AC-03: Unit di luar scope tidak membocorkan katalog.

**Traceability:** 06/TR-01M-01; EA MDM; tidak ada default FHIR catalog; BPJS mapping jika kelak dibutuhkan; FR/EP kandidat belum direkonsiliasi.

**Open decisions:** K06/K09: unitId wajib untuk form, requiresPrivilege wajib/opsional dalam DTO dan aturan lokasi.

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
| `data` | array<Service> | Wajib | Lihat aturan endpoint. |
| `data[].id` | string (uuid) | Wajib | UUID internal yang diberikan server; bukan NIK/IHS. |
| `data[].code` | string | Wajib | Kode master stabil atau kode error sesuai schema. |
| `data[].name` | string | Wajib | Nama tampilan sesuai konteks dan masking. |
| `data[].unitId` | string (uuid) | Wajib | UUID poli/unit dalam lingkup organisasi. |
| `data[].status` | string | Wajib | Status entitas; daftar enum final menunggu freeze. |
| `data[].requiresPrivilege` | boolean | Opsional/kondisional | Apakah layanan mensyaratkan kewenangan klinis; server tetap memvalidasi. |
| `meta` | Meta | Wajib | Lihat aturan endpoint. |
| `meta.traceId` | string | Wajib | ID korelasi yang dibuat/diterima server; gunakan saat dukungan tanpa PHI. |
| `meta.nextCursor` | string / null | Opsional/kondisional | Cursor opaque halaman berikutnya; null berarti habis; tidak dipakai lintas filter/scope. |

Kehadiran field nested dinilai relatif terhadap parent; kondisi bisnis tetap harus divalidasi server.

```json
{
  "data": [
    {
      "id": "40000000-0000-4000-8000-000000000003",
      "code": "DEMO-SVC",
      "name": "Konsultasi Demo",
      "unitId": "40000000-0000-4000-8000-000000000002",
      "status": "active",
      "requiresPrivilege": true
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
| 422 | VALIDATION_ERROR | Filter unit tidak sah | Pilih poli lagi. |
| 403 | FORBIDDEN | Akses master tidak diberikan | Blokir pemilihan. |

Status generik lainnya: 401, 404, 429, 503. Lihat [aturan bersama](../contract-conventions.md). Contoh error spesifik:

```json
{
  "code": "FORBIDDEN",
  "message": "Akses master tidak diberikan",
  "field_errors": [],
  "trace_id": "demo-forbidden"
}
```

## Batasan

Tidak ada API live atau hasil test backend. Kode error spesifik baru adalah kandidat, tidak mengganti baseline sebelum persetujuan. Contoh seluruhnya sintetis. Lihat [keputusan sprint](../sprint-01.md).
