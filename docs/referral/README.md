# Referral extension v0.11.0-draft

18 operasi Doc21 TR-07-01–03 (9 jejaring + 9 referral). P13 baseline ID dipertahankan, DTO kandidat. [OpenAPI](../../openapi/referral-extension.json) | [Registry](../../openapi/referral-catalog.json) | [Postman](../../postman/referral-extension.postman_collection.json).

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

DTO P13 baseline dan ID getReferral; verification evidence DTO, partner capability activation workflow, effective agreements, signature intent retrieval/reuse, legal disclosure, actual communication evidence, emergency SOP, closure no-feedback approvals, exact FHIR/BPJS profile. Candidate orchestration and deliveries, external exam and P14, review/action planned next batches. No external call, no mock, no UAT.
