# P01 — Cari pasien

**GET /api/v1/patients** · `searchPatients` · DRAFT · Dokumen 09 · FE-05 / BE-03

**Tujuan:** Mencegah registrasi pasien ganda sebelum memilih pasien lama atau membuat pasien baru.

**Alur:** Input MRN/nama/tanggal lahir → hasil kandidat masked → petugas verifikasi → pilih atau lanjut P02.

**Izin:** patient.read; purpose dan organisasi/unit scope sesuai kebijakan.

**Business rules (draft):**
- Minimal satu filter; kombinasi dan batas minimum pencarian nama harus disetujui.
- Jangan masukkan NIK/nomor peserta di URL; secure search terpisah di luar scope.
- MRN bersifat unik per organisasi; jangan auto-select hasil ambigu atau auto-merge.
- 200 data [] bukan bukti pasti pasien belum ada; P02 wajib cek duplikat server.
- Cache-Control no-store; jangan log query/identitas mentah.

**Data model:**
- patient.patient.id/full_name/birth_year/gender/status → kandidat dengan masking
- patient.patient_identifier (identifier_type MRN, value_text/token sesuai kebijakan) → mrnMasked
- Alias/canonicalId hanya bila otorisasi dan kebijakan hasil disepakati.

**Error spesifik (kode kandidat):**
- 422 `VALIDATION_ERROR`: Tidak ada filter atau format tanggal salah. FE: Tampilkan validasi form.
- 429 `RATE_LIMITED`: Batas pencarian tercapai. FE: Batasi retry; tampilkan pesan tunggu.

**Acceptance (belum dieksekusi):**
- AC-01: MRN A sama dengan MRN B → hanya pasien A dalam scope A.
- AC-02: Tidak ada filter → 422; pencarian tanpa hasil → 200 [].
- AC-03: Nama ambigu → lebih dari satu kandidat; FE tidak memilih otomatis.
- AC-04: Tidak ada NIK mentah atau nama lengkap pada DTO yang ditetapkan masked.

**Traceability:** 09/TR-03-01, B01/M01, FR-004, US-CORE-08, P01; EA MPI/IAM; Patient lookup lokal, bukan FHIR outbound; BPJS tidak default; PKP3#01, PMKP2#01 kandidat; evidence GAP.

**Open decisions:** K05/K09: masking, minimal filter, canonicalId/identityStatus, cursor dan kebijakan patient status.

## Header dan parameter

Authorization: Bearer token; Content-Type application/json pada request JSON. Scope organisasi dari sesi server. Lihat [aturan bersama](../contract-conventions.md).

| Nama | Lokasi | Wajib | Tipe | Penjelasan |
|---|---|---|---|---|
| `mrn` | query | Tidak | string | MRN lokal; exact match dalam organisasi. Jangan log nilai mentah. |
| `name` | query | Tidak | string | Pencarian nama; minimum karakter/normalisasi belum freeze. |
| `birthDate` | query | Tidak | string (date) | Tanggal lahir exact ISO YYYY-MM-DD; jangan gunakan tanggal tebakan. |
| `cursor` | query | Tidak | string | Cursor opaque dari meta.nextCursor; reset jika filter atau context berubah. |
| `limit` | query | Tidak | integer min 1 max 100 | Jumlah maksimum record per halaman, 1–100; default perlu disepakati. |

## Request body

Tidak ada request body.

## Response 200

| Field | Tipe | Kehadiran | Penjelasan |
|---|---|---|---|
| `data` | array<PatientCandidate> | Wajib | Lihat aturan endpoint. |
| `data[].id` | string (uuid) | Wajib | UUID internal yang diberikan server; bukan NIK/IHS. |
| `data[].mrnMasked` | string | Wajib | MRN yang telah dimasking sesuai role/purpose. |
| `data[].nameMasked` | string | Wajib | Nama pasien dimasking sesuai role/purpose. |
| `data[].birthYear` | integer | Opsional/kondisional | Tahun lahir yang diketahui, tanpa menebak nilai hilang. |
| `data[].gender` | string | Wajib | Jenis kelamin sesuai enum draft pada PatientCreate. |
| `data[].matchReason` | string | Opsional/kondisional | Alasan kandidat cocok; hindari membuka identitas lain. |
| `data[].identityStatus` | string | Opsional/kondisional | Status verifikasi identitas terpisah dari status pasien. |
| `data[].canonicalId` | string (uuid) | Opsional/kondisional | UUID pasien kanonik bila boleh ditampilkan; jangan auto-switch. |
| `meta` | Meta | Wajib | Lihat aturan endpoint. |
| `meta.traceId` | string | Wajib | ID korelasi yang dibuat/diterima server; gunakan saat dukungan tanpa PHI. |
| `meta.nextCursor` | string / null | Opsional/kondisional | Cursor opaque halaman berikutnya; null berarti habis; tidak dipakai lintas filter/scope. |

Kehadiran field nested dinilai relatif terhadap parent; kondisi bisnis tetap harus divalidasi server.

```json
{
  "data": [
    {
      "id": "40000000-0000-4000-8000-000000000001",
      "mrnMasked": "DEMO-***001",
      "nameMasked": "Pasien D***",
      "birthYear": 2000,
      "gender": "unknown",
      "identityStatus": "unverified"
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
| 422 | VALIDATION_ERROR | Tidak ada filter atau format tanggal salah | Tampilkan validasi form. |
| 429 | RATE_LIMITED | Batas pencarian tercapai | Batasi retry; tampilkan pesan tunggu. |

Status generik lainnya: 401, 403, 404, 503. Lihat [aturan bersama](../contract-conventions.md). Contoh error spesifik:

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Tidak ada filter atau format tanggal salah",
  "field_errors": [
    {
      "field": "mrn",
      "code": "INVALID_VALUE"
    }
  ],
  "trace_id": "demo-validation_error"
}
```

## Batasan

Tidak ada API live atau hasil test backend. Kode error spesifik baru adalah kandidat, tidak mengganti baseline sebelum persetujuan. Contoh seluruhnya sintetis. Lihat [keputusan sprint](../sprint-01.md).
