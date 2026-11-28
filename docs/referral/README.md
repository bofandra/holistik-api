# Referral extension v0.14.0-draft

42 operasi Doc21 (38 sebelumnya + 4 review/action). P13 baseline ID dipertahankan, DTO kandidat. [OpenAPI](../../openapi/referral-extension.json) | [Registry](../../openapi/referral-catalog.json) | [Postman](../../postman/referral-extension.postman_collection.json).

## Batas domain

Mitra aktif bukan kapasitas real-time; daftar jejaring lokal bukan kandidat nasional. Rujukan draft → issue signed → komunikasi aktual → transition → close berdasarkan bukti dan follow-up. Delivery ACK bukan acceptance klinis; source Encounter dapat selesai secara independen menurut P15. Reuse consent/escalation/followup dari Visit/Clinical; tidak membuat penerima Encounter di sistem pengirim. Pemeriksaan luar tidak berarti LIS/RIS/PACS internal.

| Method | Path | Operation ID |
|---|---|---|
| GET | `/referral-partners` | holistikListReferralPartners |
| POST | `/referral-partners` | holistikCreateReferralPartner |
| PATCH | `/referral-partners/{id}` | holistikUpdateReferralPartner |
| POST | `/referral-partners/{id}/verify` | holistikVerifyReferralPartner |
| POST | `/referral-partners/{id}/activate` | holistikActivateReferralPartner |
| POST | `/referral-partners/{id}/suspend` | holistikSuspendReferralPartner |
| POST | `/referral-partners/{id}/capabilities` | holistikCreatePartnerCapability |
| POST | `/referral-partners/{id}/agreements` | holistikCreatePartnerAgreement |
| POST | `/referral-partner-agreements/{id}/publish` | holistikPublishPartnerAgreement |
| POST | `/referrals` | createReferral |
| GET | `/referrals/{id}` | getReferral |
| GET | `/encounters/{id}/referrals` | holistikListEncounterReferrals |
| PATCH | `/referrals/{id}` | holistikUpdateReferralDraft |
| POST | `/referrals/{id}/issue` | holistikIssueReferral |
| POST | `/referrals/{id}/communications` | holistikRecordReferralCommunication |
| POST | `/referrals/{id}/transitions` | holistikTransitionReferral |
| POST | `/referrals/{id}/revisions` | holistikReviseReferral |
| POST | `/referrals/{id}/close` | holistikCloseReferral |
| POST | `/referrals/{id}/candidate-sessions` | holistikCreateReferralCandidateSession |
| GET | `/referrals/{id}/candidate-sessions/{sessionId}` | holistikGetReferralCandidateSession |
| POST | `/referral-candidate-sessions/{id}/criteria-responses` | holistikSubmitReferralCriteria |
| GET | `/referral-candidate-sessions/{id}/candidates` | holistikListReferralCandidates |
| POST | `/referral-candidate-sessions/{id}/select` | holistikSelectReferralCandidate |
| POST | `/referrals/{id}/deliveries` | holistikQueueReferralDelivery |
| GET | `/referrals/{id}/deliveries` | holistikListReferralDeliveries |
| POST | `/referrals/{id}/exam-requests` | holistikCreateExternalExamRequest |
| POST | `/external-exam-requests/{id}/order` | holistikOrderExternalExam |
| GET | `/referrals/{id}/exam-requests` | holistikListExternalExamRequests |
| POST | `/clinical/files/upload-intents` | holistikCreateClinicalFileUploadIntent |
| POST | `/clinical/files/{id}/finalize` | holistikFinalizeClinicalFileUpload |
| GET | `/clinical/files/{id}/status` | holistikGetClinicalFileStatus |
| POST | `/referrals/{id}/external-results` | recordExternalResultProposed |
| POST | `/external-results/{id}/verify-identity` | holistikVerifyExternalResultIdentity |
| GET | `/referrals/{id}/external-results` | holistikListExternalResults |
| GET | `/external-results/{id}/document` | holistikAccessExternalResultDocument |
| POST | `/external-results/{id}/revisions` | holistikReviseExternalResult |
| POST | `/external-results/{id}/transcriptions` | holistikRecordExternalResultTranscription |
| POST | `/external-result-items/{id}/verify` | holistikVerifyExternalResultItem |
| POST | `/external-results/{id}/reviews` | holistikReviewExternalResult |
| POST | `/external-result-reviews/{id}/sign` | holistikSignExternalResultReview |
| GET | `/external-results/{id}/reviews` | holistikListExternalResultReviews |
| POST | `/external-results/{id}/actions` | holistikRecordExternalResultAction |

### holistikListReferralPartners

`GET /referral-partners` → 200. Izin: referral.partner.read. Default active/effective at asOf; filters capability, status, search scoped; local network is not real-time national candidate/availability.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Scoped read only.

