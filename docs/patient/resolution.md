# resolution — Patient/MPI

[Indeks](README.md) · DRAFT · Base /api/v1. 

## POST `/patients/{id}/identity-resolutions` — holistikRequestPatientIdentityResolution

Permission: integration.patient.resolve.

Business rules: Server reads identity/version dan environment config, no NIK/URL dari body. No-NIK exact nama/DOB tepat/gender sesuai profil, partial/estimated tidak dipalsukan. Newborn ibu dan urutan lahir dari sumber sah; twin berbeda. 202 queued bukan IHS; national create terpisah, ambiguous timeout reconcile.

Data model: patient.patient_identity_resolution, integration.external_reference. Event/ETL: ETL-P05; PatientIdentityResolved; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-05 | W11/M21,M01 | FR-032/004/079 | FHIR Patient IHS lookup per environment | BPJS Mapping terpisah | Akreditasi PKP12#03, PKP3#01 | EA Adapter/outbox. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- DOB parsial ditolak exact tanpa blok lokal
- 202 bukan verified
- twin berbeda ID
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
| `targetSystem` | string (SATUSEHAT) | Ya | targetSystem — aturan pada endpoint. |
| `method` | string (nik, demographic, newborn) | Ya | method — aturan pada endpoint. |

```json
{
  "targetSystem": "SATUSEHAT",
  "method": "demographic"
}
```

