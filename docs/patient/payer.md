# payer — Patient/MPI

[Indeks](README.md) · DRAFT · Base /api/v1. 

## POST `/patients/{id}/payer-identifiers` — holistikCreatePatientPayerIdentifier

Permission: patient.payer.write.

Business rules: Payer aktif scoped; encrypt/token authorized; partner format belum freeze. Bukan eligibility dan tidak PCare. Konflik ownership review.

Data model: patient.patient_payer_identifier, billing.payer. Event/ETL: ETL-P06; PatientPayerIdentifierChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-06 | B09/M14,M01 | FR-027/064/067 | FHIR Coverage bukan default | BPJS Identifier bukan eligibility | Akreditasi PKP3#01, PKP1 | EA Payer/adapter. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Inactive ditolak
- output masked
- tidak membuat eligible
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
| `payerId` | string / uuid | Ya | payerId — aturan pada endpoint. |
| `memberNumber` | string | Ya | memberNumber — aturan pada endpoint. |
| `source` | string | Ya | source — aturan pada endpoint. |

```json
{
  "payerId": "30000000-0000-4000-8000-000000000008",
  "memberNumber": "SYNTHETIC-NONREAL",
  "source": "self_report"
}
```

### Response 201

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data.id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.patientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.payerId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.memberNumberMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data.source` | string | Ya | MRN masked sesuai role/purpose. |
| `data.status` | string (active, inactive, conflict) | Ya | Lifecycle server-owned. |
| `data.verifiedAt` | string / date-time | Opsional/kondisional | effectiveFrom — field kandidat; lihat aturan operasi. |
| `data.version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "id": "30000000-0000-4000-8000-000000000001",
    "patientId": "30000000-0000-4000-8000-000000000001",
    "payerId": "30000000-0000-4000-8000-000000000008",
    "memberNumberMasked": "***DEMO",
    "source": "self_report",
    "status": "active",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createpatientpayeridentifier"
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
| 409 | PAYER_NOT_ACTIVE | Tahan mutasi, review konflik. |
| 409 | PAYER_IDENTIFIER_CONFLICT | Tahan mutasi, review konflik. |
| 409 | IDEMPOTENCY_CONFLICT | Tahan mutasi, review konflik. |

---

## GET `/patients/{id}/payer-identifiers` — holistikListPatientPayerIdentifiers

Permission: patient.payer.read.

Business rules: Masked list per patient, bukan eligibility; coverage registrasi terpisah, no invented partner DTO.

Data model: patient.patient_payer_identifier, billing.payer. Event/ETL: ETL-P06; PatientPayerIdentifierChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-06 | B09/M14,M01 | FR-027/064/067 | FHIR Coverage bukan default | BPJS Identifier bukan eligibility | Akreditasi PKP3#01, PKP1 | EA Payer/adapter. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Cross-tenant ditolak
- active bukan eligible
- GET tanpa remote verify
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
| `data[].id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data[].patientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data[].payerId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data[].memberNumberMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data[].source` | string | Ya | MRN masked sesuai role/purpose. |
| `data[].status` | string (active, inactive, conflict) | Ya | Lifecycle server-owned. |
| `data[].verifiedAt` | string / date-time | Opsional/kondisional | effectiveFrom — field kandidat; lihat aturan operasi. |
| `data[].version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": [
    {
      "id": "30000000-0000-4000-8000-000000000001",
      "patientId": "30000000-0000-4000-8000-000000000001",
      "payerId": "30000000-0000-4000-8000-000000000008",
      "memberNumberMasked": "***DEMO",
      "source": "self_report",
      "status": "active",
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-listpatientpayeridentifiers"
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