Trace Doc19/20/21/38/39 TR-07-01; A08/F16 M05/M21; FR-014/035/003; Organization/Location/HealthcareService references conditional; BPJS facility/poli code per contract; PKP11#01/#05, TKK4 candidate; EA MDM/referral; UAT-R01. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, filter and masking correct. Default active/effective at asOf; filters capability, status, search scoped; local network is not real-time national candidate/availability.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "id": "63000000-0000-4000-8000-000000000001",
      "partnerCode": "DEMO-PARTNER",
      "partnerName": "Fasilitas Contoh",
      "partnerType": "hospital",
      "networkType": "contracted",
      "timezone": "Asia/Jakarta",
      "status": "active",
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-referral",
    "nextCursor": null
  }
}
```

### holistikCreateReferralPartner

`POST /referral-partners` → 201. Izin: referral.partner.manage. Unique stable partnerCode per org; verified contacts/region reference and valid IANA timezone; local ID not remote IHS; draft only.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Idempotency, applicable Encounter/aggregate lock, exact version guard, audit/outbox atomic.

Trace Doc19/20/21/38/39 TR-07-01; A08/F16 M05/M21; FR-014/035/003; Organization/Location/HealthcareService references conditional; BPJS facility/poli code per contract; PKP11#01/#05, TKK4 candidate; EA MDM/referral; UAT-R01. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, retry no duplicate, stale/state conflict, preserve history and rollback. Unique stable partnerCode per org; verified contacts/region reference and valid IANA timezone; local ID not remote IHS; draft only.

Request example:
```json
{
  "partnerCode": "DEMO-PARTNER",
  "partnerName": "Fasilitas Contoh",
  "partnerType": "hospital",
  "networkType": "contracted",
  "timezone": "Asia/Jakarta"
}
```

Response example:
```json
{
  "data": {
    "id": "63000000-0000-4000-8000-000000000002",
    "partnerCode": "DEMO-PARTNER",
    "partnerName": "Fasilitas Contoh",
    "partnerType": "hospital",
    "networkType": "contracted",
    "timezone": "Asia/Jakarta",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-referral"
  }
}
```

### holistikUpdateReferralPartner

`PATCH /referral-partners/{id}` → 200. Izin: referral.partner.manage. Draft or controlled revision; changes nonempty, reason, preserve historic snapshot; no silent active changes or remote mapping from FE.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Idempotency, applicable Encounter/aggregate lock, exact version guard, audit/outbox atomic.

Trace Doc19/20/21/38/39 TR-07-01; A08/F16 M05/M21; FR-014/035/003; Organization/Location/HealthcareService references conditional; BPJS facility/poli code per contract; PKP11#01/#05, TKK4 candidate; EA MDM/referral; UAT-R01. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, retry no duplicate, stale/state conflict, preserve history and rollback. Draft or controlled revision; changes nonempty, reason, preserve historic snapshot; no silent active changes or remote mapping from FE.

Request example:
```json
{
  "reason": "Alasan sintetis",
  "changes": {
    "partnerName": "Fasilitas Contoh Revisi"
  }
}
```

Response example:
```json
{
  "data": {
    "id": "63000000-0000-4000-8000-000000000003",
    "partnerCode": "DEMO-PARTNER",
    "partnerName": "Fasilitas Contoh",
    "partnerType": "hospital",
    "networkType": "contracted",
    "timezone": "Asia/Jakarta",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-referral"
  }
}
```

### holistikVerifyReferralPartner

`POST /referral-partners/{id}/verify` → 200. Izin: referral.partner.approve. Verified actual evidence and authorized reviewer; remote identifier validated through mapping authority, not arbitrary client ID. DTO evidence shape candidate.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Idempotency, applicable Encounter/aggregate lock, exact version guard, audit/outbox atomic.

Trace Doc19/20/21/38/39 TR-07-01; A08/F16 M05/M21; FR-014/035/003; Organization/Location/HealthcareService references conditional; BPJS facility/poli code per contract; PKP11#01/#05, TKK4 candidate; EA MDM/referral; UAT-R01. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, retry no duplicate, stale/state conflict, preserve history and rollback. Verified actual evidence and authorized reviewer; remote identifier validated through mapping authority, not arbitrary client ID. DTO evidence shape candidate.

Request example:
```json
{
  "evidenceFileId": "63000000-0000-4000-8000-000000000004",
  "verifiedReference": "DEMO-EVIDENCE"
}
```

Response example:
```json
{
  "data": {
    "id": "63000000-0000-4000-8000-000000000005",
    "partnerCode": "DEMO-PARTNER",
    "partnerName": "Fasilitas Contoh",
    "partnerType": "hospital",
    "networkType": "contracted",
    "timezone": "Asia/Jakarta",
    "status": "verified",
    "version": 1
  },
  "meta": {
    "traceId": "demo-referral"
  }
}
```

### holistikActivateReferralPartner

`POST /referral-partners/{id}/activate` → 200. Izin: referral.partner.approve. Require verified partner and applicable active capabilities/contract, noncontracted/public policy distinct; no availability promise.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Idempotency, applicable Encounter/aggregate lock, exact version guard, audit/outbox atomic.

Trace Doc19/20/21/38/39 TR-07-01; A08/F16 M05/M21; FR-014/035/003; Organization/Location/HealthcareService references conditional; BPJS facility/poli code per contract; PKP11#01/#05, TKK4 candidate; EA MDM/referral; UAT-R01. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, retry no duplicate, stale/state conflict, preserve history and rollback. Require verified partner and applicable active capabilities/contract, noncontracted/public policy distinct; no availability promise.

Request example:
```json
{
  "effectiveFrom": "2026-11-29T02:00:00Z"
}
```

Response example:
```json
{
  "data": {
    "id": "63000000-0000-4000-8000-000000000006",
    "partnerCode": "DEMO-PARTNER",
    "partnerName": "Fasilitas Contoh",
    "partnerType": "hospital",
    "networkType": "contracted",
    "timezone": "Asia/Jakarta",
    "status": "active",
    "version": 1
  },
  "meta": {
    "traceId": "demo-referral"
  }
}
```

### holistikSuspendReferralPartner

`POST /referral-partners/{id}/suspend` → 200. Izin: referral.partner.approve. No destructive delete; block new use per policy, preserve issued referral and existing follow-up.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Idempotency, applicable Encounter/aggregate lock, exact version guard, audit/outbox atomic.

Trace Doc19/20/21/38/39 TR-07-01; A08/F16 M05/M21; FR-014/035/003; Organization/Location/HealthcareService references conditional; BPJS facility/poli code per contract; PKP11#01/#05, TKK4 candidate; EA MDM/referral; UAT-R01. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, retry no duplicate, stale/state conflict, preserve history and rollback. No destructive delete; block new use per policy, preserve issued referral and existing follow-up.

Request example:
```json
{
  "reason": "Alasan sintetis"
}
```

Response example:
```json
{
  "data": {
    "id": "63000000-0000-4000-8000-000000000007",
    "partnerCode": "DEMO-PARTNER",
    "partnerName": "Fasilitas Contoh",
    "partnerType": "hospital",
    "networkType": "contracted",
    "timezone": "Asia/Jakarta",
    "status": "suspended",
    "version": 1
  },
  "meta": {
    "traceId": "demo-referral"
  }
}
```

### holistikCreatePartnerCapability

`POST /referral-partners/{id}/capabilities` → 201. Izin: referral.partner.manage. Same-org partner, valid concept/period, no overlap where policy requires; active status not bed/slot capacity; approval lifecycle still open.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Idempotency, applicable Encounter/aggregate lock, exact version guard, audit/outbox atomic.

Trace Doc19/20/21/38/39 TR-07-01; A08/F16 M05/M21; FR-014/035/003; Organization/Location/HealthcareService references conditional; BPJS facility/poli code per contract; PKP11#01/#05, TKK4 candidate; EA MDM/referral; UAT-R01. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, retry no duplicate, stale/state conflict, preserve history and rollback. Same-org partner, valid concept/period, no overlap where policy requires; active status not bed/slot capacity; approval lifecycle still open.

Request example:
```json
{
  "capabilityCode": "DEMO-CAP",
  "capabilityDisplay": "Contoh sintetis",
  "capabilityType": "patient_referral",
  "effectiveFrom": "2026-11-29T02:00:00Z"
}
```

Response example:
```json
{
  "data": {
    "id": "63000000-0000-4000-8000-000000000008",
    "partnerId": "63000000-0000-4000-8000-000000000009",
    "capabilityCode": "DEMO-CAP",
    "capabilityDisplay": "Contoh sintetis",
    "capabilityType": "patient_referral",
    "effectiveFrom": "2026-11-29T02:00:00Z",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-referral"
  }
}
```

### holistikCreatePartnerAgreement

`POST /referral-partners/{id}/agreements` → 201. Izin: referral.partner.manage. Draft, scope and legal data-sharing basis per approved policy; valid period and channel; no automatic transmission.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Idempotency, applicable Encounter/aggregate lock, exact version guard, audit/outbox atomic.

Trace Doc19/20/21/38/39 TR-07-01; A08/F16 M05/M21; FR-014/035/003; Organization/Location/HealthcareService references conditional; BPJS facility/poli code per contract; PKP11#01/#05, TKK4 candidate; EA MDM/referral; UAT-R01. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, retry no duplicate, stale/state conflict, preserve history and rollback. Draft, scope and legal data-sharing basis per approved policy; valid period and channel; no automatic transmission.

Request example:
```json
{
  "agreementNo": "DEMO-AGR",
  "agreementType": "Contoh sintetis",
  "scopeText": "Contoh sintetis",
  "channelCode": "Contoh sintetis",
  "effectiveFrom": "2026-11-29T02:00:00Z"
}
```

Response example:
```json
{
  "data": {
    "id": "63000000-0000-4000-8000-000000000010",
    "partnerId": "63000000-0000-4000-8000-000000000011",
    "agreementNo": "DEMO-AGR",
    "agreementType": "Contoh sintetis",
    "scopeText": "Contoh sintetis",
    "channelCode": "Contoh sintetis",
    "effectiveFrom": "2026-11-29T02:00:00Z",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-referral"
  }
}
```

### holistikPublishPartnerAgreement

`POST /referral-partner-agreements/{id}/publish` → 200. Izin: referral.partner.approve. Authorized approval; check scope/effective period overlap under lock; preserve older version; F16 evaluation same partner ID.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Idempotency, applicable Encounter/aggregate lock, exact version guard, audit/outbox atomic.

Trace Doc19/20/21/38/39 TR-07-01; A08/F16 M05/M21; FR-014/035/003; Organization/Location/HealthcareService references conditional; BPJS facility/poli code per contract; PKP11#01/#05, TKK4 candidate; EA MDM/referral; UAT-R01. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, retry no duplicate, stale/state conflict, preserve history and rollback. Authorized approval; check scope/effective period overlap under lock; preserve older version; F16 evaluation same partner ID.

Request example:
```json
{
  "approvalEvidenceRef": "63000000-0000-4000-8000-000000000012"
}
```

Response example:
```json
{
  "data": {
    "id": "63000000-0000-4000-8000-000000000013",
    "partnerId": "63000000-0000-4000-8000-000000000014",
    "agreementNo": "DEMO-AGR",
    "agreementType": "Contoh sintetis",
    "scopeText": "Contoh sintetis",
    "channelCode": "Contoh sintetis",
    "effectiveFrom": "2026-11-29T02:00:00Z",
    "status": "active",
    "version": 1
  },
  "meta": {
    "traceId": "demo-referral"
  }
}
```

### createReferral

`POST /referrals` → 201. Izin: referral.create. P13 baseline ID retained; DTO candidate. Derive patient from source Encounter, verify owner, exact source refs, signed evidence where required, disclosure basis and consent; target optional in draft; no automatic send or invented diagnosis.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Idempotency, applicable Encounter/aggregate lock, exact version guard, audit/outbox atomic.

Trace Doc19/20/21/38/39 TR-07-02; C18 M05/M02; FR-014/035/067/074; Task/Bundle ServiceRequest/CarePlan only approved RJ profile; BPJS referral conditional; PKP11#01–03 candidate; EA referral/clinical; UAT-R02. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, retry no duplicate, stale/state conflict, preserve history and rollback. P13 baseline ID retained; DTO candidate. Derive patient from source Encounter, verify owner, exact source refs, signed evidence where required, disclosure basis and consent; target optional in draft; no automatic send or invented diagnosis.

Request example:
```json
{
  "sourceEncounterId": "63000000-0000-4000-8000-000000000015",
  "referralType": "patient_referral",
  "ownerPractitionerId": "63000000-0000-4000-8000-000000000016",
  "reasonText": "Contoh sintetis",
  "urgencyCode": "routine",
  "diagnosisRefs": [],
  "sourceRefs": [
    {
      "kind": "clinical_note",
      "id": "63000000-0000-4000-8000-000000000021",
      "version": 1
    }
  ],
  "disclosureBasisCode": "demo-approved-basis"
}
```

Response example:
```json
{
  "data": {
    "id": "63000000-0000-4000-8000-000000000017",
    "sourceEncounterId": "63000000-0000-4000-8000-000000000018",
    "patientId": "63000000-0000-4000-8000-000000000019",
    "referralNumber": "REF-DEMO-001",
    "referralType": "patient_referral",
    "ownerPractitionerId": "63000000-0000-4000-8000-000000000020",
    "reasonText": "Contoh sintetis",
    "urgencyCode": "routine",
    "diagnosisRefs": [],
    "sourceRefs": [],
    "disclosureBasisCode": "demo-approved-basis",
    "status": "draft",
    "revisionNo": 1,
    "deliveryState": "not_requested",
    "resultState": "pending",
    "version": 1
  },
  "meta": {
    "traceId": "demo-referral"
  }
}
```

### getReferral

`GET /referrals/{id}` → 200. Izin: referral.read. OperationId candidate per Doc21; local status, remote delivery, result and follow-up distinct. Purpose and scope checked.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Scoped read only.

Trace Doc19/20/21/38/39 TR-07-02; C18 M05/M02; FR-014/035/067/074; Task/Bundle ServiceRequest/CarePlan only approved RJ profile; BPJS referral conditional; PKP11#01–03 candidate; EA referral/clinical; UAT-R02. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, filter and masking correct. OperationId candidate per Doc21; local status, remote delivery, result and follow-up distinct. Purpose and scope checked.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "id": "63000000-0000-4000-8000-000000000022",
    "sourceEncounterId": "63000000-0000-4000-8000-000000000023",
    "patientId": "63000000-0000-4000-8000-000000000024",
    "referralNumber": "REF-DEMO-001",
    "referralType": "patient_referral",
    "ownerPractitionerId": "63000000-0000-4000-8000-000000000025",
    "reasonText": "Contoh sintetis",
    "urgencyCode": "routine",
    "diagnosisRefs": [],
    "sourceRefs": [],
    "disclosureBasisCode": "demo-approved-basis",
    "status": "draft",
    "revisionNo": 1,
    "deliveryState": "not_requested",
    "resultState": "pending",
    "version": 1
  },
  "meta": {
    "traceId": "demo-referral"
  }
}
```

### holistikListEncounterReferrals

`GET /encounters/{id}/referrals` → 200. Izin: referral.read. Source encounter scoped; list lifecycle and owner, no assumption accepted from delivery.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Scoped read only.

