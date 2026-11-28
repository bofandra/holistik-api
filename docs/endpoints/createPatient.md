# P02 — Buat pasien baru

**POST /api/v1/patients** · `createPatient` · DRAFT · Dokumen 09 · FE-06 / BE-04

**Tujuan:** Membuat identitas lokal dan MRN dengan aman, termasuk pasien tanpa NIK.

**Alur:** Cari P01 → isi form B02 → submit dengan key → validasi dan duplicate check → pasien+MRN → P03.

**Izin:** patient.create dalam organisasi sesi.

**Business rules (draft):**
- Server membuat UUID dan MRN unik per organisasi; client tidak menentukan keduanya.
- Presisi lahir: day→birthDate; month→birthYear+birthMonth; year→birthYear; unknown→tanpa tanggal palsu. Kombinasi tidak konsisten ditolak.
- Identitas NIK opsional; data sensitif dilindungi dan tidak dikembalikan pada response minimum.
- Kandidat duplikat → 409 PATIENT_MATCH_REVIEW_REQUIRED; tidak ada bypass boolean FE atau merge otomatis.
- Mutasi pasien, identifier dan audit/outbox minimum atomik sesuai K10. Replay identik mengembalikan hasil awal.
- demographicSource self_report adalah pilihan draft berdasarkan Dok.09; slide memakai self_reported.

**Data model:**
- patient.patient: full_name, birth_precision, birth_date, birth_year, birth_month, birth_estimated, gender, demographic_source
- patient.patient_identifier: patient_id, identifier_type, system_uri, value_text/value_ciphertext/value_token sesuai jenis
- patient.patient_address: address_type,address_line,kode wilayah,country_code; patient.patient_contact: contact_role,channel_type,value_ciphertext
- MRN, identity_status, version dan status diberikan server; detail kolom exact cek Dok.38.

**Error spesifik (kode kandidat):**
- 409 `PATIENT_MATCH_REVIEW_REQUIRED`: Kemungkinan pasien sama. FE: Hentikan submit; review identitas resmi, token review belum freeze.
- 409 `IDEMPOTENCY_CONFLICT`: Key sama, body berbeda. FE: Jangan retry dengan key lama; konfirmasi tindakan baru.
- 422 `VALIDATION_ERROR`: Presisi lahir/field identitas tidak valid. FE: Tandai field dari field_errors.

**Acceptance (belum dieksekusi):**
- AC-01: Tanpa NIK dengan presisi day → 201 MRN server.
- AC-02: birthPrecision unknown tanpa tanggal → diterima jika aturan K05 disetujui; unknown dengan tanggal palsu → ditolak.
- AC-03: Key sama body sama → ID/MRN sama; body berbeda → 409.
- AC-04: Dua submit bersamaan untuk duplikat → tidak menciptakan dua identitas tanpa review.
- AC-05: Failure insert identifier → seluruh transaksi rollback.

**Traceability:** 09/TR-03-02, B02/M01, FR-004/067, US-CORE-08, P02; EA MPI/MDM; FHIR Patient.name/birthDate/gender/identifier/address kandidat; IHS bukan PK, tidak dikirim; BPJS nomor peserta terpisah; PKP3#01, PMKP2#01 kandidat; evidence GAP.

**Open decisions:** K05/K09/K10: enum presisi/sumber, DTO nested, review token, masa simpan idempotency dan event minimum.

## Header dan parameter

Authorization: Bearer token; Content-Type application/json pada request JSON. Scope organisasi dari sesi server. Lihat [aturan bersama](../contract-conventions.md).

| Nama | Lokasi | Wajib | Tipe | Penjelasan |
|---|---|---|---|---|
| `Idempotency-Key` | header | Ya | string | Key unik per tindakan; retry payload identik memakai key yang sama. |

## Request body

