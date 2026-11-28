# merge — Patient/MPI

[Indeks](README.md) · DRAFT · Base /api/v1. 

## GET `/patient-match-reviews` — holistikListPatientMatchReviews

Permission: patient.mpi.review.

Business rules: Queue scoped; filter kandidat. Score bukan putusan otomatis; no raw evidence.

Data model: patient.patient_match_review, patient.patient_alias. Event/ETL: ETL-P04; PatientAliasChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-03 | B03/M01,M05 | FR-004/042/067/074 | FHIR Konflik IHS direview; bukan merge nasional | BPJS Konflik peserta direview | Akreditasi PKP12#01/#03, PMKP2#01 | EA MPI/audit. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Tenant lain tidak tampil
- empty page 200
- filter valid
- Permission/scope invalid → 401/403/404 tanpa efek samping.

DTO dan error code kandidat; belum freeze.

### Parameter

| Nama | Lokasi | Wajib | Tipe |
|---|---|---|---|
| status | query | Tidak | string |
| from | query | Tidak | string |
| to | query | Tidak | string |
| cursor | query | Tidak | string |
| limit | query | Tidak | integer |

### Request body

Tidak ada body.

### Response 200

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data[].id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data[].sourcePatientId` | string / uuid | Opsional/kondisional | UUID internal, bukan NIK/IHS. |
| `data[].targetPatientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data[].sourceVersion` | integer | Opsional/kondisional | birthYear — field kandidat; lihat aturan operasi. |
| `data[].targetVersion` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| `data[].decision` | string (same_person, distinct, insufficient) | Opsional/kondisional | decision — field kandidat; lihat aturan operasi. |
| `data[].status` | string (requested, reviewed, approved, rejected, applied) | Ya | Lifecycle server-owned. |
| `data[].version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |
| meta.nextCursor | string/null | Opsional | Cursor opaque. |