Trace Doc19/20/21/38/39 TR-07-02; C18 M05/M02; FR-014/035/067/074; Task/Bundle ServiceRequest/CarePlan only approved RJ profile; BPJS referral conditional; PKP11#01–03 candidate; EA referral/clinical; UAT-R02. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, filter and masking correct. Source encounter scoped; list lifecycle and owner, no assumption accepted from delivery.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "id": "63000000-0000-4000-8000-000000000026",
      "sourceEncounterId": "63000000-0000-4000-8000-000000000027",
      "patientId": "63000000-0000-4000-8000-000000000028",
      "referralNumber": "REF-DEMO-001",
      "referralType": "patient_referral",
      "ownerPractitionerId": "63000000-0000-4000-8000-000000000029",
      "reasonText": "Contoh sintetis",
      "urgencyCode": "routine",
      "diagnosisRefs": [],
      "sourceRefs": [],
      "disclosureBasisCode": "demo-approved-basis",
      "status": "draft",
      "revisionNo": 1,
      "deliveryState": "not_requested",
      "resultState": "pending",
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-referral",
    "nextCursor": null
  }
}
```

### holistikUpdateReferralDraft

`PATCH /referrals/{id}` → 200. Izin: referral.create. Draft only, nonempty changes, source/patient immutable, validate resulting context; after issue target change needs revision.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Idempotency, applicable Encounter/aggregate lock, exact version guard, audit/outbox atomic.

Trace Doc19/20/21/38/39 TR-07-02; C18 M05/M02; FR-014/035/067/074; Task/Bundle ServiceRequest/CarePlan only approved RJ profile; BPJS referral conditional; PKP11#01–03 candidate; EA referral/clinical; UAT-R02. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, retry no duplicate, stale/state conflict, preserve history and rollback. Draft only, nonempty changes, source/patient immutable, validate resulting context; after issue target change needs revision.

Request example:
```json
{
  "reasonText": "Klarifikasi sintetis"
}
```

Response example:
```json
{
  "data": {
    "id": "63000000-0000-4000-8000-000000000030",
    "sourceEncounterId": "63000000-0000-4000-8000-000000000031",
    "patientId": "63000000-0000-4000-8000-000000000032",
    "referralNumber": "REF-DEMO-001",
    "referralType": "patient_referral",
    "ownerPractitionerId": "63000000-0000-4000-8000-000000000033",
    "reasonText": "Contoh sintetis",
    "urgencyCode": "routine",
    "diagnosisRefs": [],
    "sourceRefs": [],
    "disclosureBasisCode": "demo-approved-basis",
    "status": "draft",
    "revisionNo": 1,
    "deliveryState": "not_requested",
    "resultState": "pending",
    "version": 1
  },
  "meta": {
    "traceId": "demo-referral"
  }
}
```

### holistikIssueReferral

`POST /referrals/{id}/issue` → 200. Izin: referral.issue. Verify exact current revision and applicable partner/capability/agreement, disclosure and authorization; snapshot target and source, sign, create/reuse owned followup atomically; external TTE pending only if configured, not issued until verified; urgent care not blocked by eligibility/downtime.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Idempotency, applicable Encounter/aggregate lock, exact version guard, audit/outbox atomic.

Trace Doc19/20/21/38/39 TR-07-02; C18 M05/M02; FR-014/035/067/074; Task/Bundle ServiceRequest/CarePlan only approved RJ profile; BPJS referral conditional; PKP11#01–03 candidate; EA referral/clinical; UAT-R02. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, retry no duplicate, stale/state conflict, preserve history and rollback. Verify exact current revision and applicable partner/capability/agreement, disclosure and authorization; snapshot target and source, sign, create/reuse owned followup atomically; external TTE pending only if configured, not issued until verified; urgent care not blocked by eligibility/downtime.

Request example:
```json
{
  "templateId": "63000000-0000-4000-8000-000000000034",
  "expectedRevision": 1,
  "confirmation": true
}
```

Response example:
```json
{
  "data": {
    "id": "63000000-0000-4000-8000-000000000035",
    "sourceEncounterId": "63000000-0000-4000-8000-000000000036",
    "patientId": "63000000-0000-4000-8000-000000000037",
    "referralNumber": "REF-DEMO-001",
    "referralType": "patient_referral",
    "ownerPractitionerId": "63000000-0000-4000-8000-000000000038",
    "reasonText": "Contoh sintetis",
    "urgencyCode": "routine",
    "diagnosisRefs": [],
    "sourceRefs": [],
    "disclosureBasisCode": "demo-approved-basis",
    "status": "issued",
    "revisionNo": 1,
    "deliveryState": "not_requested",
    "resultState": "pending",
    "version": 1,
    "issuedAt": "2026-11-29T02:00:00Z",
    "signedDocumentFileId": "63000000-0000-4000-8000-000000000039",
    "followupTaskId": "63000000-0000-4000-8000-000000000040"
  },
  "meta": {
    "traceId": "demo-referral"
  }
}
```

### holistikRecordReferralCommunication

`POST /referrals/{id}/communications` → 201. Izin: referral.communicate. Actual contact, recipient and evidence where applicable; handover condition/urgency per SOP; authorized PHI channel; no status acceptance solely from transport ACK.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Idempotency, applicable Encounter/aggregate lock, exact version guard, audit/outbox atomic.

Trace Doc19/20/21/38/39 TR-07-03; C15/C18/C19 M02/M05; FR-014/074/012; handover/acceptance per use case; Task if profile; BPJS partner ACK distinct; PKP11#02/#03, PKP7#02 candidate; EA safety/care; UAT-R03. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, retry no duplicate, stale/state conflict, preserve history and rollback. Actual contact, recipient and evidence where applicable; handover condition/urgency per SOP; authorized PHI channel; no status acceptance solely from transport ACK.

Request example:
```json
{
  "channel": "phone",
  "direction": "outbound",
  "recipientRole": "Contoh sintetis",
  "contactedAt": "2026-11-29T02:00:00Z",
  "communicationOutcome": "attempted"
}
```

Response example:
```json
{
  "data": {
    "id": "63000000-0000-4000-8000-000000000043",
    "referralId": "63000000-0000-4000-8000-000000000044",
    "channel": "phone",
    "direction": "outbound",
    "recipientRole": "Contoh sintetis",
    "contactedAt": "2026-11-29T02:00:00Z",
    "communicationOutcome": "attempted",
    "version": 1
  },
  "meta": {
    "traceId": "demo-referral"
  }
}
```

### holistikTransitionReferral

`POST /referrals/{id}/transitions` → 200. Izin: referral.manage. Validate transition and real communication/evidence for sent/accept/decline, reason for cancel/decline; cancellation preserves history/results. Authenticated adapter feedback is separate. No billing gate for urgent handover.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Idempotency, applicable Encounter/aggregate lock, exact version guard, audit/outbox atomic.

Trace Doc19/20/21/38/39 TR-07-03; C15/C18/C19 M02/M05; FR-014/074/012; handover/acceptance per use case; Task if profile; BPJS partner ACK distinct; PKP11#02/#03, PKP7#02 candidate; EA safety/care; UAT-R03. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, retry no duplicate, stale/state conflict, preserve history and rollback. Validate transition and real communication/evidence for sent/accept/decline, reason for cancel/decline; cancellation preserves history/results. Authenticated adapter feedback is separate. No billing gate for urgent handover.

Request example:
```json
{
  "action": "accept",
  "effectiveAt": "2026-11-29T02:00:00Z",
  "communicationId": "63000000-0000-4000-8000-000000000049"
}
```

Response example:
```json
{
  "data": {
    "id": "63000000-0000-4000-8000-000000000045",
    "sourceEncounterId": "63000000-0000-4000-8000-000000000046",
    "patientId": "63000000-0000-4000-8000-000000000047",
    "referralNumber": "REF-DEMO-001",
    "referralType": "patient_referral",
    "ownerPractitionerId": "63000000-0000-4000-8000-000000000048",
    "reasonText": "Contoh sintetis",
    "urgencyCode": "routine",
    "diagnosisRefs": [],
    "sourceRefs": [],
    "disclosureBasisCode": "demo-approved-basis",
    "status": "accepted",
    "revisionNo": 1,
    "deliveryState": "not_requested",
    "resultState": "pending",
    "version": 1
  },
  "meta": {
    "traceId": "demo-referral"
  }
}
```

### holistikReviseReferral

`POST /referrals/{id}/revisions` → 201. Izin: referral.amend. New draft revision, reason and changes, signed prior immutable; current pointer/reissue and reconcile previous remote revision, no silent destination swap after acceptance.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Idempotency, applicable Encounter/aggregate lock, exact version guard, audit/outbox atomic.

Trace Doc19/20/21/38/39 TR-07-02; C18 M05/M02; FR-014/035/067/074; Task/Bundle ServiceRequest/CarePlan only approved RJ profile; BPJS referral conditional; PKP11#01–03 candidate; EA referral/clinical; UAT-R02. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, retry no duplicate, stale/state conflict, preserve history and rollback. New draft revision, reason and changes, signed prior immutable; current pointer/reissue and reconcile previous remote revision, no silent destination swap after acceptance.

Request example:
```json
{
  "reason": "Alasan sintetis",
  "changes": {
    "reasonText": "Klarifikasi sintetis"
  }
}
```

Response example:
```json
{
  "data": {
    "id": "63000000-0000-4000-8000-000000000050",
    "sourceEncounterId": "63000000-0000-4000-8000-000000000051",
    "patientId": "63000000-0000-4000-8000-000000000052",
    "referralNumber": "REF-DEMO-001",
    "referralType": "patient_referral",
    "ownerPractitionerId": "63000000-0000-4000-8000-000000000053",
    "reasonText": "Contoh sintetis",
    "urgencyCode": "routine",
    "diagnosisRefs": [],
    "sourceRefs": [],
    "disclosureBasisCode": "demo-approved-basis",
    "status": "draft",
    "revisionNo": 2,
    "deliveryState": "not_requested",
    "resultState": "pending",
    "version": 1
  },
  "meta": {
    "traceId": "demo-referral"
  }
}
```

### holistikCloseReferral

`POST /referrals/{id}/close` → 200. Izin: referral.close. Recheck applicable result review/action and followup owner under lock; legitimate no feedback closure explicit SOP/approval, not fake arrival/result; independent of source Encounter finished.

Server-derived org/user/practitioner, scope, clinical privilege, purpose, same-org FK, no-store, audit without raw PHI. Idempotency, applicable Encounter/aggregate lock, exact version guard, audit/outbox atomic.

Trace Doc19/20/21/38/39 TR-07-03; C15/C18/C19 M02/M05; FR-014/074/012; handover/acceptance per use case; Task if profile; BPJS partner ACK distinct; PKP11#02/#03, PKP7#02 candidate; EA safety/care; UAT-R03. EP candidate, evidence GAP. Acceptance not executed: scoped valid, cross-tenant denied, retry no duplicate, stale/state conflict, preserve history and rollback. Recheck applicable result review/action and followup owner under lock; legitimate no feedback closure explicit SOP/approval, not fake arrival/result; independent of source Encounter finished.

Request example:
```json
{
  "closureReason": "Contoh sintetis",
  "reviewRefs": [
    {
      "id": "63000000-0000-4000-8000-000000000058",
      "version": 1
    }
  ],
  "followupDisposition": "reviewed"
}
```

Response example:
```json
{
  "data": {
    "id": "63000000-0000-4000-8000-000000000054",
    "sourceEncounterId": "63000000-0000-4000-8000-000000000055",
    "patientId": "63000000-0000-4000-8000-000000000056",
    "referralNumber": "REF-DEMO-001",
    "referralType": "patient_referral",
    "ownerPractitionerId": "63000000-0000-4000-8000-000000000057",
    "reasonText": "Contoh sintetis",
    "urgencyCode": "routine",
    "diagnosisRefs": [],
    "sourceRefs": [],
    "disclosureBasisCode": "demo-approved-basis",
    "status": "completed",
    "revisionNo": 1,
    "deliveryState": "not_requested",
    "resultState": "pending",
    "version": 1
  },
  "meta": {
    "traceId": "demo-referral"
  }
}
```

## Freeze blockers

DTO P13 baseline dan ID getReferral; verification evidence DTO, partner capability activation workflow, effective agreements, signature intent retrieval/reuse, legal disclosure, actual communication evidence, emergency SOP, closure no-feedback approvals, exact FHIR/BPJS profile. Candidate orchestration and deliveries added below; external exam/P14 added in batch 3; review/action added in batch 4. No external call, no mock, no UAT.


## Batch 2 — candidate orchestration and delivery

Internal contract only. Public outpatient flow described in Doc20 is pre-criteria Task → candidate Task → Bundle ServiceRequest/CarePlan; actual Questionnaire/QuestionnaireResponse mapping, Task input/output/businessStatus and any explicit decision Task are profile-specific. Inpatient/emergency profiles are separate. No assumed remote endpoint, headers, BPJS strata, scores or eligibility. Approved server configuration selects target/environment/scopes; feature disabled otherwise. P26 retry uses shared registry when defined. delivery_item is sole delivery authority; referral_exchange is correlation, not second retry queue. Actual feedback authenticated and revision-bound. No external execution.

| Method | Path | Operation ID |
|---|---|---|
| POST | `/referrals/{id}/candidate-sessions` | holistikCreateReferralCandidateSession |
| GET | `/referrals/{id}/candidate-sessions/{sessionId}` | holistikGetReferralCandidateSession |
| POST | `/referral-candidate-sessions/{id}/criteria-responses` | holistikSubmitReferralCriteria |
| GET | `/referral-candidate-sessions/{id}/candidates` | holistikListReferralCandidates |
| POST | `/referral-candidate-sessions/{id}/select` | holistikSelectReferralCandidate |
| POST | `/referrals/{id}/deliveries` | holistikQueueReferralDelivery |
| GET | `/referrals/{id}/deliveries` | holistikListReferralDeliveries |

### holistikCreateReferralCandidateSession

`POST /referrals/{id}/candidate-sessions` → 202. Izin: referral.candidate.request. Approved profile and credential/contract only; verify source revision, actual IHS, diagnosis, disclosure and organization scope. Persist session and durable job before 202; queue pre-criteria Task only per approved adapter. No client URL, header, raw remote ID or invented response.

Server-derived org/actor, privilege/purpose, same-org and source context, no-store, safe audit. Idempotency, exact revision, lock, audit/outbox atomic. Adapter disabled until approved profile; 422 ADAPTER_NOT_CONFIGURED.

Trace Doc19/20/21/38/39 TR-07-02; C18 M05/M02; FR-014/035/067/074; Task pre-criteria/candidate, Questionnaire/QuestionnaireResponse where profile supports; BPJS conditional; PKP11#01–03 candidate; EA referral/clinical; UAT-R02. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, retry no duplicate; stale source, expiry, ambiguous response and missing mapping guarded. Approved profile and credential/contract only; verify source revision, actual IHS, diagnosis, disclosure and organization scope. Persist session and durable job before 202; queue pre-criteria Task only per approved adapter. No client URL, header, raw remote ID or invented response.

Request example:
```json
{
  "profileKey": "demo-profile-disabled",
  "sourceRevision": 1
}
```

Response example:
```json
{
  "data": {
    "sessionId": "64000000-0000-4000-8000-000000000001",
    "jobId": "64000000-0000-4000-8000-000000000002",
    "sessionStatus": "criteria_pending",
    "version": 1
  },
  "meta": {
    "traceId": "demo-candidate"
  }
}
```

### holistikGetReferralCandidateSession

`GET /referrals/{id}/candidate-sessions/{sessionId}` → 200. Izin: referral.read. Session must belong to referral; normalized criteria schema/version and safe error only, no raw partner payload. Pending is not received. Questionnaire reference only verified approved canonical/version; unsupported complex schema is gated, not flattened silently.

Server-derived org/actor, privilege/purpose, same-org and source context, no-store, safe audit. Scoped read only.

Trace Doc19/20/21/38/39 TR-07-02; C18 M05/M02; FR-014/035/067/074; Task pre-criteria/candidate, Questionnaire/QuestionnaireResponse where profile supports; BPJS conditional; PKP11#01–03 candidate; EA referral/clinical; UAT-R02. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, actual response provenance and masking. Session must belong to referral; normalized criteria schema/version and safe error only, no raw partner payload. Pending is not received. Questionnaire reference only verified approved canonical/version; unsupported complex schema is gated, not flattened silently.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "id": "64000000-0000-4000-8000-000000000003",
    "referralId": "64000000-0000-4000-8000-000000000004",
    "sourceRevision": 1,
    "profileKey": "demo-profile-disabled",
    "profileVersion": "demo-v1",
    "sessionStatus": "criteria_received",
    "criteriaFields": [
      {
        "linkId": "demo-question",
        "label": "Pertanyaan sintetis",
        "answerType": "boolean",
        "required": true,
        "repeats": false
      }
    ],
    "version": 1,
    "criteriaVersion": "demo-v1"
  },
  "meta": {
    "traceId": "demo-candidate"
  }
}
```

