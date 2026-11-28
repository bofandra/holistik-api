# guardian — Patient/MPI

[Indeks](README.md) · DRAFT · Base /api/v1. 

## GET `/patients/{id}/contacts` — holistikListPatientContacts

Permission: patient.contact.read.

Business rules: List scoped, nama pihak ketiga/nilai masked; emergency bukan wali atau payer.

Data model: patient.patient_contact, patient.patient_guardian. Event/ETL: GuardianAuthorityChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-04 | B04/M01,M21 | FR-061/008 | FHIR Patient.contact/RelatedPerson kondisional | BPJS Internal | Akreditasi PKP1#04, PKP2#01 | EA Identity/consent. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Pasien lain tidak terlihat
- nomor masked
- empty list 200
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
| `data[].contactNameMasked` | string | Opsional/kondisional | MRN masked sesuai role/purpose. |
| `data[].relationshipCode` | string | Opsional/kondisional | MRN masked sesuai role/purpose. |
| `data[].contactRole` | string (self, emergency, escort, financial_responsible) | Ya | contactRole — field kandidat; lihat aturan operasi. |
| `data[].channelType` | string (phone, email, other) | Ya | channelType — field kandidat; lihat aturan operasi. |
| `data[].valueMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data[].priority` | integer | Opsional/kondisional | birthYear — field kandidat; lihat aturan operasi. |
| `data[].status` | string (active, inactive) | Ya | Lifecycle server-owned. |
| `data[].version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": [
    {
      "id": "30000000-0000-4000-8000-000000000001",
      "patientId": "30000000-0000-4000-8000-000000000001",
      "contactRole": "emergency",
      "channelType": "other",
      "valueMasked": "***DEMO",
      "status": "active",
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-listpatientcontacts"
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

## POST `/patients/{id}/contacts` — holistikCreatePatientContact

Permission: patient.contact.write.

Business rules: Nama/hubungan kondisional pihak ketiga; encrypt value; normalize channel. Emergency bukan consent atau akses RME; priority positif kandidat.

Data model: patient.patient_contact, patient.patient_guardian. Event/ETL: GuardianAuthorityChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-04 | B04/M01,M21 | FR-061/008 | FHIR Patient.contact/RelatedPerson kondisional | BPJS Internal | Akreditasi PKP1#04, PKP2#01 | EA Identity/consent. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Emergency bukan wali
- output masked
- merged memerlukan canonical flow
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
| `contactName` | string | Opsional/kondisional | contactName — aturan pada endpoint. |
| `relationshipCode` | string | Opsional/kondisional | relationshipCode — aturan pada endpoint. |
| `contactRole` | string (self, emergency, escort, financial_responsible) | Ya | contactRole — aturan pada endpoint. |
| `channelType` | string (phone, email, other) | Ya | channelType — aturan pada endpoint. |
| `value` | string | Ya | value — aturan pada endpoint. |
| `priority` | integer | Opsional/kondisional | priority — aturan pada endpoint. |

```json
{
  "contactRole": "emergency",
  "channelType": "other",
  "value": "SYNTHETIC-ONLY",
  "contactName": "Kontak Demo",
  "relationshipCode": "family"
}
```

### Response 201

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data.id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.patientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.contactNameMasked` | string | Opsional/kondisional | MRN masked sesuai role/purpose. |
| `data.relationshipCode` | string | Opsional/kondisional | MRN masked sesuai role/purpose. |
| `data.contactRole` | string (self, emergency, escort, financial_responsible) | Ya | contactRole — field kandidat; lihat aturan operasi. |
| `data.channelType` | string (phone, email, other) | Ya | channelType — field kandidat; lihat aturan operasi. |
| `data.valueMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data.priority` | integer | Opsional/kondisional | birthYear — field kandidat; lihat aturan operasi. |
| `data.status` | string (active, inactive) | Ya | Lifecycle server-owned. |
| `data.version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "id": "30000000-0000-4000-8000-000000000001",
    "patientId": "30000000-0000-4000-8000-000000000001",
    "contactRole": "emergency",
    "channelType": "other",
    "valueMasked": "***DEMO",
    "status": "active",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createpatientcontact"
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
| 422 | INVALID_CONTACT | Periksa input/aturan. |
| 409 | PATIENT_NOT_ACTIVE | Tahan mutasi, review konflik. |
| 409 | IDEMPOTENCY_CONFLICT | Tahan mutasi, review konflik. |

---

## PATCH `/patients/{id}/contacts/{contactId}` — holistikUpdatePatientContact

Permission: patient.contact.write.

Business rules: If-Match contact; reason + perubahan; contact milik pasien sama. No authority escalation; null/clear belum freeze.

Data model: patient.patient_contact, patient.patient_guardian. Event/ETL: GuardianAuthorityChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-04 | B04/M01,M21 | FR-061/008 | FHIR Patient.contact/RelatedPerson kondisional | BPJS Internal | Akreditasi PKP1#04, PKP2#01 | EA Identity/consent. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Cross-patient ditolak
- stale tidak mutasi
- contact tidak ubah authority
- Permission/scope invalid → 401/403/404 tanpa efek samping.
- Stale/hilang version ditolak sebelum mutasi; 412/428 usulan.

DTO dan error code kandidat; belum freeze.

### Parameter

| Nama | Lokasi | Wajib | Tipe |
|---|---|---|---|
| id | path | Ya | string |
| contactId | path | Ya | string |
| If-Match | header | Ya | string |

### Request body

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `contactName` | string | Opsional/kondisional | contactName — aturan pada endpoint. |
| `relationshipCode` | string | Opsional/kondisional | relationshipCode — aturan pada endpoint. |
| `contactRole` | string (self, emergency, escort, financial_responsible) | Opsional/kondisional | contactRole — aturan pada endpoint. |
| `channelType` | string (phone, email, other) | Opsional/kondisional | channelType — aturan pada endpoint. |
| `value` | string | Opsional/kondisional | value — aturan pada endpoint. |
| `priority` | integer | Opsional/kondisional | priority — aturan pada endpoint. |
| `reason` | string | Ya | Alasan tindakan, minimisasi PII. |

```json
{
  "reason": "Alasan sintetis",
  "priority": 2
}
```

### Response 200

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data.id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.patientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.contactNameMasked` | string | Opsional/kondisional | MRN masked sesuai role/purpose. |
| `data.relationshipCode` | string | Opsional/kondisional | MRN masked sesuai role/purpose. |
| `data.contactRole` | string (self, emergency, escort, financial_responsible) | Ya | contactRole — field kandidat; lihat aturan operasi. |
| `data.channelType` | string (phone, email, other) | Ya | channelType — field kandidat; lihat aturan operasi. |
| `data.valueMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data.priority` | integer | Opsional/kondisional | birthYear — field kandidat; lihat aturan operasi. |
| `data.status` | string (active, inactive) | Ya | Lifecycle server-owned. |
| `data.version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "id": "30000000-0000-4000-8000-000000000001",
    "patientId": "30000000-0000-4000-8000-000000000001",
    "contactRole": "emergency",
    "channelType": "other",
    "valueMasked": "***DEMO",
    "status": "active",
    "version": 1
  },
  "meta": {
    "traceId": "demo-updatepatientcontact"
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
| 404 | CONTACT_NOT_FOUND | Tolak tanpa membocorkan record. |
| 422 | INVALID_CONTACT | Periksa input/aturan. |

---

## POST `/patients/{id}/guardians` — holistikCreatePatientGuardian

Permission: patient.guardian.write.

Business rules: Draft; contact same patient; encrypt identity; evidence conditional; interval eksklusif; konflik wali eskalasi; draft bukan authority.

Data model: patient.patient_contact, patient.patient_guardian. Event/ETL: GuardianAuthorityChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-04 | B04/M01,M21 | FR-061/008 | FHIR Patient.contact/RelatedPerson kondisional | BPJS Internal | Akreditasi PKP1#04, PKP2#01 | EA Identity/consent. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Draft tidak memberi hak
- contact pasien lain ditolak
- identitas wali masked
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
| `guardianName` | string | Ya | guardianName — aturan pada endpoint. |
| `relationshipCode` | string | Ya | relationshipCode — aturan pada endpoint. |
| `contactId` | string / uuid | Opsional/kondisional | contactId — aturan pada endpoint. |
| `identityValue` | string | Opsional/kondisional | identityValue — aturan pada endpoint. |
| `authorityBasis` | string | Ya | authorityBasis — aturan pada endpoint. |
| `authorityScope` | string | Ya | Lingkup kewenangan, bukan blanket consent. |
| `evidenceFileId` | string / uuid | Opsional/kondisional | evidenceFileId — aturan pada endpoint. |
| `validFrom` | string / date-time | Ya | validFrom — aturan pada endpoint. |
| `validTo` | string / date-time | Opsional/kondisional | Akhir eksklusif. |

```json
{
  "guardianName": "Wali Demo",
  "relationshipCode": "parent",
  "authorityBasis": "document_review",
  "authorityScope": "consent",
  "validFrom": "2026-12-01T00:00:00Z",
  "contactId": "30000000-0000-4000-8000-000000000004"
}
```

### Response 201

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data.id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.patientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.guardianNameMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data.relationshipCode` | string | Ya | MRN masked sesuai role/purpose. |
| `data.contactId` | string / uuid | Opsional/kondisional | UUID internal, bukan NIK/IHS. |
| `data.authorityBasis` | string | Ya | MRN masked sesuai role/purpose. |
| `data.authorityScope` | string | Ya | MRN masked sesuai role/purpose. |
| `data.validFrom` | string / date-time | Ya | effectiveFrom — field kandidat; lihat aturan operasi. |
| `data.validTo` | string / date-time | Opsional/kondisional | effectiveFrom — field kandidat; lihat aturan operasi. |
| `data.status` | string (draft, verified, active, revoked, inactive) | Ya | Lifecycle server-owned. |
| `data.verifiedAt` | string / date-time | Opsional/kondisional | effectiveFrom — field kandidat; lihat aturan operasi. |
| `data.version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "id": "30000000-0000-4000-8000-000000000001",
    "patientId": "30000000-0000-4000-8000-000000000001",
    "guardianNameMasked": "Wali D***",
    "relationshipCode": "parent",
    "authorityBasis": "document_review",
    "authorityScope": "consent",
    "validFrom": "2026-12-01T00:00:00Z",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createpatientguardian"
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
| 422 | INVALID_AUTHORITY_PERIOD | Periksa input/aturan. |
| 404 | CONTACT_NOT_FOUND | Tolak tanpa membocorkan record. |
| 409 | IDEMPOTENCY_CONFLICT | Tahan mutasi, review konflik. |

---

## POST `/patients/{id}/guardians/{guardianId}/verify` — holistikVerifyGuardian

Permission: patient.guardian.verify.

Business rules: Cek evidence/period; reviewer server. Enum decision usulan, rejected transition belum freeze. Verified bukan blanket consent; cek scope/period saat P11.

Data model: patient.patient_contact, patient.patient_guardian. Event/ETL: GuardianAuthorityChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-04 | B04/M01,M21 | FR-061/008 | FHIR Patient.contact/RelatedPerson kondisional | BPJS Internal | Akreditasi PKP1#04, PKP2#01 | EA Identity/consent. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Bukti wajib tidak ada ditolak
- di luar periode tidak berwenang
- konflik tidak auto-select
- Permission/scope invalid → 401/403/404 tanpa efek samping.
- Replay identik tidak menggandakan efek; payload berbeda → 409.
- Stale/hilang version ditolak sebelum mutasi; 412/428 usulan.

DTO dan error code kandidat; belum freeze.

### Parameter

| Nama | Lokasi | Wajib | Tipe |
|---|---|---|---|
| id | path | Ya | string |
| guardianId | path | Ya | string |
| Idempotency-Key | header | Ya | string |
| If-Match | header | Ya | string |

### Request body

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `decision` | string (verified, rejected) | Ya | decision — aturan pada endpoint. |
| `reason` | string | Ya | Alasan tindakan, minimisasi PII. |

```json
{
  "decision": "verified",
  "reason": "Alasan sintetis"
}
```

### Response 200

| Field | Tipe | Wajib | Makna |
|---|---|---|---|
| `data.id` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.patientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.guardianNameMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data.relationshipCode` | string | Ya | MRN masked sesuai role/purpose. |
| `data.contactId` | string / uuid | Opsional/kondisional | UUID internal, bukan NIK/IHS. |
| `data.authorityBasis` | string | Ya | MRN masked sesuai role/purpose. |
| `data.authorityScope` | string | Ya | MRN masked sesuai role/purpose. |
| `data.validFrom` | string / date-time | Ya | effectiveFrom — field kandidat; lihat aturan operasi. |
| `data.validTo` | string / date-time | Opsional/kondisional | effectiveFrom — field kandidat; lihat aturan operasi. |
| `data.status` | string (draft, verified, active, revoked, inactive) | Ya | Lifecycle server-owned. |
| `data.verifiedAt` | string / date-time | Opsional/kondisional | effectiveFrom — field kandidat; lihat aturan operasi. |
| `data.version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "id": "30000000-0000-4000-8000-000000000001",
    "patientId": "30000000-0000-4000-8000-000000000001",
    "guardianNameMasked": "Wali D***",
    "relationshipCode": "parent",
    "authorityBasis": "document_review",
    "authorityScope": "consent",
    "validFrom": "2026-12-01T00:00:00Z",
    "status": "verified",
    "version": 1
  },
  "meta": {
    "traceId": "demo-verifyguardian"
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
| 422 | EVIDENCE_REQUIRED | Periksa input/aturan. |
| 409 | AUTHORITY_CONFLICT | Tahan mutasi, review konflik. |
| 409 | INVALID_GUARDIAN_STATE | Tahan mutasi, review konflik. |
| 409 | IDEMPOTENCY_CONFLICT | Tahan mutasi, review konflik. |

---

## POST `/patients/{id}/guardians/{guardianId}/revoke` — holistikRevokeGuardian

Permission: patient.guardian.verify.

Business rules: Revocation menurut SOP, audit/event; tidak delete atau membatalkan consent historis otomatis. Future-effective DTO belum freeze.

Data model: patient.patient_contact, patient.patient_guardian. Event/ETL: GuardianAuthorityChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-04 | B04/M01,M21 | FR-061/008 | FHIR Patient.contact/RelatedPerson kondisional | BPJS Internal | Akreditasi PKP1#04, PKP2#01 | EA Identity/consent. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Revoked tidak memberi consent baru
- consent historis tetap
- replay tidak menggandakan event
- Permission/scope invalid → 401/403/404 tanpa efek samping.
- Replay identik tidak menggandakan efek; payload berbeda → 409.
- Stale/hilang version ditolak sebelum mutasi; 412/428 usulan.

DTO dan error code kandidat; belum freeze.

### Parameter

| Nama | Lokasi | Wajib | Tipe |
|---|---|---|---|
| id | path | Ya | string |
| guardianId | path | Ya | string |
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
| `data.patientId` | string / uuid | Ya | UUID internal, bukan NIK/IHS. |
| `data.guardianNameMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data.relationshipCode` | string | Ya | MRN masked sesuai role/purpose. |
| `data.contactId` | string / uuid | Opsional/kondisional | UUID internal, bukan NIK/IHS. |
| `data.authorityBasis` | string | Ya | MRN masked sesuai role/purpose. |
| `data.authorityScope` | string | Ya | MRN masked sesuai role/purpose. |
| `data.validFrom` | string / date-time | Ya | effectiveFrom — field kandidat; lihat aturan operasi. |
| `data.validTo` | string / date-time | Opsional/kondisional | effectiveFrom — field kandidat; lihat aturan operasi. |
| `data.status` | string (draft, verified, active, revoked, inactive) | Ya | Lifecycle server-owned. |
| `data.verifiedAt` | string / date-time | Opsional/kondisional | effectiveFrom — field kandidat; lihat aturan operasi. |
| `data.version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": {
    "id": "30000000-0000-4000-8000-000000000001",
    "patientId": "30000000-0000-4000-8000-000000000001",
    "guardianNameMasked": "Wali D***",
    "relationshipCode": "parent",
    "authorityBasis": "document_review",
    "authorityScope": "consent",
    "validFrom": "2026-12-01T00:00:00Z",
    "status": "revoked",
    "version": 1
  },
  "meta": {
    "traceId": "demo-revokeguardian"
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
| 409 | INVALID_GUARDIAN_STATE | Tahan mutasi, review konflik. |
| 409 | IDEMPOTENCY_CONFLICT | Tahan mutasi, review konflik. |

---

## GET `/patients/{id}/guardians` — holistikListGuardians

Permission: patient.guardian.read.

Business rules: Status, scope, expiry; full identity/evidence tidak default. Draft/expired bukan aktif; P11 terpisah.

Data model: patient.patient_contact, patient.patient_guardian. Event/ETL: GuardianAuthorityChanged; audit redacted/outbox atomik bila relevan; no-store, no raw PII/token. Read-only tidak mengubah domain.

Traceability: TR-03-04 | B04/M01,M21 | FR-061/008 | FHIR Patient.contact/RelatedPerson kondisional | BPJS Internal | Akreditasi PKP1#04, PKP2#01 | EA Identity/consent. Evidence GAP; EP # indeks internal.

Acceptance belum dieksekusi:
- Expired tidak berhak baru
- bukti privat tidak muncul
- scope pasien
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
| `data[].guardianNameMasked` | string | Ya | MRN masked sesuai role/purpose. |
| `data[].relationshipCode` | string | Ya | MRN masked sesuai role/purpose. |
| `data[].contactId` | string / uuid | Opsional/kondisional | UUID internal, bukan NIK/IHS. |
| `data[].authorityBasis` | string | Ya | MRN masked sesuai role/purpose. |
| `data[].authorityScope` | string | Ya | MRN masked sesuai role/purpose. |
| `data[].validFrom` | string / date-time | Ya | effectiveFrom — field kandidat; lihat aturan operasi. |
| `data[].validTo` | string / date-time | Opsional/kondisional | effectiveFrom — field kandidat; lihat aturan operasi. |
| `data[].status` | string (draft, verified, active, revoked, inactive) | Ya | Lifecycle server-owned. |
| `data[].verifiedAt` | string / date-time | Opsional/kondisional | effectiveFrom — field kandidat; lihat aturan operasi. |
| `data[].version` | integer | Ya | birthYear — field kandidat; lihat aturan operasi. |
| meta.traceId | string | Ya | Korelasi aman. |


```json
{
  "data": [
    {
      "id": "30000000-0000-4000-8000-000000000001",
      "patientId": "30000000-0000-4000-8000-000000000001",
      "guardianNameMasked": "Wali D***",
      "relationshipCode": "parent",
      "authorityBasis": "document_review",
      "authorityScope": "consent",
      "validFrom": "2026-12-01T00:00:00Z",
      "status": "draft",
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-listguardians"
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