```json
{
  "data": [
    {
      "id": "30000000-0000-4000-8000-000000000001",
      "targetPatientId": "30000000-0000-4000-8000-000000000002",
      "targetVersion": 1,
      "status": "requested",
      "version": 1,
      "sourcePatientId": "30000000-0000-4000-8000-000000000001",
      "sourceVersion": 1
    }
  ],
  "meta": {
    "traceId": "demo-listpatientmatchreviews",
    "nextCursor": null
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
| 422 | INVALID_FILTER | Periksa input/aturan. |

---

## POST `/patient-match-reviews` — holistikRequestPatientMatchReview

Permission: patient.mpi.review.

Business rules: Capture versions server; source opsional pre-create. Token P02 binding belum freeze. Source=target ditolak; bukti privat wajib saat merge apply menurut Doc38.

Data model: patient.patient_match_review, patient.patient_alias. Event/ETL: ETL-P04; PatientAliasChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-03 | B03/M01,M05 | FR-004/042/067/074 | FHIR Konflik IHS direview; bukan merge nasional | BPJS Konflik peserta direview | Akreditasi PKP12#01/#03, PMKP2#01 | EA MPI/audit. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Self ditolak
- version capture server
- pre-create tidak membuat pasien
- Permission/scope invalid → 401/403/404 tanpa efek samping.
- Replay identik tidak menggandakan efek; payload berbeda → 409.

DTO dan error code kandidat; belum freeze.

### Parameter

| Nama | Lokasi | Wajib | Tipe |
|---|---|---|---|
| Idempotency-Key | header | Ya | string |

### Request body

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `sourcePatientId` | string / uuid | Opsional/kondisional | sourcePatientId — aturan pada endpoint. |
| `targetPatientId` | string / uuid | Ya | targetPatientId — aturan pada endpoint. |
| `reason` | string | Ya | Alasan tindakan, minimisasi PII. |
| `evidenceFileId` | string / uuid | Opsional/kondisional | evidenceFileId — aturan pada endpoint. |

```json
{
  "targetPatientId": "30000000-0000-4000-8000-000000000002",
  "reason": "Alasan sintetis",
  "sourcePatientId": "30000000-0000-4000-8000-000000000001",
  "evidenceFileId": "30000000-0000-4000-8000-000000000021"
}
```

### Response 201

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data.id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.sourcePatientId` | string / uuid | Opsional/kondisional | UUID internal, bukan NIK/IHS. |
| `data.targetPatientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.sourceVersion` | integer | Opsional/kondisional | birthYear — field kandidat; lihat aturan operasi. |
| `data.targetVersion` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| `data.decision` | string (same_person, distinct, insufficient) | Opsional/kondisional | decision — field kandidat; lihat aturan operasi. |
| `data.status` | string (requested, reviewed, approved, rejected, applied) | Ya | Lifecycle server-owned. |
| `data.version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "id": "30000000-0000-4000-8000-000000000001",
    "targetPatientId": "30000000-0000-4000-8000-000000000002",
    "targetVersion": 1,
    "status": "requested",
    "version": 1,
    "sourcePatientId": "30000000-0000-4000-8000-000000000001",
    "sourceVersion": 1
  },
  "meta": {
    "traceId": "demo-requestpatientmatchreview"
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
| 422 | MATCH_SELF | Periksa input/aturan. |
| 409 | REVIEW_ALREADY_EXISTS | Tahan mutasi, review konflik. |
| 409 | IDEMPOTENCY_CONFLICT | Tahan mutasi, review konflik. |

---

## POST `/patient-match-reviews/{id}/decide` — holistikDecidePatientMatch

Permission: patient.mpi.review.

Business rules: same_person/distinct/insufficient berdasarkan bukti; review bukan apply; insufficient tidak memberi hak merge.

Data model: patient.patient_match_review, patient.patient_alias. Event/ETL: ETL-P04; PatientAliasChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-03 | B03/M01,M05 | FR-004/042/067/074 | FHIR Konflik IHS direview; bukan merge nasional | BPJS Konflik peserta direview | Akreditasi PKP12#01/#03, PMKP2#01 | EA MPI/audit. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Insufficient tidak merge
- stale ditolak
- decide tidak mutasi pasien
- Permission/scope invalid → 401/403/404 tanpa efek samping.
- Replay identik tidak menggandakan efek; payload berbeda → 409.
- Stale/hilang version ditolak sebelum mutasi; 412/428 usulan.

DTO dan error code kandidat; belum freeze.

### Parameter

| Nama | Lokasi | Wajib | Tipe |
|---|---|---|---|
| id | path | Ya | string |
| Idempotency-Key | header | Ya | string |
| If-Match | header | Ya | string |

### Request body

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `decision` | string (same_person, distinct, insufficient) | Ya | decision — aturan pada endpoint. |
| `reason` | string | Ya | Alasan tindakan, minimisasi PII. |
| `evidenceFileId` | string / uuid | Opsional/kondisional | evidenceFileId — aturan pada endpoint. |

```json
{
  "decision": "same_person",
  "reason": "Alasan sintetis"
}
```

### Response 200

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data.id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.sourcePatientId` | string / uuid | Opsional/kondisional | UUID internal, bukan NIK/IHS. |
| `data.targetPatientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.sourceVersion` | integer | Opsional/kondisional | birthYear — field kandidat; lihat aturan operasi. |
| `data.targetVersion` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| `data.decision` | string (same_person, distinct, insufficient) | Opsional/kondisional | decision — field kandidat; lihat aturan operasi. |
| `data.status` | string (requested, reviewed, approved, rejected, applied) | Ya | Lifecycle server-owned. |
| `data.version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "id": "30000000-0000-4000-8000-000000000001",
    "targetPatientId": "30000000-0000-4000-8000-000000000002",
    "targetVersion": 1,
    "status": "reviewed",
    "version": 2,
    "sourcePatientId": "30000000-0000-4000-8000-000000000001",
    "sourceVersion": 1,
    "decision": "same_person"
  },
  "meta": {
    "traceId": "demo-decidepatientmatch"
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
| 409 | INVALID_REVIEW_STATE | Tahan mutasi, review konflik. |
| 409 | IDEMPOTENCY_CONFLICT | Tahan mutasi, review konflik. |

---

## POST `/patient-match-reviews/{id}/approve` — holistikApprovePatientMatch

Permission: patient.mpi.approve.

Business rules: Maker-checker approver berbeda requester; versi dan bukti. Distinct hanya alur P02 token terikat, bukan bypass; approval bukan apply.

Data model: patient.patient_match_review, patient.patient_alias. Event/ETL: ETL-P04; PatientAliasChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-03 | B03/M01,M05 | FR-004/042/067/074 | FHIR Konflik IHS direview; bukan merge nasional | BPJS Konflik peserta direview | Akreditasi PKP12#01/#03, PMKP2#01 | EA MPI/audit. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Self approval ditolak
- approval tidak membuat alias
- distinct tidak dapat apply
- Permission/scope invalid → 401/403/404 tanpa efek samping.
- Replay identik tidak menggandakan efek; payload berbeda → 409.
- Stale/hilang version ditolak sebelum mutasi; 412/428 usulan.

DTO dan error code kandidat; belum freeze.

### Parameter

| Nama | Lokasi | Wajib | Tipe |
|---|---|---|---|
| id | path | Ya | string |
| Idempotency-Key | header | Ya | string |
| If-Match | header | Ya | string |

### Request body

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `reason` | string | Ya | Alasan tindakan, minimisasi PII. |

```json
{
  "reason": "Alasan sintetis"
}
```

### Response 200

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data.id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.sourcePatientId` | string / uuid | Opsional/kondisional | UUID internal, bukan NIK/IHS. |
| `data.targetPatientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.sourceVersion` | integer | Opsional/kondisional | birthYear — field kandidat; lihat aturan operasi. |
| `data.targetVersion` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| `data.decision` | string (same_person, distinct, insufficient) | Opsional/kondisional | decision — field kandidat; lihat aturan operasi. |
| `data.status` | string (requested, reviewed, approved, rejected, applied) | Ya | Lifecycle server-owned. |
| `data.version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "id": "30000000-0000-4000-8000-000000000001",
    "targetPatientId": "30000000-0000-4000-8000-000000000002",
    "targetVersion": 1,
    "status": "approved",
    "version": 3,
    "sourcePatientId": "30000000-0000-4000-8000-000000000001",
    "sourceVersion": 1,
    "decision": "same_person"
  },
  "meta": {
    "traceId": "demo-approvepatientmatch"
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
| 403 | MAKER_CHECKER_REQUIRED | Tolak tanpa membocorkan record. |
| 422 | EVIDENCE_REQUIRED | Periksa input/aturan. |
| 409 | INVALID_REVIEW_STATE | Tahan mutasi, review konflik. |
| 409 | IDEMPOTENCY_CONFLICT | Tahan mutasi, review konflik. |

---

## POST `/patient-match-reviews/{id}/apply` — holistikApplyPatientAlias

Permission: patient.mpi.apply.

Business rules: Body reason usulan. Approved same_person dua pasien lokal. Lock deterministik; cek captured versions, open encounter, konflik NIK/IHS/BPJS/clinical facts dan evidence. Depth-one kandidat, no cycle, target bukan alias source, blok target inbound alias untuk merge berikutnya. Source merged + alias/audit/outbox atomik. Tidak rewrite signed records, resep, encounter/fakta; MRN lama resolve. New care canonical; unmerge belum tersedia.

Data model: patient.patient_match_review, patient.patient_alias. Event/ETL: ETL-P04; PatientAliasChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-03 | B03/M01,M05 | FR-004/042/067/074 | FHIR Konflik IHS direview; bukan merge nasional | BPJS Konflik peserta direview | Akreditasi PKP12#01/#03, PMKP2#01 | EA MPI/audit. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Concurrent apply maksimal satu alias
- open encounter/konflik ditolak
- signed history original
- failure rollback
- Permission/scope invalid → 401/403/404 tanpa efek samping.
- Replay identik tidak menggandakan efek; payload berbeda → 409.
- Stale/hilang version ditolak sebelum mutasi; 412/428 usulan.

DTO dan error code kandidat; belum freeze.

### Parameter

| Nama | Lokasi | Wajib | Tipe |
|---|---|---|---|
| id | path | Ya | string |
| Idempotency-Key | header | Ya | string |
| If-Match | header | Ya | string |

### Request body

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `reason` | string | Ya | Alasan tindakan, minimisasi PII. |

```json
{
  "reason": "Alasan sintetis"
}
```

### Response 200

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data.id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.sourcePatientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.targetPatientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.reviewId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.status` | string (active, revoked) | Ya | Lifecycle server-owned. |
| `data.effectiveFrom` | string / date-time | Ya | effectiveFrom — field kandidat; lihat aturan operasi. |
| `data.sourceVersion` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| `data.targetVersion` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "id": "30000000-0000-4000-8000-000000000001",
    "sourcePatientId": "30000000-0000-4000-8000-000000000001",
    "targetPatientId": "30000000-0000-4000-8000-000000000002",
    "reviewId": "30000000-0000-4000-8000-000000000003",
    "status": "active",
    "effectiveFrom": "2026-12-01T00:00:00Z",
    "sourceVersion": 1,
    "targetVersion": 1
  },
  "meta": {
    "traceId": "demo-applypatientalias"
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
| 409 | ACTIVE_ENCOUNTER_EXISTS | Tahan mutasi, review konflik. |
| 409 | ALIAS_CYCLE | Tahan mutasi, review konflik. |
| 409 | IDENTITY_CONFLICT | Tahan mutasi, review konflik. |
| 409 | STALE_MATCH_PLAN | Tahan mutasi, review konflik. |
| 409 | INVALID_REVIEW_STATE | Tahan mutasi, review konflik. |
| 409 | IDEMPOTENCY_CONFLICT | Tahan mutasi, review konflik. |

---

## GET `/patients/{id}/identity-history` — holistikGetPatientIdentityHistory

Permission: patient.mpi.read.

Business rules: Audit chronology redacted; cursor kandidat. No raw before/after, evidence, clinical note. Unmerge belum ada.

Data model: patient.patient_match_review, patient.patient_alias. Event/ETL: ETL-P04; PatientAliasChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-03 | B03/M01,M05 | FR-004/042/067/074 | FHIR Konflik IHS direview; bukan merge nasional | BPJS Konflik peserta direview | Akreditasi PKP12#01/#03, PMKP2#01 | EA MPI/audit. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Histori original tersedia
- role salah ditolak
- no raw NIK
- Permission/scope invalid → 401/403/404 tanpa efek samping.

DTO dan error code kandidat; belum freeze.

### Parameter

| Nama | Lokasi | Wajib | Tipe |
|---|---|---|---|
| id | path | Ya | string |
| cursor | query | Tidak | string |
| limit | query | Tidak | integer |

### Request body

Tidak ada body.

### Response 200

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data[].eventType` | string | Ya | MRN masked sesuai role/purpose. |
| `data[].occurredAt` | string / date-time | Ya | effectiveFrom — field kandidat; lihat aturan operasi. |
| `data[].sourceVersion` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| `data[].outcome` | string | Ya | MRN masked sesuai role/purpose. |
| meta.traceId | string | Ya | Korelasi aman. |
| meta.nextCursor | string/null | Opsional | Cursor opaque. |

```json
{
  "data": [
    {
      "eventType": "PatientAliasChanged",
      "occurredAt": "2026-12-01T00:00:00Z",
      "sourceVersion": 1,
      "outcome": "applied"
    }
  ],
  "meta": {
    "traceId": "demo-getpatientidentityhistory",
    "nextCursor": null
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
