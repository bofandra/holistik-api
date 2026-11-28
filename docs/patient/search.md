# search — Patient/MPI

[Indeks](README.md) · DRAFT · Base /api/v1. P01 tetap [Sprint 01](../endpoints/searchPatients.md).

## POST `/patients/search` — holistikSecureSearchPatients

Permission: patient.read.

Business rules: Read-only POST; identifier sensitif di body, bukan URL. NIK 16 digit jika digunakan; keyed HMAC scoped/versioned, no raw/token. Exact NIK multiple conflict=true, no auto-select. Demographic minimum dan overflow/cursor belum freeze.

Data model: patient.patient, patient.patient_identifier. Event/ETL: ETL-P02; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-01 | B01/M01 | FR-004; US-CORE-08 | FHIR Patient lookup terpisah | BPJS Tidak default | Akreditasi PKP3#01, PMKP2#01 | EA MPI/IAM. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Multiple kandidat tidak auto-select
- tenant lain tidak muncul
- read tidak mutasi
- Permission/scope invalid → 401/403/404 tanpa efek samping.

DTO dan error code kandidat; belum freeze.

### Parameter

Tidak ada tambahan.

### Request body

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `identifierType` | string (NIK, MRN, PASSPORT, OTHER, DEMOGRAPHIC) | Ya | identifierType — aturan pada endpoint. |
| `identifierValue` | string | Opsional/kondisional | identifierValue — aturan pada endpoint. |
| `name` | string | Opsional/kondisional | name — aturan pada endpoint. |
| `birthDate` | string / date | Opsional/kondisional | birthDate — aturan pada endpoint. |
| `gender` | string (male, female, other, unknown) | Opsional/kondisional | gender — aturan pada endpoint. |
| `purpose` | string | Ya | purpose — aturan pada endpoint. |

```json
{
  "identifierType": "DEMOGRAPHIC",
  "purpose": "registration",
  "name": "Pasien Demo",
  "birthDate": "2000-01-15",
  "gender": "female"
}
```

### Response 200

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data.candidates` | array | Ya | candidates — field kandidat; lihat aturan operasi. |
| `data.candidates[].id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.candidates[].mrnMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data.candidates[].nameMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data.candidates[].birthYear` | integer | Opsional/kondisional | birthYear — field kandidat; lihat aturan operasi. |
| `data.candidates[].gender` | string (male, female, other, unknown) | Ya | gender — field kandidat; lihat aturan operasi. |
| `data.candidates[].matchReason` | string | Ya | MRN masked sesuai role/purpose. |
| `data.candidates[].identityStatus` | string (unverified, verified, conflict) | Ya | Status identitas lokal, bukan IHS. |
| `data.candidates[].canonicalId` | string / uuid | Opsional/kondisional | UUID internal, bukan NIK/IHS. |
| `data.conflict` | boolean | Ya | conflict — field kandidat; lihat aturan operasi. |
| `data.overflow` | boolean | Ya | conflict — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "candidates": [
      {
        "id": "30000000-0000-4000-8000-000000000001",
        "mrnMasked": "MRN-***001",
        "nameMasked": "Pasien D***",
        "gender": "female",
        "matchReason": "demographic_candidate",
        "identityStatus": "unverified",
        "birthYear": 2000
      }
    ],
    "conflict": false,
    "overflow": false
  },
  "meta": {
    "traceId": "demo-securesearchpatients"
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
| 422 | NIK_INVALID | Periksa input/aturan. |
| 422 | SEARCH_CRITERIA_REQUIRED | Periksa input/aturan. |
