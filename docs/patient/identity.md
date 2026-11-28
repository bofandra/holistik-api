# identity — Patient/MPI

[Indeks](README.md) · DRAFT · Base /api/v1. P02 tetap [Sprint 01](../endpoints/createPatient.md).

## GET `/patients/{id}` — holistikGetPatient

Permission: patient.read.

Business rules: Detail minimum masked, audit akses. Merged menampilkan original dan canonicalId; jangan silent chart switch. Full demographic policy belum freeze.

Data model: patient.patient, patient.patient_identifier, patient.patient_address. Event/ETL: ETL-P02/P03; PatientDemographicsChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-02 | B02/M01 | FR-004/067; US-CORE-08 | FHIR Patient.name/birthDate/gender/identifier/address | BPJS Nomor peserta terpisah | Akreditasi PKP3#01, PMKP2#01 | EA MPI/MDM. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Merged link canonical
- cross-tenant ditolak
- GET tidak mutasi
- Permission/scope invalid → 401/403/404 tanpa efek samping.

DTO dan error code kandidat; belum freeze.

### Parameter

| Nama | Lokasi | Wajib | Tipe |
|---|---|---|---|
| id | path | Ya | string |

### Request body

Tidak ada body.

### Response 200

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data.id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.mrnMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data.nameMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data.birthDate` | string / date | Opsional/kondisional | birthDate — field kandidat; lihat aturan operasi. |
| `data.birthPrecision` | string (day, month, year, unknown) | Ya | Presisi diketahui, tanpa tanggal rekaan. |
| `data.birthYear` | integer | Opsional/kondisional | birthYear — field kandidat; lihat aturan operasi. |
| `data.birthMonth` | integer | Opsional/kondisional | birthMonth — field kandidat; lihat aturan operasi. |
| `data.birthEstimated` | boolean | Ya | conflict — field kandidat; lihat aturan operasi. |
| `data.gender` | string (male, female, other, unknown) | Ya | gender — field kandidat; lihat aturan operasi. |
| `data.status` | string (active, inactive, merged) | Ya | Lifecycle server-owned. |
| `data.identityStatus` | string (unverified, verified, conflict) | Ya | Status identitas lokal, bukan IHS. |
| `data.canonicalId` | string / uuid | Opsional/kondisional | UUID internal, bukan NIK/IHS. |
| `data.version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "id": "30000000-0000-4000-8000-000000000001",
    "mrnMasked": "MRN-***001",
    "nameMasked": "Pasien D***",
    "birthPrecision": "day",
    "birthEstimated": false,
    "gender": "female",
    "status": "active",
    "identityStatus": "unverified",
    "version": 1,
    "birthDate": "2000-01-15"
  },
  "meta": {
    "traceId": "demo-getpatient"
  }
}
```

### Error

| HTTP | Code | Tindakan FE |
|---|---|---|
| 401 | UNAUTHENTICATED | Login ulang. |
| 403 | FORBIDDEN | Tolak tanpa membocorkan record. |
| 404 | NOT_FOUND | Tolak tanpa membocorkan record. |
| 422 | VALIDATION_ERROR | Periksa input/aturan. |
| 429 | RATE_LIMITED | Backoff. |
| 503 | UNAVAILABLE | Retry terbatas, jangan klaim sukses. |
| 404 | PATIENT_NOT_FOUND | Tolak tanpa membocorkan record. |

---

## PATCH `/patients/{id}` — holistikCorrectPatientDemographics

Permission: patient.update.

Business rules: Minimal satu field perubahan selain reason. Validasi hasil patch: day tanggal lengkap, month tahun/bulan, year tahun, unknown tanpa tanggal rekaan; tidak masa depan. Null/clear belum freeze. No status/alias/IHS direct patch. Material change memicu review mapping; signed snapshot tetap.

Data model: patient.patient, patient.patient_identifier, patient.patient_address. Event/ETL: ETL-P02/P03; PatientDemographicsChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-02 | B02/M01 | FR-004/067; US-CORE-08 | FHIR Patient.name/birthDate/gender/identifier/address | BPJS Nomor peserta terpisah | Akreditasi PKP3#01, PMKP2#01 | EA MPI/MDM. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Stale ditolak
- mapping review
- server-owned field ditolak
- Permission/scope invalid → 401/403/404 tanpa efek samping.
- Stale/hilang version ditolak sebelum mutasi; 412/428 usulan.

DTO dan error code kandidat; belum freeze.

### Parameter

| Nama | Lokasi | Wajib | Tipe |
|---|---|---|---|
| id | path | Ya | string |
| If-Match | header | Ya | string |

### Request body

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `fullName` | string | Opsional/kondisional | fullName — aturan pada endpoint. |
| `birthDate` | string / date | Opsional/kondisional | birthDate — aturan pada endpoint. |
| `birthPrecision` | string (day, month, year, unknown) | Opsional/kondisional | Presisi diketahui, tanpa tanggal rekaan. |
| `birthYear` | integer | Opsional/kondisional | birthYear — aturan pada endpoint. |
| `birthMonth` | integer | Opsional/kondisional | birthMonth — aturan pada endpoint. |
| `birthEstimated` | boolean | Opsional/kondisional | Estimasi bukan exact lookup. |
| `gender` | string (male, female, other, unknown) | Opsional/kondisional | gender — aturan pada endpoint. |
| `birthPlace` | string | Opsional/kondisional | birthPlace — aturan pada endpoint. |
| `citizenshipCode` | string | Opsional/kondisional | citizenshipCode — aturan pada endpoint. |
| `maritalStatus` | string | Opsional/kondisional | maritalStatus — aturan pada endpoint. |
| `preferredLanguage` | string | Opsional/kondisional | preferredLanguage — aturan pada endpoint. |
| `demographicSource` | string (self_report, document, authorized_source) | Opsional/kondisional | demographicSource — aturan pada endpoint. |
| `reason` | string | Ya | Alasan tindakan, minimisasi PII. |

```json
{
  "reason": "Alasan sintetis",
  "fullName": "Pasien Demo Revisi"
}
```

### Response 200

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data.id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.mrnMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data.nameMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data.birthDate` | string / date | Opsional/kondisional | birthDate — field kandidat; lihat aturan operasi. |
| `data.birthPrecision` | string (day, month, year, unknown) | Ya | Presisi diketahui, tanpa tanggal rekaan. |
| `data.birthYear` | integer | Opsional/kondisional | birthYear — field kandidat; lihat aturan operasi. |
| `data.birthMonth` | integer | Opsional/kondisional | birthMonth — field kandidat; lihat aturan operasi. |
| `data.birthEstimated` | boolean | Ya | conflict — field kandidat; lihat aturan operasi. |
| `data.gender` | string (male, female, other, unknown) | Ya | gender — field kandidat; lihat aturan operasi. |
| `data.status` | string (active, inactive, merged) | Ya | Lifecycle server-owned. |
| `data.identityStatus` | string (unverified, verified, conflict) | Ya | Status identitas lokal, bukan IHS. |
| `data.canonicalId` | string / uuid | Opsional/kondisional | UUID internal, bukan NIK/IHS. |
| `data.version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "id": "30000000-0000-4000-8000-000000000001",
    "mrnMasked": "MRN-***001",
    "nameMasked": "Pasien D***",
    "birthPrecision": "day",
    "birthEstimated": false,
    "gender": "female",
    "status": "active",
    "identityStatus": "unverified",
    "version": 2,
    "birthDate": "2000-01-15"
  },
  "meta": {
    "traceId": "demo-correctpatientdemographics"
  }
}
```