### holistikSubmitReferralCriteria

`POST /referral-candidate-sessions/{id}/criteria-responses` → 202. Izin: referral.candidate.request. Exact criteria/Questionnaire version and source revision; validate typed answer XOR, required/repeats, dependencies and permitted geography. Draft normalized DTO only supports listed primitive types; unsupported nested/repeating semantics need approved mapping before enabling. Persist response snapshot, queue candidate lookup; no invented answers.

Server-derived org/actor, privilege/purpose, same-org and source context, no-store, safe audit. Idempotency, exact revision, lock, audit/outbox atomic. Adapter disabled until approved profile; 422 ADAPTER_NOT_CONFIGURED.

Trace Doc19/20/21/38/39 TR-07-02; C18 M05/M02; FR-014/035/067/074; Task pre-criteria/candidate, Questionnaire/QuestionnaireResponse where profile supports; BPJS conditional; PKP11#01–03 candidate; EA referral/clinical; UAT-R02. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, retry no duplicate; stale source, expiry, ambiguous response and missing mapping guarded. Exact criteria/Questionnaire version and source revision; validate typed answer XOR, required/repeats, dependencies and permitted geography. Draft normalized DTO only supports listed primitive types; unsupported nested/repeating semantics need approved mapping before enabling. Persist response snapshot, queue candidate lookup; no invented answers.

Request example:
```json
{
  "answers": [
    {
      "linkId": "demo-question",
      "valueBoolean": true
    }
  ],
  "questionnaireVersion": "demo-v1"
}
```

Response example:
```json
{
  "data": {
    "sessionId": "64000000-0000-4000-8000-000000000005",
    "jobId": "64000000-0000-4000-8000-000000000006",
    "sessionStatus": "candidates_pending",
    "version": 1
  },
  "meta": {
    "traceId": "demo-candidate"
  }
}
```

### holistikListReferralCandidates

`GET /referral-candidate-sessions/{id}/candidates` → 200. Izin: referral.read. Only actual response of scoped session; missing optional rank/distance/travelTime/payerIndicator omitted. Unit and values preserved from provider, no availability guarantee. Expired results may be visible with expiry but cannot select.

Server-derived org/actor, privilege/purpose, same-org and source context, no-store, safe audit. Scoped read only.

