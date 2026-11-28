# Baca profil organisasi aktif

**GET /api/v1/organizations/current** · `holistikGetOrganization` · DRAFT · Dokumen 03 · FE-03 / BE-02

**Tujuan:** Header aplikasi dan konteks timezone kalender klinik.

**Alur:** Setelah pilih context → GET organization → tampil nama klinik dan timezone.

**Izin:** org.read pada organisasi sesi aktif.

**Business rules (draft):**
- ID organisasi diturunkan dari context server; tidak menerima query org.
- Hanya data profil minimum; detail izin legal bukan scope sprint.
- Timezone organisasi digunakan untuk serviceDate, bukan timezone browser.

**Data model:**
- master.organization.id/name/timezone/status → id/name/timezone/status

**Error spesifik (kode kandidat):**
- 403 `FORBIDDEN`: Tidak memiliki org.read. FE: Tampilkan akses ditolak.
- 404 `NOT_FOUND`: Organisasi tidak tersedia dalam scope. FE: Kembali memilih context.

**Acceptance (belum dieksekusi):**
- AC-01: Sesi A mengembalikan organisasi A.
- AC-02: Organisasi tidak tersedia → gagal tertutup.
- AC-03: Timezone valid tersedia untuk filter tanggal.

**Traceability:** 03/TR-00-01: FR-001/003, US-CORE-01/03; EA MDM/IAM; FHIR Organization mapping kandidat, tidak kirim; BPJS tidak default; EP kandidat perlu review.

**Open decisions:** K03/K09: permission, bentuk OrganizationView minimum, status inactive.

## Header dan parameter

Authorization: Bearer token; Content-Type application/json pada request JSON. Scope organisasi dari sesi server. Lihat [aturan bersama](../contract-conventions.md).

Tidak ada parameter tambahan.

## Request body

Tidak ada request body.

## Response 200

| Field | Tipe | Kehadiran | Penjelasan |
|---|---|---|---|
| `data` | Organization | Wajib | Lihat aturan endpoint. |
| `data.id` | string (uuid) | Wajib | UUID internal yang diberikan server; bukan NIK/IHS. |
| `data.name` | string | Wajib | Nama tampilan sesuai konteks dan masking. |
| `data.timezone` | string | Wajib | Timezone IANA organisasi, contoh Asia/Jakarta. |
| `data.status` | string | Wajib | Status entitas; daftar enum final menunggu freeze. |
| `meta` | Meta | Wajib | Lihat aturan endpoint. |
| `meta.traceId` | string | Wajib | ID korelasi yang dibuat/diterima server; gunakan saat dukungan tanpa PHI. |
| `meta.nextCursor` | string / null | Opsional/kondisional | Cursor opaque halaman berikutnya; null berarti habis; tidak dipakai lintas filter/scope. |

Kehadiran field nested dinilai relatif terhadap parent; kondisi bisnis tetap harus divalidasi server.

```json
{
  "data": {
    "id": "40000000-0000-4000-8000-000000000021",
    "name": "Klinik Demo",
    "timezone": "Asia/Jakarta",
    "status": "active"
  },
  "meta": {
    "traceId": "demo-trace"
  }
}
```

## Error response

| HTTP | Code kandidat | Penyebab | Tindakan FE |
|---|---|---|---|
| 403 | FORBIDDEN | Tidak memiliki org.read | Tampilkan akses ditolak. |
| 404 | NOT_FOUND | Organisasi tidak tersedia dalam scope | Kembali memilih context. |

Status generik lainnya: 401, 422, 429, 503. Lihat [aturan bersama](../contract-conventions.md). Contoh error spesifik:

```json
{
  "code": "FORBIDDEN",
  "message": "Tidak memiliki org.read",
  "field_errors": [],
  "trace_id": "demo-forbidden"
}
```

## Batasan

Tidak ada API live atau hasil test backend. Kode error spesifik baru adalah kandidat, tidak mengganti baseline sebelum persetujuan. Contoh seluruhnya sintetis. Lihat [keputusan sprint](../sprint-01.md).