### Error

| HTTP | Code | Tindakan FE |
|---|---|---|
| 401 | UNAUTHENTICATED | Login ulang. |
| 403 | FORBIDDEN | Tolak tanpa membocorkan record. |
| 404 | NOT_FOUND | Tolak tanpa membocorkan record. |
| 422 | VALIDATION_ERROR | Periksa input/aturan. |
| 429 | RATE_LIMITED | Backoff. |
| 503 | UNAVAILABLE | Retry terbatas, jangan klaim sukses. |
| 409 | CONFLICT | Tahan mutasi, review konflik. |
| 412 | STALE_VERSION | Refresh versi, jangan overwrite. |
| 428 | PRECONDITION_REQUIRED | Refresh versi, jangan overwrite. |
| 409 | IDENTITY_CONFLICT | Tahan mutasi, review konflik. |
| 422 | INVALID_BIRTH_PRECISION | Periksa input/aturan. |

---

## POST `/patients/{id}/identifiers` — holistikAddPatientIdentifier

Permission: patient.identifier.manage.

Business rules: MRN/IHS tidak ditambahkan manual. NIK format 16 digit bukan verifikasi; duplicate token review. Enkripsi, HMAC keyed, validasi namespace/type; masked response.

Data model: patient.patient, patient.patient_identifier, patient.patient_address. Event/ETL: ETL-P02/P03; PatientDemographicsChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-02 | B02/M01 | FR-004/067; US-CORE-08 | FHIR Patient.name/birthDate/gender/identifier/address | BPJS Nomor peserta terpisah | Akreditasi PKP3#01, PMKP2#01 | EA MPI/MDM. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- NIK duplicate tidak auto merge
- MRN/IHS manual ditolak
- output masked
- Permission/scope invalid → 401/403/404 tanpa efek samping.
- Replay identik tidak menggandakan efek; payload berbeda → 409.