| Field | Tipe | Kehadiran | Penjelasan |
|---|---|---|---|
| `fullName` | string | Wajib | Nama lengkap; pada input pasien tidak boleh kosong; pada praktisi dibatasi scope. |
| `birthPrecision` | string [day, month, year, unknown] | Wajib | Presisi data lahir day/month/year/unknown (draft). |
| `birthDate` | string (date) | Opsional/kondisional | Tanggal lahir diketahui ISO YYYY-MM-DD; tidak mengarang tanggal. |
| `birthYear` | integer min 1 max 9999 | Opsional/kondisional | Tahun lahir yang diketahui, tanpa menebak nilai hilang. |
| `birthMonth` | integer min 1 max 12 | Opsional/kondisional | Bulan 1–12 jika presisi month. |
| `birthEstimated` | boolean | Wajib | True bila nilai lahir merupakan estimasi. |
| `gender` | string [male, female, other, unknown] | Wajib | Jenis kelamin sesuai enum draft pada PatientCreate. |
| `demographicSource` | string | Wajib | Sumber data identitas; self_report draft, enum belum final. |
| `citizenshipCode` | string | Opsional/kondisional | Kode kewarganegaraan; code system dan kewajiban belum freeze. |
| `identifiers` | array<PatientIdentifier> | Opsional/kondisional | Identitas opsional; MRN dibuat server, NIK tidak wajib. |
| `identifiers[].type` | string | Wajib | Jenis identifier; enum perlu disepakati. |
| `identifiers[].systemUri` | string | Opsional/kondisional | URI sistem identifier sesuai jenis. |
| `identifiers[].value` | string | Wajib | Nilai identifier/kontak sensitif; jangan log, lindungi saat disimpan. |
| `identifiers[].issuer` | string | Opsional/kondisional | Penerbit identifier bila relevan. |
| `addresses` | array<PatientAddress> | Opsional/kondisional | Alamat opsional/kondisional; aturan wilayah belum freeze. |
| `addresses[].addressType` | string | Opsional/kondisional | Jenis alamat; enum belum final. |
| `addresses[].addressLine` | string | Opsional/kondisional | Alamat tekstual bila diketahui dan diperlukan. |
| `addresses[].provinceCode` | string | Opsional/kondisional | Kode provinsi dari master wilayah. |
| `addresses[].districtCityCode` | string | Opsional/kondisional | Kode kabupaten/kota sesuai provinsi. |
| `addresses[].subdistrictCode` | string | Opsional/kondisional | Kode kecamatan sesuai kabupaten/kota. |
| `addresses[].villageCode` | string | Opsional/kondisional | Kode kelurahan/desa sesuai kecamatan. |
| `addresses[].countryCode` | string | Opsional/kondisional | Kode negara alamat; code system perlu freeze. |
| `contacts` | array<PatientContact> | Opsional/kondisional | Kontak opsional; bukan bukti kewenangan wali. |
| `contacts[].contactRole` | string | Wajib | Peran kontak; tidak otomatis menjadi wali sah. |
| `contacts[].channelType` | string | Wajib | Jenis kanal kontak; enum belum final. |
| `contacts[].value` | string | Wajib | Nilai identifier/kontak sensitif; jangan log, lindungi saat disimpan. |

### Contoh sintetis

```json
{
  "fullName": "Pasien Demo A",
  "birthPrecision": "day",
  "birthDate": "2000-01-15",
  "birthEstimated": false,
  "gender": "unknown",
  "demographicSource": "self_report",
  "identifiers": [],
  "addresses": [],
  "contacts": []
}
```

## Response 201

| Field | Tipe | Kehadiran | Penjelasan |
|---|---|---|---|
| `data` | PatientView | Wajib | Lihat aturan endpoint. |
| `data.id` | string (uuid) | Wajib | UUID internal yang diberikan server; bukan NIK/IHS. |
| `data.mrn` | string | Wajib | Nomor rekam medis yang dibuat server; unik dalam organisasi. |
| `data.identityStatus` | string | Wajib | Status verifikasi identitas terpisah dari status pasien. |
| `data.status` | string | Wajib | Status entitas; daftar enum final menunggu freeze. |
| `data.version` | integer | Wajib | Versi aggregate terkait, bukan versi seluruh aggregate lain. |
| `data.satusehatIdentityStatus` | string | Opsional/kondisional | Status resolusi IHS; tidak menandakan pengiriman FHIR. |
| `meta` | Meta | Wajib | Lihat aturan endpoint. |
| `meta.traceId` | string | Wajib | ID korelasi yang dibuat/diterima server; gunakan saat dukungan tanpa PHI. |
| `meta.nextCursor` | string / null | Opsional/kondisional | Cursor opaque halaman berikutnya; null berarti habis; tidak dipakai lintas filter/scope. |

Kehadiran field nested dinilai relatif terhadap parent; kondisi bisnis tetap harus divalidasi server.

```json
{
  "data": {
    "id": "40000000-0000-4000-8000-000000000001",
    "mrn": "DEMO-001",
    "identityStatus": "unverified",
    "status": "active",
    "version": 1,
    "satusehatIdentityStatus": "not_requested"
  },
  "meta": {
    "traceId": "demo-trace"
  }
}
```

## Error response

| HTTP | Code kandidat | Penyebab | Tindakan FE |
|---|---|---|---|
| 409 | PATIENT_MATCH_REVIEW_REQUIRED | Kemungkinan pasien sama | Hentikan submit; review identitas resmi, token review belum freeze. |
| 409 | IDEMPOTENCY_CONFLICT | Key sama, body berbeda | Jangan retry dengan key lama; konfirmasi tindakan baru. |
| 422 | VALIDATION_ERROR | Presisi lahir/field identitas tidak valid | Tandai field dari field_errors. |

Status generik lainnya: 401, 403, 404, 429, 503. Lihat [aturan bersama](../contract-conventions.md). Contoh error spesifik:

```json
{
  "code": "PATIENT_MATCH_REVIEW_REQUIRED",
  "message": "Kemungkinan pasien sama",
  "field_errors": [],
  "trace_id": "demo-patient_match_review_required"
}
```

## Batasan

Tidak ada API live atau hasil test backend. Kode error spesifik baru adalah kandidat, tidak mengganti baseline sebelum persetujuan. Contoh seluruhnya sintetis. Lihat [keputusan sprint](../sprint-01.md).