Trace Doc19/20/21/38/39 TR-07-02; C18 M05/M02; FR-014/035/067/074; Task pre-criteria/candidate, Questionnaire/QuestionnaireResponse where profile supports; BPJS conditional; PKP11#01–03 candidate; EA referral/clinical; UAT-R02. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, actual response provenance and masking. Only actual response of scoped session; missing optional rank/distance/travelTime/payerIndicator omitted. Unit and values preserved from provider, no availability guarantee. Expired results may be visible with expiry but cannot select.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "id": "64000000-0000-4000-8000-000000000007",
      "sessionId": "64000000-0000-4000-8000-000000000008",
      "sourceTimestamp": "2026-11-29T02:00:00Z",
      "expiresAt": "2026-11-29T03:00:00Z",
      "externalOrganizationRef": "DEMO-ORG"
    }
  ],
  "meta": {
    "traceId": "demo-candidate",
    "nextCursor": null
  }
}
```

### holistikSelectReferralCandidate

`POST /referral-candidate-sessions/{id}/select` → 200. Izin: referral.candidate.select. Lock session and referral, compare expected version/source revision/expiry, verify candidate belongs to response and authorized local mapping; no auto-activate external org. Selection is not clinical acceptance. Persist selection and bind to referral revision or return conflict; signed target change requires revision; additional accept/reject Task only under explicit approved profile. No duplicate decision endpoint.

Server-derived org/actor, privilege/purpose, same-org and source context, no-store, safe audit. Idempotency, exact revision, lock, audit/outbox atomic. Adapter disabled until approved profile; 422 ADAPTER_NOT_CONFIGURED.

Trace Doc19/20/21/38/39 TR-07-02; C18 M05/M02; FR-014/035/067/074; Task pre-criteria/candidate, Questionnaire/QuestionnaireResponse where profile supports; BPJS conditional; PKP11#01–03 candidate; EA referral/clinical; UAT-R02. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, retry no duplicate; stale source, expiry, ambiguous response and missing mapping guarded. Lock session and referral, compare expected version/source revision/expiry, verify candidate belongs to response and authorized local mapping; no auto-activate external org. Selection is not clinical acceptance. Persist selection and bind to referral revision or return conflict; signed target change requires revision; additional accept/reject Task only under explicit approved profile. No duplicate decision endpoint.

Request example:
```json
{
  "candidateId": "64000000-0000-4000-8000-000000000009",
  "reason": "Pemilihan sintetis",
  "expectedSessionVersion": 1
}
```

Response example:
```json
{
  "data": {
    "sessionId": "64000000-0000-4000-8000-000000000010",
    "candidateId": "64000000-0000-4000-8000-000000000009",
    "sessionStatus": "selection_confirmed",
    "version": 1,
    "referralRevision": 1
  },
  "meta": {
    "traceId": "demo-candidate"
  }
}
```

### holistikQueueReferralDelivery

`POST /referrals/{id}/deliveries` → 202. Izin: integration.referral.send. Issued signed exact revision, target/profile approved, candidate dependency when applicable; no client remote URL/headers. Use shared delivery_item as sole delivery authority, transactional outbox and dependency DAG; no direct call from FE. ServiceRequest/CarePlan Bundle only per approved profile. 202 queued not ACK/acceptance. Ambiguous outcome reconcile before retry; no duplicate send.

Server-derived org/actor, privilege/purpose, same-org and source context, no-store, safe audit. Idempotency, exact revision, lock, audit/outbox atomic. Adapter disabled until approved profile; 422 ADAPTER_NOT_CONFIGURED.

Trace Doc19/20/21/38/39 TR-07-07; W10/W11 M20/M21; FR-031/032/042/078/079/082; Task/Bundle stage refs exact revision, BPJS adapter separate; PKP12#03 PMKP1 candidate; EA integration/DWH; UAT-R07. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, retry no duplicate; stale source, expiry, ambiguous response and missing mapping guarded. Issued signed exact revision, target/profile approved, candidate dependency when applicable; no client remote URL/headers. Use shared delivery_item as sole delivery authority, transactional outbox and dependency DAG; no direct call from FE. ServiceRequest/CarePlan Bundle only per approved profile. 202 queued not ACK/acceptance. Ambiguous outcome reconcile before retry; no duplicate send.

Request example:
```json
{
  "targetSystem": "demo-target",
  "profileKey": "demo-profile-disabled"
}
```

Response example:
```json
{
  "data": {
    "jobId": "64000000-0000-4000-8000-000000000012",
    "deliveryItemId": "64000000-0000-4000-8000-000000000013",
    "referralId": "64000000-0000-4000-8000-000000000014",
    "sourceRevision": 1,
    "targetSystem": "demo-target",
    "stage": "referral_bundle",
    "status": "queued"
  },
  "meta": {
    "traceId": "demo-candidate"
  }
}
```

### holistikListReferralDeliveries

`GET /referrals/{id}/deliveries` → 200. Izin: integration.referral.read. Scoped target/stage/sourceRevision and actual safe job state projected from canonical delivery registry. No raw payload/token; P26 integration job retry reuse later, never blind resend. Exact revision ACK and external acceptance distinct; inbound feedback authenticated, no receiving Encounter at sender.

Server-derived org/actor, privilege/purpose, same-org and source context, no-store, safe audit. Scoped read only.

Trace Doc19/20/21/38/39 TR-07-07; W10/W11 M20/M21; FR-031/032/042/078/079/082; Task/Bundle stage refs exact revision, BPJS adapter separate; PKP12#03 PMKP1 candidate; EA integration/DWH; UAT-R07. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, actual response provenance and masking. Scoped target/stage/sourceRevision and actual safe job state projected from canonical delivery registry. No raw payload/token; P26 integration job retry reuse later, never blind resend. Exact revision ACK and external acceptance distinct; inbound feedback authenticated, no receiving Encounter at sender.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "deliveryItemId": "64000000-0000-4000-8000-000000000015",
      "jobId": "64000000-0000-4000-8000-000000000016",
      "sourceRevision": 1,
      "targetSystem": "demo-target",
      "profileVersion": "demo-v1",
      "stage": "referral_bundle",
      "status": "queued",
      "updatedAt": "2026-11-29T02:00:00Z"
    }
  ],
  "meta": {
    "traceId": "demo-candidate",
    "nextCursor": null
  }
}
```

## Freeze blockers batch 2

Exact profile, adapter endpoints/scopes/headers and mapping; Questionnaire supported types/repetition, version and geography; candidate expiry, selection-to-revision binding, optional explicit decision Task, Bundle semantics, delivery stage statuses and P26 retry/reconciliation. Synthetic examples not live. No UAT or implementation.

## Batch 3 — external exam, private file and P14

3 exam request operations, 3 shared clinical file facade operations, 7 result/identity/document/revision/transcription operations. No pre-existing file endpoint found in baseline/extensions; file facade canonical candidate pending shared service ownership with document engine, not a second registry. No public storage or arbitrary fetch. Quarantine response omits patient and raw document data; verified clinical chart view requires identity_verified. P14 received is not verified or reviewed; corrected result resets review and re-verifies current revision. Critical reported flag immediately routes to authorized safety owner, including identity uncertainty without wrong-chart alert. No fake internal Observation/DiagnosticReport, no specimen or internal LIS/RIS/PACS. C25 unsolicited artifact path remains open, do not invent referral. URLs in examples use example.invalid.

| Method | Path | Operation ID |
|---|---|---|
| POST | `/referrals/{id}/exam-requests` | holistikCreateExternalExamRequest |
| POST | `/external-exam-requests/{id}/order` | holistikOrderExternalExam |
| GET | `/referrals/{id}/exam-requests` | holistikListExternalExamRequests |
| POST | `/clinical/files/upload-intents` | holistikCreateClinicalFileUploadIntent |
| POST | `/clinical/files/{id}/finalize` | holistikFinalizeClinicalFileUpload |
| GET | `/clinical/files/{id}/status` | holistikGetClinicalFileStatus |
| POST | `/referrals/{id}/external-results` | recordExternalResultProposed |
| POST | `/external-results/{id}/verify-identity` | holistikVerifyExternalResultIdentity |
| GET | `/referrals/{id}/external-results` | holistikListExternalResults |
| GET | `/external-results/{id}/document` | holistikAccessExternalResultDocument |
| POST | `/external-results/{id}/revisions` | holistikReviseExternalResult |
| POST | `/external-results/{id}/transcriptions` | holistikRecordExternalResultTranscription |
| POST | `/external-result-items/{id}/verify` | holistikVerifyExternalResultItem |

### holistikCreateExternalExamRequest

`POST /referrals/{id}/exam-requests` → 201. Izin: referral.exam.write. Referral type external_exam only; actual provider, scope and approved capability; itemCode unique in request, category and terminology validated. Draft is not internal test, specimen, analyzer or charge.

Server-derived org/actor/practitioner, privilege/purpose, same-org and source context, no-store, safe audit without raw PHI or signed URL. Idempotency, version/lock, audit/outbox atomic; after finished authorized result workflow only.

Trace Doc19/20/21/38/39 TR-07-04; C18/C25 M05; FR-014/016/035; ServiceRequest external exam per profile; Specimen only separate real workflow; BPJS not internal claim; PKP13#06 conditional, PKP14 internal N/A; EA external diagnostics; UAT-R04. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, retry no duplicate, stale/mismatch/unsafe artifact blocked, rollback, provenance preserved. Referral type external_exam only; actual provider, scope and approved capability; itemCode unique in request, category and terminology validated. Draft is not internal test, specimen, analyzer or charge.

Request example:
```json
{
  "examCategory": "laboratory",
  "clinicalQuestion": "Contoh sintetis",
  "priorityCode": "routine",
  "targetPartnerId": "65000000-0000-4000-8000-000000000001",
  "items": [
    {
      "itemCode": "DEMO-EXAM",
      "requestDisplay": "Pemeriksaan luar sintetis"
    }
  ]
}
```

Response example:
```json
{
  "data": {
    "id": "65000000-0000-4000-8000-000000000002",
    "referralId": "65000000-0000-4000-8000-000000000003",
    "examCategory": "laboratory",
    "clinicalQuestion": "Contoh sintetis",
    "priorityCode": "routine",
    "targetPartnerId": "65000000-0000-4000-8000-000000000004",
    "items": [
      {
        "id": "65000000-0000-4000-8000-000000000006",
        "itemCode": "DEMO-EXAM",
        "requestDisplay": "Pemeriksaan luar sintetis",
        "itemStatus": "requested"
      }
    ],
    "requestedBy": "65000000-0000-4000-8000-000000000005",
    "authoredAt": "2026-11-29T02:00:00Z",
    "requestStatus": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-external-result"
  }
}
```

### holistikOrderExternalExam

`POST /external-exam-requests/{id}/order` → 200. Izin: referral.exam.order. Sign exact request version by authorized clinician; approved provider/mapping and referral context. No claim of performed, no specimen collection or internal test; delivery uses approved adapter only.

Server-derived org/actor/practitioner, privilege/purpose, same-org and source context, no-store, safe audit without raw PHI or signed URL. Idempotency, version/lock, audit/outbox atomic; after finished authorized result workflow only.

Trace Doc19/20/21/38/39 TR-07-04; C18/C25 M05; FR-014/016/035; ServiceRequest external exam per profile; Specimen only separate real workflow; BPJS not internal claim; PKP13#06 conditional, PKP14 internal N/A; EA external diagnostics; UAT-R04. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, retry no duplicate, stale/mismatch/unsafe artifact blocked, rollback, provenance preserved. Sign exact request version by authorized clinician; approved provider/mapping and referral context. No claim of performed, no specimen collection or internal test; delivery uses approved adapter only.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "id": "65000000-0000-4000-8000-000000000007",
    "referralId": "65000000-0000-4000-8000-000000000008",
    "examCategory": "laboratory",
    "clinicalQuestion": "Contoh sintetis",
    "priorityCode": "routine",
    "targetPartnerId": "65000000-0000-4000-8000-000000000009",
    "items": [
      {
        "id": "65000000-0000-4000-8000-000000000012",
        "itemCode": "DEMO-EXAM",
        "requestDisplay": "Pemeriksaan luar sintetis",
        "itemStatus": "requested"
      }
    ],
    "requestedBy": "65000000-0000-4000-8000-000000000010",
    "authoredAt": "2026-11-29T02:00:00Z",
    "requestStatus": "ordered",
    "version": 1,
    "signatureId": "65000000-0000-4000-8000-000000000011"
  },
  "meta": {
    "traceId": "demo-external-result"
  }
}
```

### holistikListExternalExamRequests

`GET /referrals/{id}/exam-requests` → 200. Izin: referral.read. Read scoped request and item statuses; order != result_received != reviewed.

Server-derived org/actor/practitioner, privilege/purpose, same-org and source context, no-store, safe audit without raw PHI or signed URL. Scoped read only.

Trace Doc19/20/21/38/39 TR-07-04; C18/C25 M05; FR-014/016/035; ServiceRequest external exam per profile; Specimen only separate real workflow; BPJS not internal claim; PKP13#06 conditional, PKP14 internal N/A; EA external diagnostics; UAT-R04. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, scope/masking/no public access. Read scoped request and item statuses; order != result_received != reviewed.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "id": "65000000-0000-4000-8000-000000000013",
      "referralId": "65000000-0000-4000-8000-000000000014",
      "examCategory": "laboratory",
      "clinicalQuestion": "Contoh sintetis",
      "priorityCode": "routine",
      "targetPartnerId": "65000000-0000-4000-8000-000000000015",
      "items": [],
      "requestedBy": "65000000-0000-4000-8000-000000000016",
      "authoredAt": "2026-11-29T02:00:00Z",
      "requestStatus": "draft",
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-external-result",
    "nextCursor": null
  }
}
```