DTO dan error code kandidat; belum freeze.

### Parameter

| Nama | Lokasi | Wajib | Tipe |
|---|---|---|---|
| id | path | Ya | string |
| Idempotency-Key | header | Ya | string |

### Request body

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `type` | string (NIK, PASSPORT, OTHER) | Ya | type — aturan pada endpoint. |
| `systemUri` | string | Ya | systemUri — aturan pada endpoint. |
| `value` | string | Ya | value — aturan pada endpoint. |
| `issuer` | string | Opsional/kondisional | issuer — aturan pada endpoint. |
| `reason` | string | Ya | Alasan tindakan, minimisasi PII. |

```json
{
  "type": "OTHER",
  "systemUri": "https://example.invalid/id",
  "value": "SYNTHETIC-ONLY",
  "reason": "Alasan sintetis"
}
```

### Response 201

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data.id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.patientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.type` | string (NIK, PASSPORT, OTHER) | Ya | type — field kandidat; lihat aturan operasi. |
| `data.systemUri` | string | Ya | MRN masked sesuai role/purpose. |
| `data.valueMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data.status` | string (active, invalid, superseded) | Ya | Lifecycle server-owned. |
| `data.verificationStatus` | string (unverified, verified, conflict) | Ya | Status identitas lokal, bukan IHS. |
| `data.version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "id": "30000000-0000-4000-8000-000000000001",
    "patientId": "30000000-0000-4000-8000-000000000001",
    "type": "OTHER",
    "systemUri": "https://example.invalid/id",
    "valueMasked": "***DEMO",
    "status": "active",
    "verificationStatus": "unverified",
    "version": 1
  },
  "meta": {
    "traceId": "demo-addpatientidentifier"
  }
}
```

### Error

| HTTP | Code | Tindakan FE |
|---|---|---|
| 401 | UNAUTHENTICATED | Login ulang. |
| 403 | FORBIDDEN | Tolak tanpa membocorkan record. |
| 404 | NOT_FOUND | Tolak tanpa membocorkan record. |
| 422 | VALIDATION_ERROR | Periksa input/aturan. |
| 429 | RATE_LIMITED | Backoff. |
| 503 | UNAVAILABLE | Retry terbatas, jangan klaim sukses. |
| 409 | CONFLICT | Tahan mutasi, review konflik. |
| 409 | IDENTIFIER_CONFLICT | Tahan mutasi, review konflik. |
| 422 | NIK_INVALID | Periksa input/aturan. |
| 409 | IDEMPOTENCY_CONFLICT | Tahan mutasi, review konflik. |

---

## POST `/patients/{id}/identifiers/{identifierId}/supersede` — holistikSupersedeIdentifier

Permission: patient.identifier.manage.

Business rules: Version identifier; old superseded + new active atomik. MRN tidak recycle; IHS tidak overwrite; replacement DTO kandidat; cross-patient ditolak.

Data model: patient.patient, patient.patient_identifier, patient.patient_address. Event/ETL: ETL-P02/P03; PatientDemographicsChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-02 | B02/M01 | FR-004/067; US-CORE-08 | FHIR Patient.name/birthDate/gender/identifier/address | BPJS Nomor peserta terpisah | Akreditasi PKP3#01, PMKP2#01 | EA MPI/MDM. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Insert gagal rollback
- cross-patient ditolak
- MRN historis tetap resolve
- Permission/scope invalid → 401/403/404 tanpa efek samping.
- Replay identik tidak menggandakan efek; payload berbeda → 409.
- Stale/hilang version ditolak sebelum mutasi; 412/428 usulan.

DTO dan error code kandidat; belum freeze.

### Parameter

| Nama | Lokasi | Wajib | Tipe |
|---|---|---|---|
| id | path | Ya | string |
| identifierId | path | Ya | string |
| Idempotency-Key | header | Ya | string |
| If-Match | header | Ya | string |

### Request body

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `reason` | string | Ya | Alasan tindakan, minimisasi PII. |
| `replacement` | object | Ya | replacement — aturan pada endpoint. |
| `replacement.type` | string (NIK, PASSPORT, OTHER) | Ya | type — field kandidat; lihat aturan operasi. |
| `replacement.systemUri` | string | Ya | MRN masked sesuai role/purpose. |
| `replacement.value` | string | Ya | MRN masked sesuai role/purpose. |
| `replacement.issuer` | string | Opsional/kondisional | MRN masked sesuai role/purpose. |

```json
{
  "reason": "Alasan sintetis",
  "replacement": {
    "type": "OTHER",
    "systemUri": "https://example.invalid/id",
    "value": "SYNTHETIC-ONLY"
  }
}
```

### Response 200

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data.previousIdentifierId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.replacement` | Identifier | Ya | Lihat aturan domain. |
| `data.replacement.id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.replacement.patientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.replacement.type` | string (NIK, PASSPORT, OTHER) | Ya | type — field kandidat; lihat aturan operasi. |
| `data.replacement.systemUri` | string | Ya | MRN masked sesuai role/purpose. |
| `data.replacement.valueMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data.replacement.status` | string (active, invalid, superseded) | Ya | Lifecycle server-owned. |
| `data.replacement.verificationStatus` | string (unverified, verified, conflict) | Ya | Status identitas lokal, bukan IHS. |
| `data.replacement.version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "previousIdentifierId": "30000000-0000-4000-8000-000000000006",
    "replacement": {
      "id": "30000000-0000-4000-8000-000000000011",
      "patientId": "30000000-0000-4000-8000-000000000001",
      "type": "OTHER",
      "systemUri": "https://example.invalid/id",
      "valueMasked": "***DEMO",
      "status": "active",
      "verificationStatus": "unverified",
      "version": 1
    }
  },
  "meta": {
    "traceId": "demo-supersedeidentifier"
  }
}
```

### Error

| HTTP | Code | Tindakan FE |
|---|---|---|
| 401 | UNAUTHENTICATED | Login ulang. |
| 403 | FORBIDDEN | Tolak tanpa membocorkan record. |
| 404 | NOT_FOUND | Tolak tanpa membocorkan record. |
| 422 | VALIDATION_ERROR | Periksa input/aturan. |
| 429 | RATE_LIMITED | Backoff. |
| 503 | UNAVAILABLE | Retry terbatas, jangan klaim sukses. |
| 409 | CONFLICT | Tahan mutasi, review konflik. |
| 412 | STALE_VERSION | Refresh versi, jangan overwrite. |
| 428 | PRECONDITION_REQUIRED | Refresh versi, jangan overwrite. |
| 409 | IDENTIFIER_IMMUTABLE | Tahan mutasi, review konflik. |
| 409 | IDENTIFIER_CONFLICT | Tahan mutasi, review konflik. |
| 409 | IDEMPOTENCY_CONFLICT | Tahan mutasi, review konflik. |