### Response 202

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data.id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.patientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.targetSystem` | string (SATUSEHAT) | Ya | targetSystem — field kandidat; lihat aturan operasi. |
| `data.environment` | string (sandbox, production) | Ya | environment — field kandidat; lihat aturan operasi. |
| `data.method` | string (nik, demographic, newborn) | Ya | method — field kandidat; lihat aturan operasi. |
| `data.status` | string (queued, searching, not_found, ambiguous, verified, conflict, failed) | Ya | Lifecycle server-owned. |
| `data.patientVersion` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| `data.candidateRefs` | array | Opsional/kondisional | candidateRefs — field kandidat; lihat aturan operasi. |
| `data.candidateRefs[].candidateRef` | string | Ya | MRN masked sesuai role/purpose. |
| `data.candidateRefs[].displayMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data.safeErrorCode` | string | Opsional/kondisional | MRN masked sesuai role/purpose. |
| `data.externalReferenceId` | string / uuid | Opsional/kondisional | UUID internal, bukan NIK/IHS. |
| `data.version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "id": "30000000-0000-4000-8000-000000000001",
    "patientId": "30000000-0000-4000-8000-000000000001",
    "targetSystem": "SATUSEHAT",
    "environment": "sandbox",
    "method": "demographic",
    "status": "queued",
    "patientVersion": 1,
    "version": 1
  },
  "meta": {
    "traceId": "demo-requestpatientidentityresolution"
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
| 422 | INSUFFICIENT_IDENTITY_DATA | Periksa input/aturan. |
| 409 | PATIENT_NOT_ACTIVE | Tahan mutasi, review konflik. |
| 422 | ADAPTER_NOT_CONFIGURED | Periksa input/aturan. |
| 409 | IDEMPOTENCY_CONFLICT | Tahan mutasi, review konflik. |

---

## GET `/patients/{id}/identity-resolutions/{resolutionId}` — holistikGetPatientIdentityResolution

Permission: integration.patient.read.

Business rules: Candidate ref opaque hasil lookup aktual; TTL/binding belum freeze. Tidak expose raw remote/IHS default. Not_found bukan izin create nasional.

Data model: patient.patient_identity_resolution, integration.external_reference. Event/ETL: ETL-P05; PatientIdentityResolved; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-05 | W11/M21,M01 | FR-032/004/079 | FHIR Patient IHS lookup per environment | BPJS Mapping terpisah | Akreditasi PKP12#03, PKP3#01 | EA Adapter/outbox. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Cross-patient ditolak
- ambiguous tetap ambiguous
- no raw remote
- Permission/scope invalid → 401/403/404 tanpa efek samping.

DTO dan error code kandidat; belum freeze.

### Parameter

| Nama | Lokasi | Wajib | Tipe |
|---|---|---|---|
| id | path | Ya | string |
| resolutionId | path | Ya | string |

### Request body

Tidak ada body.

### Response 200

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data.id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.patientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.targetSystem` | string (SATUSEHAT) | Ya | targetSystem — field kandidat; lihat aturan operasi. |
| `data.environment` | string (sandbox, production) | Ya | environment — field kandidat; lihat aturan operasi. |
| `data.method` | string (nik, demographic, newborn) | Ya | method — field kandidat; lihat aturan operasi. |
| `data.status` | string (queued, searching, not_found, ambiguous, verified, conflict, failed) | Ya | Lifecycle server-owned. |
| `data.patientVersion` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| `data.candidateRefs` | array | Opsional/kondisional | candidateRefs — field kandidat; lihat aturan operasi. |
| `data.candidateRefs[].candidateRef` | string | Ya | MRN masked sesuai role/purpose. |
| `data.candidateRefs[].displayMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data.safeErrorCode` | string | Opsional/kondisional | MRN masked sesuai role/purpose. |
| `data.externalReferenceId` | string / uuid | Opsional/kondisional | UUID internal, bukan NIK/IHS. |
| `data.version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "id": "30000000-0000-4000-8000-000000000001",
    "patientId": "30000000-0000-4000-8000-000000000001",
    "targetSystem": "SATUSEHAT",
    "environment": "sandbox",
    "method": "demographic",
    "status": "ambiguous",
    "patientVersion": 1,
    "version": 1,
    "candidateRefs": [
      {
        "candidateRef": "synthetic-nonusable-ref",
        "displayMasked": "Kandidat D***"
      }
    ]
  },
  "meta": {
    "traceId": "demo-getpatientidentityresolution"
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
| 404 | RESOLUTION_NOT_FOUND | Tolak tanpa membocorkan record. |

---

## POST `/patients/{id}/identity-resolutions/{resolutionId}/confirm` — holistikConfirmPatientIdentity

Permission: integration.patient.review.

Business rules: If-Match resolution + patient version saat lookup. Kandidat aktual expiry/scope sah. Unique verified canonical mapping per org/env/type; konflik IHS review, no manual IHS atau overwrite demografi. Uncertain tetap ambiguous/conflict; mapping/event/audit atomik.

Data model: patient.patient_identity_resolution, integration.external_reference. Event/ETL: ETL-P05; PatientIdentityResolved; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-05 | W11/M21,M01 | FR-032/004/079 | FHIR Patient IHS lookup per environment | BPJS Mapping terpisah | Akreditasi PKP12#03, PKP3#01 | EA Adapter/outbox. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Demografi berubah blok confirm
- candidate palsu ditolak
- konflik masuk review
- Permission/scope invalid → 401/403/404 tanpa efek samping.
- Replay identik tidak menggandakan efek; payload berbeda → 409.
- Stale/hilang version ditolak sebelum mutasi; 412/428 usulan.

DTO dan error code kandidat; belum freeze.

### Parameter

| Nama | Lokasi | Wajib | Tipe |
|---|---|---|---|
| id | path | Ya | string |
| resolutionId | path | Ya | string |
| Idempotency-Key | header | Ya | string |
| If-Match | header | Ya | string |

### Request body

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `candidateRef` | string | Ya | Opaque ref aktual, scope/TTL belum freeze. |
| `reason` | string | Ya | Alasan tindakan, minimisasi PII. |

```json
{
  "candidateRef": "synthetic-nonusable-ref",
  "reason": "Alasan sintetis"
}
```

### Response 200

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data.id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.patientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.targetSystem` | string (SATUSEHAT) | Ya | targetSystem — field kandidat; lihat aturan operasi. |
| `data.environment` | string (sandbox, production) | Ya | environment — field kandidat; lihat aturan operasi. |
| `data.method` | string (nik, demographic, newborn) | Ya | method — field kandidat; lihat aturan operasi. |
| `data.status` | string (queued, searching, not_found, ambiguous, verified, conflict, failed) | Ya | Lifecycle server-owned. |
| `data.patientVersion` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| `data.candidateRefs` | array | Opsional/kondisional | candidateRefs — field kandidat; lihat aturan operasi. |
| `data.candidateRefs[].candidateRef` | string | Ya | MRN masked sesuai role/purpose. |
| `data.candidateRefs[].displayMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data.safeErrorCode` | string | Opsional/kondisional | MRN masked sesuai role/purpose. |
| `data.externalReferenceId` | string / uuid | Opsional/kondisional | UUID internal, bukan NIK/IHS. |
| `data.version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "id": "30000000-0000-4000-8000-000000000001",
    "patientId": "30000000-0000-4000-8000-000000000001",
    "targetSystem": "SATUSEHAT",
    "environment": "sandbox",
    "method": "demographic",
    "status": "verified",
    "patientVersion": 1,
    "version": 3,
    "externalReferenceId": "30000000-0000-4000-8000-000000000012"
  },
  "meta": {
    "traceId": "demo-confirmpatientidentity"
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
| 409 | STALE_PATIENT_VERSION | Tahan mutasi, review konflik. |
| 422 | CANDIDATE_INVALID | Periksa input/aturan. |
| 409 | IHS_CONFLICT | Tahan mutasi, review konflik. |
| 409 | IDEMPOTENCY_CONFLICT | Tahan mutasi, review konflik. |