### holistikCreateClinicalFileUploadIntent

`POST /clinical/files/upload-intents` → 201. Izin: referral.external-result.write. Shared file service facade candidate, not separate registry. Bind organization, actor, referral, purpose, size and expiry. Private staging, allowlisted media and max size per approved config, one upload token, no arbitrary object path or URL. Claimed checksum is not trusted until server computes bytes. No PHI or token logging.

Server-derived org/actor/practitioner, privilege/purpose, same-org and source context, no-store, safe audit without raw PHI or signed URL. Idempotency, version/lock, audit/outbox atomic; after finished authorized result workflow only.

Trace Doc19/20/21/38/39 TR-07-05; C19/C25 M05; FR-014/012/042/032; authorized partner DiagnosticReport/Observation reference, DocumentReference only approved profile; BPJS no automatic claim evidence; PKP12#03 PKP13#05 conditional; EA document/clinical; UAT-R05. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, retry no duplicate, stale/mismatch/unsafe artifact blocked, rollback, provenance preserved. Shared file service facade candidate, not separate registry. Bind organization, actor, referral, purpose, size and expiry. Private staging, allowlisted media and max size per approved config, one upload token, no arbitrary object path or URL. Claimed checksum is not trusted until server computes bytes. No PHI or token logging.

Request example:
```json
{
  "mediaType": "application/pdf",
  "byteSize": 12345,
  "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "purpose": "external_result",
  "referralId": "65000000-0000-4000-8000-000000000017"
}
```

Response example:
```json
{
  "data": {
    "id": "65000000-0000-4000-8000-000000000018",
    "uploadUrl": "https://example.invalid/private-demo-token",
    "expiresAt": "2026-11-29T02:05:00Z",
    "requiredHeaders": {},
    "version": 1
  },
  "meta": {
    "traceId": "demo-external-result"
  }
}
```

### holistikFinalizeClinicalFileUpload

`POST /clinical/files/{id}/finalize` → 202. Izin: referral.external-result.write. Verify object ownership/expiry, actual byte size, MIME signature, server checksum and upload state; queue durable scan, no public URL. 202 pending not clean; failed/mismatch quarantine and deny reads. Retry returns same result, not duplicate scan.

Server-derived org/actor/practitioner, privilege/purpose, same-org and source context, no-store, safe audit without raw PHI or signed URL. Idempotency, version/lock, audit/outbox atomic; after finished authorized result workflow only.

Trace Doc19/20/21/38/39 TR-07-05; C19/C25 M05; FR-014/012/042/032; authorized partner DiagnosticReport/Observation reference, DocumentReference only approved profile; BPJS no automatic claim evidence; PKP12#03 PKP13#05 conditional; EA document/clinical; UAT-R05. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, retry no duplicate, stale/mismatch/unsafe artifact blocked, rollback, provenance preserved. Verify object ownership/expiry, actual byte size, MIME signature, server checksum and upload state; queue durable scan, no public URL. 202 pending not clean; failed/mismatch quarantine and deny reads. Retry returns same result, not duplicate scan.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "id": "65000000-0000-4000-8000-000000000019",
    "referralId": "65000000-0000-4000-8000-000000000020",
    "purpose": "external_result",
    "uploadStatus": "finalized",
    "scanStatus": "pending",
    "version": 1
  },
  "meta": {
    "traceId": "demo-external-result"
  }
}
```

### holistikGetClinicalFileStatus

`GET /clinical/files/{id}/status` → 200. Izin: referral.external-result.read. Authorized scoped metadata only; no raw file bytes/token. Pending/rejected cannot be used as clean artifact; scan status server only.

Server-derived org/actor/practitioner, privilege/purpose, same-org and source context, no-store, safe audit without raw PHI or signed URL. Scoped read only.

Trace Doc19/20/21/38/39 TR-07-05; C19/C25 M05; FR-014/012/042/032; authorized partner DiagnosticReport/Observation reference, DocumentReference only approved profile; BPJS no automatic claim evidence; PKP12#03 PKP13#05 conditional; EA document/clinical; UAT-R05. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, scope/masking/no public access. Authorized scoped metadata only; no raw file bytes/token. Pending/rejected cannot be used as clean artifact; scan status server only.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "id": "65000000-0000-4000-8000-000000000021",
    "referralId": "65000000-0000-4000-8000-000000000022",
    "purpose": "external_result",
    "uploadStatus": "awaiting_upload",
    "scanStatus": "pending",
    "version": 1
  },
  "meta": {
    "traceId": "demo-external-result"
  }
}
```

### recordExternalResultProposed

`POST /referrals/{id}/external-results` → 201. Izin: referral.external-result.write. P14 baseline candidate ID retained. At least finalized private file or authorized verified remote reference; remoteResourceReference/sourceSystem verified from authenticated adapter context, not arbitrary FE URL or provider assertion. File belongs to org/referral/purpose, actual checksum from registry; clean file required for verified chart, scan pending/rejected stays restricted. Derive patient from referral but never attach result to chart until identity verified. Reliable issuer/report/version/hash dedupe; same version different hash conflict, hash alone not identity. Critical positive triggers urgent restricted safety task even if identity uncertain, no wrong-chart alert. Returns received/quarantined metadata; not reviewed.

Server-derived org/actor/practitioner, privilege/purpose, same-org and source context, no-store, safe audit without raw PHI or signed URL. Idempotency, version/lock, audit/outbox atomic; after finished authorized result workflow only.

Trace Doc19/20/21/38/39 TR-07-05; C19/C25 M05; FR-014/012/042/032; authorized partner DiagnosticReport/Observation reference, DocumentReference only approved profile; BPJS no automatic claim evidence; PKP12#03 PKP13#05 conditional; EA document/clinical; UAT-R05. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, retry no duplicate, stale/mismatch/unsafe artifact blocked, rollback, provenance preserved. P14 baseline candidate ID retained. At least finalized private file or authorized verified remote reference; remoteResourceReference/sourceSystem verified from authenticated adapter context, not arbitrary FE URL or provider assertion. File belongs to org/referral/purpose, actual checksum from registry; clean file required for verified chart, scan pending/rejected stays restricted. Derive patient from referral but never attach result to chart until identity verified. Reliable issuer/report/version/hash dedupe; same version different hash conflict, hash alone not identity. Critical positive triggers urgent restricted safety task even if identity uncertain, no wrong-chart alert. Returns received/quarantined metadata; not reviewed.

Request example:
```json
{
  "resultType": "laboratory",
  "sourceSystem": "manual_upload",
  "issuedByOrganizationText": "Mitra sintetis",
  "reportedCriticalFlag": "unknown",
  "fileId": "65000000-0000-4000-8000-000000000025",
  "externalReportIdentifier": "DEMO-REPORT-01",
  "remoteVersion": "v1"
}
```

Response example:
```json
{
  "data": {
    "id": "65000000-0000-4000-8000-000000000023",
    "referralId": "65000000-0000-4000-8000-000000000024",
    "revisionNo": 1,
    "ingestStatus": "received",
    "reviewStatus": "pending",
    "scanStatus": "pending",
    "receivedAt": "2026-11-29T02:00:00Z",
    "reportedCriticalFlag": "unknown",
    "version": 1
  },
  "meta": {
    "traceId": "demo-external-result"
  }
}
```

### holistikVerifyExternalResultIdentity

`POST /external-results/{id}/verify-identity` → 200. Izin: referral.external-result.verify. Authorized reviewer and exact current revision; validate source identity and referral/request correlation, clean scan or trusted adapter evidence. No name-only match. Match -> identity_verified; uncertain -> quarantined; mismatch -> rejected/quarantined per SOP. Keep audit and restrict wrong-patient data. Critical escalation remains owned; not clinical review.

Server-derived org/actor/practitioner, privilege/purpose, same-org and source context, no-store, safe audit without raw PHI or signed URL. Idempotency, version/lock, audit/outbox atomic; after finished authorized result workflow only.

Trace Doc19/20/21/38/39 TR-07-05; C19/C25 M05; FR-014/012/042/032; authorized partner DiagnosticReport/Observation reference, DocumentReference only approved profile; BPJS no automatic claim evidence; PKP12#03 PKP13#05 conditional; EA document/clinical; UAT-R05. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, retry no duplicate, stale/mismatch/unsafe artifact blocked, rollback, provenance preserved. Authorized reviewer and exact current revision; validate source identity and referral/request correlation, clean scan or trusted adapter evidence. No name-only match. Match -> identity_verified; uncertain -> quarantined; mismatch -> rejected/quarantined per SOP. Keep audit and restrict wrong-patient data. Critical escalation remains owned; not clinical review.

Request example:
```json
{
  "matchEvidenceRef": "65000000-0000-4000-8000-000000000026",
  "decision": "match",
  "reason": "Bukti sintetis"
}
```

Response example:
```json
{
  "data": {
    "id": "65000000-0000-4000-8000-000000000029",
    "referralId": "65000000-0000-4000-8000-000000000030",
    "sourceEncounterId": "65000000-0000-4000-8000-000000000031",
    "patientId": "65000000-0000-4000-8000-000000000032",
    "resultType": "laboratory",
    "sourceSystem": "manual_upload",
    "issuedByOrganizationText": "Mitra sintetis",
    "reportedCriticalFlag": "unknown",
    "revisionNo": 1,
    "ingestStatus": "identity_verified",
    "reviewStatus": "pending",
    "scanStatus": "clean",
    "receivedAt": "2026-11-29T02:00:00Z",
    "version": 1,
    "fileId": "65000000-0000-4000-8000-000000000033"
  },
  "meta": {
    "traceId": "demo-external-result"
  }
}
```

### holistikListExternalResults

`GET /referrals/{id}/external-results` → 200. Izin: referral.external-result.read. Chart exposes verified records only; restricted triage role may see minimal preverification metadata, never wrong patient's clinical content. Ingest/review/scan status distinct, safe masking.

Server-derived org/actor/practitioner, privilege/purpose, same-org and source context, no-store, safe audit without raw PHI or signed URL. Scoped read only.

Trace Doc19/20/21/38/39 TR-07-05; C19/C25 M05; FR-014/012/042/032; authorized partner DiagnosticReport/Observation reference, DocumentReference only approved profile; BPJS no automatic claim evidence; PKP12#03 PKP13#05 conditional; EA document/clinical; UAT-R05. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, scope/masking/no public access. Chart exposes verified records only; restricted triage role may see minimal preverification metadata, never wrong patient's clinical content. Ingest/review/scan status distinct, safe masking.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "id": "65000000-0000-4000-8000-000000000034",
      "referralId": "65000000-0000-4000-8000-000000000035",
      "revisionNo": 1,
      "ingestStatus": "received",
      "reviewStatus": "pending",
      "scanStatus": "pending",
      "receivedAt": "2026-11-29T02:00:00Z",
      "reportedCriticalFlag": "positive",
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-external-result",
    "nextCursor": null
  }
}
```

### holistikAccessExternalResultDocument

`GET /external-results/{id}/document` → 200. Izin: referral.external-result.read. Identity verified and clean current file, scoped purpose/authorization, audit actual access; short-lived private URL only. Remote-only record uses approved reference retrieval path, not arbitrary URL fetch. Quarantine review requires separate restricted workflow; no public link.

Server-derived org/actor/practitioner, privilege/purpose, same-org and source context, no-store, safe audit without raw PHI or signed URL. Scoped read only.

Trace Doc19/20/21/38/39 TR-07-05; C19/C25 M05; FR-014/012/042/032; authorized partner DiagnosticReport/Observation reference, DocumentReference only approved profile; BPJS no automatic claim evidence; PKP12#03 PKP13#05 conditional; EA document/clinical; UAT-R05. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, scope/masking/no public access. Identity verified and clean current file, scoped purpose/authorization, audit actual access; short-lived private URL only. Remote-only record uses approved reference retrieval path, not arbitrary URL fetch. Quarantine review requires separate restricted workflow; no public link.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "fileId": "65000000-0000-4000-8000-000000000036",
    "revisionNo": 1,
    "accessUrl": "https://example.invalid/private-demo-token",
    "expiresAt": "2026-11-29T02:05:00Z"
  },
  "meta": {
    "traceId": "demo-external-result"
  }
}
```

### holistikReviseExternalResult

`POST /external-results/{id}/revisions` → 201. Izin: referral.external-result.write. New immutable source version, correctionReason and trusted evidence; no patient/referral swap, reliable source report version conflict guard. Reset current identity verification and review pending; prior signed review retained, not current evidence. Route critical flag urgently; old file immutable. Re-review current revision; no reopen of finished Encounter.

Server-derived org/actor/practitioner, privilege/purpose, same-org and source context, no-store, safe audit without raw PHI or signed URL. Idempotency, version/lock, audit/outbox atomic; after finished authorized result workflow only.

Trace Doc19/20/21/38/39 TR-07-05; C19/C25 M05; FR-014/012/042/032; authorized partner DiagnosticReport/Observation reference, DocumentReference only approved profile; BPJS no automatic claim evidence; PKP12#03 PKP13#05 conditional; EA document/clinical; UAT-R05. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, retry no duplicate, stale/mismatch/unsafe artifact blocked, rollback, provenance preserved. New immutable source version, correctionReason and trusted evidence; no patient/referral swap, reliable source report version conflict guard. Reset current identity verification and review pending; prior signed review retained, not current evidence. Route critical flag urgently; old file immutable. Re-review current revision; no reopen of finished Encounter.

Request example:
```json
{
  "correctionReason": "Laporan koreksi sintetis",
  "issuedByOrganizationText": "Mitra sintetis",
  "reportedCriticalFlag": "unknown",
  "fileId": "65000000-0000-4000-8000-000000000039",
  "externalReportIdentifier": "DEMO-REPORT-01",
  "remoteVersion": "v2"
}
```

Response example:
```json
{
  "data": {
    "id": "65000000-0000-4000-8000-000000000037",
    "referralId": "65000000-0000-4000-8000-000000000038",
    "revisionNo": 2,
    "ingestStatus": "received",
    "reviewStatus": "pending",
    "scanStatus": "pending",
    "receivedAt": "2026-11-29T02:00:00Z",
    "reportedCriticalFlag": "unknown",
    "version": 1
  },
  "meta": {
    "traceId": "demo-external-result"
  }
}
```

### holistikRecordExternalResultTranscription

`POST /external-results/{id}/transcriptions` → 201. Izin: referral.external-result.write. Current identity_verified clean exact revision required. Preserve original source locator, values/range/units/code, typed XOR and verified UCUM only when mapped; no conversion or guessed missing values. Item belongs to actual request if specified. Draft transcription not internal Observation, diagnosis or clinical review.

Server-derived org/actor/practitioner, privilege/purpose, same-org and source context, no-store, safe audit without raw PHI or signed URL. Idempotency, version/lock, audit/outbox atomic; after finished authorized result workflow only.

Trace Doc19/20/21/38/39 TR-07-05; C19/C25 M05; FR-014/012/042/032; authorized partner DiagnosticReport/Observation reference, DocumentReference only approved profile; BPJS no automatic claim evidence; PKP12#03 PKP13#05 conditional; EA document/clinical; UAT-R05. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, retry no duplicate, stale/mismatch/unsafe artifact blocked, rollback, provenance preserved. Current identity_verified clean exact revision required. Preserve original source locator, values/range/units/code, typed XOR and verified UCUM only when mapped; no conversion or guessed missing values. Item belongs to actual request if specified. Draft transcription not internal Observation, diagnosis or clinical review.

Request example:
```json
{
  "resultRevisionNo": 1,
  "items": [
    {
      "originalDisplay": "Item sintetis",
      "valueType": "quantity",
      "valueDecimal": "12.5",
      "originalUnitText": "unit asli",
      "sourceLocator": "page 1 / row 2"
    }
  ]
}
```

Response example:
```json
{
  "data": {
    "resultId": "65000000-0000-4000-8000-000000000040",
    "resultRevisionNo": 1,
    "items": [
      {
        "id": "65000000-0000-4000-8000-000000000041",
        "resultId": "65000000-0000-4000-8000-000000000040",
        "resultRevisionNo": 1,
        "originalDisplay": "Item sintetis",
        "valueType": "quantity",
        "valueDecimal": "12.5",
        "originalUnitText": "unit asli",
        "sourceLocator": "page 1 / row 2",
        "transcriptionStatus": "draft",
        "version": 1
      }
    ]
  },
  "meta": {
    "traceId": "demo-external-result"
  }
}
```

### holistikVerifyExternalResultItem

`POST /external-result-items/{id}/verify` → 200. Izin: referral.external-result.verify. Authorized verifier from session, exact source revision and locator/value comparison, original untouched; stale/identity-unverified denied. Verified transcription still not clinical review and not automatically posted as internal FHIR result.

Server-derived org/actor/practitioner, privilege/purpose, same-org and source context, no-store, safe audit without raw PHI or signed URL. Idempotency, version/lock, audit/outbox atomic; after finished authorized result workflow only.

Trace Doc19/20/21/38/39 TR-07-05; C19/C25 M05; FR-014/012/042/032; authorized partner DiagnosticReport/Observation reference, DocumentReference only approved profile; BPJS no automatic claim evidence; PKP12#03 PKP13#05 conditional; EA document/clinical; UAT-R05. EP candidate, evidence GAP. Acceptance not executed: scoped success, cross-tenant denied, retry no duplicate, stale/mismatch/unsafe artifact blocked, rollback, provenance preserved. Authorized verifier from session, exact source revision and locator/value comparison, original untouched; stale/identity-unverified denied. Verified transcription still not clinical review and not automatically posted as internal FHIR result.

Request example:
```json
{
  "resultRevisionNo": 1,
  "decision": "verify",
  "reason": "Bukti sintetis"
}
```

Response example:
```json
{
  "data": {
    "id": "65000000-0000-4000-8000-000000000042",
    "resultId": "65000000-0000-4000-8000-000000000043",
    "resultRevisionNo": 1,
    "originalDisplay": "Item sintetis",
    "valueType": "quantity",
    "sourceLocator": "page 1 / row 2",
    "transcriptionStatus": "verified",
    "version": 1,
    "valueDecimal": "12.5",
    "originalUnitText": "unit asli",
    "verifiedBy": "65000000-0000-4000-8000-000000000044",
    "verifiedAt": "2026-11-29T02:00:00Z"
  },
  "meta": {
    "traceId": "demo-external-result"
  }
}
```

## Freeze blockers batch 3

P14 baseline DTO and source authorization, reliable report identity/version/hash conflict policy, quarantine triage workflow, file ownership/allowlist/limits/retention, signature order, actual receipt and partial date precision, source item discriminator/UCUM, critical alert routing/SLA, unsolicited C25, review/action next. Example success is illustrative, not tested. No API execution or real patient data.

## Batch 4 — TR-07-06 clinical review, action and closed loop

Four new operations. Reuse Clinical Extension followup, escalation, addendum and P15; no duplicate task completion or close endpoint. Sign pins exact result revision; a draft review or upload is not clinical review. Clinical actions must not wait for signing; link actual care evidence afterward. Report correction resets current review, preserves old signature, raises followup/reconciliation; no automatic reopen. Action DTO adds resultRevisionNo/reviewId and typed actualActionRef for explicit provenance (candidate), sign DTO adds expectedRevision/confirmation (candidate). Action storage/event ownership and referral reactivation after late correction remain unresolved. Clinical status, delivery, result review, followup and referral closure are independent.

| Method | Path | Operation ID |
|---|---|---|
| POST | `/external-results/{id}/reviews` | holistikReviewExternalResult |
| POST | `/external-result-reviews/{id}/sign` | holistikSignExternalResultReview |
| GET | `/external-results/{id}/reviews` | holistikListExternalResultReviews |
| POST | `/external-results/{id}/actions` | holistikRecordExternalResultAction |

### holistikReviewExternalResult

`POST /external-results/{id}/reviews` → 201. Izin: referral.external-result.review. Only identity_verified, clean/authorized source and exact current revision. Encounter same patient, authorized context, may be source or later review encounter; no reopen of source. Reviewer from session. Draft interpretation not signed or reviewed; reported critical flag separate from clinical significance. Action-required or unable requires documented disposition and owner according to SOP. No automatic diagnosis or internal result.

Server-derived org/actor/practitioner, privilege/purpose, same-org and same-patient validation, no-store and safe audit. Idempotency, applicable Encounter/result/referral lock, version coordination and audit/outbox atomic; preserve clinical actual.

Trace Doc19/20/21/38/39 TR-07-06; C19/C22/C26 M02/M05; FR-012/014/067/074; local interpretation and CarePlan only approved binding, no impersonation of provider; BPJS separate; PKP5#03 PKP7#02 PKP11#02 PKP13#05 conditional; EA closed-loop/followup; UAT-R06. EP candidate, evidence GAP. Acceptance not executed: correct scope, cross-tenant denied, stale current revision, duplicate replay, critical escalation and actual action evidence, late result after closure.

Request example:
```json
{
  "reviewedRevisionNo": 2,
  "encounterId": "66000000-0000-4000-8000-000000000002",
  "reviewedAt": "2026-11-29T02:00:00Z",
  "interpretationText": "Interpretasi sintetis untuk pengujian kontrak.",
  "clinicalSignificance": "urgent",
  "actionRequired": true,
  "followupTaskId": "66000000-0000-4000-8000-000000000004",
  "dispositionText": "Tindak lanjut sesuai SOP yang disetujui."
}
```

Response example:
```json
{
  "data": {
    "id": "66000000-0000-4000-8000-000000000003",
    "resultId": "66000000-0000-4000-8000-000000000001",
    "reviewedRevisionNo": 2,
    "encounterId": "66000000-0000-4000-8000-000000000002",
    "reviewedAt": "2026-11-29T02:00:00Z",
    "interpretationText": "Interpretasi sintetis untuk pengujian kontrak.",
    "clinicalSignificance": "urgent",
    "actionRequired": true,
    "followupTaskId": "66000000-0000-4000-8000-000000000004",
    "dispositionText": "Tindak lanjut sesuai SOP yang disetujui.",
    "reviewerPractitionerId": "66000000-0000-4000-8000-000000000005",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-closed-loop"
  }
}
```

### holistikSignExternalResultReview

`POST /external-result-reviews/{id}/sign` → 200. Izin: referral.external-result.review. Authorized clinician signs exact review and report revision using approved shared signature policy. Lock result/review and coordinate Encounter/clinical followup state; verify current source and valid identity; stale review cannot become current. Required action has owner and valid followup, critical communication/safe disposition per SOP. Signature only updates reviewed or action_required, never automatically actioned. External TTE acquisition if configured pending separate shared contract, no fake signature. Corrected report preserves prior signed review as history, re-review current source.

Server-derived org/actor/practitioner, privilege/purpose, same-org and same-patient validation, no-store and safe audit. Idempotency, applicable Encounter/result/referral lock, version coordination and audit/outbox atomic; preserve clinical actual.

Trace Doc19/20/21/38/39 TR-07-06; C19/C22/C26 M02/M05; FR-012/014/067/074; local interpretation and CarePlan only approved binding, no impersonation of provider; BPJS separate; PKP5#03 PKP7#02 PKP11#02 PKP13#05 conditional; EA closed-loop/followup; UAT-R06. EP candidate, evidence GAP. Acceptance not executed: correct scope, cross-tenant denied, stale current revision, duplicate replay, critical escalation and actual action evidence, late result after closure.

Request example:
```json
{
  "expectedRevision": 2,
  "confirmation": true
}
```

Response example:
```json
{
  "data": {
    "id": "66000000-0000-4000-8000-000000000003",
    "resultId": "66000000-0000-4000-8000-000000000001",
    "reviewedRevisionNo": 2,
    "encounterId": "66000000-0000-4000-8000-000000000002",
    "reviewedAt": "2026-11-29T02:00:00Z",
    "interpretationText": "Interpretasi sintetis untuk pengujian kontrak.",
    "clinicalSignificance": "urgent",
    "actionRequired": true,
    "followupTaskId": "66000000-0000-4000-8000-000000000004",
    "dispositionText": "Tindak lanjut sesuai SOP yang disetujui.",
    "reviewerPractitionerId": "66000000-0000-4000-8000-000000000005",
    "status": "signed",
    "version": 2,
    "signatureId": "66000000-0000-4000-8000-000000000007"
  },
  "meta": {
    "traceId": "demo-closed-loop"
  }
}
```

### holistikListExternalResultReviews

`GET /external-results/{id}/reviews` → 200. Izin: referral.external-result.read. Authorized provenance, exact source revision, current vs superseded derived from current result revision; historical access purpose-limited. Quarantined result not visible to ordinary chart users; do not leak wrong-patient report or review content.

Server-derived org/actor/practitioner, privilege/purpose, same-org and same-patient validation, no-store and safe audit. Scoped read-only.

Trace Doc19/20/21/38/39 TR-07-06; C19/C22/C26 M02/M05; FR-012/014/067/074; local interpretation and CarePlan only approved binding, no impersonation of provider; BPJS separate; PKP5#03 PKP7#02 PKP11#02 PKP13#05 conditional; EA closed-loop/followup; UAT-R06. EP candidate, evidence GAP. Acceptance not executed: correct scope, cross-tenant denied, stale current revision, duplicate replay, critical escalation and actual action evidence, late result after closure.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "id": "66000000-0000-4000-8000-000000000003",
      "resultId": "66000000-0000-4000-8000-000000000001",
      "reviewedRevisionNo": 2,
      "encounterId": "66000000-0000-4000-8000-000000000002",
      "reviewedAt": "2026-11-29T02:00:00Z",
      "interpretationText": "Interpretasi sintetis untuk pengujian kontrak.",
      "clinicalSignificance": "urgent",
      "actionRequired": true,
      "followupTaskId": "66000000-0000-4000-8000-000000000004",
      "dispositionText": "Tindak lanjut sesuai SOP yang disetujui.",
      "reviewerPractitionerId": "66000000-0000-4000-8000-000000000005",
      "status": "signed",
      "version": 2,
      "signatureId": "66000000-0000-4000-8000-000000000007"
    }
  ],
  "meta": {
    "traceId": "demo-closed-loop",
    "nextCursor": null
  }
}
```

### holistikRecordExternalResultAction

`POST /external-results/{id}/actions` → 201. Izin: referral.external-result.review. Link actual action or communication evidence to current signed review and exact report revision; same patient/org and authorized scope, valid performedAt, verify source versions. Urgent treatment/communication must not wait for signed review: use existing escalation/actual care APIs immediately; this command links evidence afterward. Reuse existing followup completion API; linking task ID is not completion. Review status actioned only when all applicable actions proven complete or safely transferred per approved SOP; partial stays action_required. No ACK/alert acknowledgment alone. No reopening original Encounter, no automatic closure or invoice.

Server-derived org/actor/practitioner, privilege/purpose, same-org and same-patient validation, no-store and safe audit. Idempotency, applicable Encounter/result/referral lock, version coordination and audit/outbox atomic; preserve clinical actual.

Trace Doc19/20/21/38/39 TR-07-06; C19/C22/C26 M02/M05; FR-012/014/067/074; local interpretation and CarePlan only approved binding, no impersonation of provider; BPJS separate; PKP5#03 PKP7#02 PKP11#02 PKP13#05 conditional; EA closed-loop/followup; UAT-R06. EP candidate, evidence GAP. Acceptance not executed: correct scope, cross-tenant denied, stale current revision, duplicate replay, critical escalation and actual action evidence, late result after closure.

Request example:
```json
{
  "resultRevisionNo": 2,
  "reviewId": "66000000-0000-4000-8000-000000000003",
  "actualActionRef": {
    "kind": "clinical_action",
    "id": "66000000-0000-4000-8000-000000000006",
    "version": 1
  },
  "followupTaskId": "66000000-0000-4000-8000-000000000004",
  "performedAt": "2026-11-29T02:00:00Z"
}
```

Response example:
```json
{
  "data": {
    "id": "66000000-0000-4000-8000-000000000008",
    "resultId": "66000000-0000-4000-8000-000000000001",
    "resultRevisionNo": 2,
    "reviewId": "66000000-0000-4000-8000-000000000003",
    "actualActionRef": {
      "kind": "clinical_action",
      "id": "66000000-0000-4000-8000-000000000006",
      "version": 1
    },
    "followupTaskId": "66000000-0000-4000-8000-000000000004",
    "performedAt": "2026-11-29T02:00:00Z",
    "recordedBy": "66000000-0000-4000-8000-000000000005",
    "recordedAt": "2026-11-29T02:00:00Z",
    "reviewStatus": "action_required",
    "version": 1
  },
  "meta": {
    "traceId": "demo-closed-loop"
  }
}
```

### Existing holistikCloseReferral — updated guard


TR-07-06 cross-domain closure: verify current signed result revisions and evidence of actual action or authorized transfer with explicit owner, due/trigger and signoff. Critical unresolved unsafe risk blocks closure; no feedback/no attendance may close only through documented legitimate exception with approval/evidence, not false result/arrival. Overdue is not done. Check under lock; late corrected result invalidates current review projection and raises a followup/reconciliation task, does not erase completed referral history or reopen Encounter. Referral reactivation policy after late correction remains open. P15 is distinct: pending result may allow Encounter finish when safe owned followup exists. Payment and external ACK not gates.

### QA acceptance scenarios (not run)

| Case | Expected |
|---|---|
| Review old revision after correction | 409, no current signature |
| Critical reported, identity uncertain | Restricted urgent owner; no wrong-chart alert |
| Critical action required | Sign requires documented safe disposition/owner; unresolved unsafe risk blocks close |
| Partial actual action | action_required; do not close task automatically |
| Same key and payload replay | Original response, no duplicate action |
| Same key different payload | 409 |
| Pending result, safe assigned follow-up | P15 may finish; referral remains independently managed |
| Late corrected report after finish | Re-review/new authorized followup, original Encounter end unchanged |
| No feedback/overdue | No automatic completion; documented exception or safe transfer only |
| Cross-patient or tenant evidence | Denied |

## Remaining freeze blockers

Clinical signature acquisition and role, action fact/event ownership, typed actual evidence and revision coordination, critical SLA/communication and closure exceptions, result after closed referral, shared file and adapter contracts. No implementation or executed UAT.