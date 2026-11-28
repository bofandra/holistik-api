# Referral extension v0.12.0-draft

25 operasi Doc21 (18 sebelumnya + 7 kandidat dan delivery). P13 baseline ID dipertahankan, DTO kandidat. [OpenAPI](../../openapi/referral-extension.json) | [Registry](../../openapi/referral-catalog.json) | [Postman](../../postman/referral-extension.postman_collection.json).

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

DTO P13 baseline dan ID getReferral; verification evidence DTO, partner capability activation workflow, effective agreements, signature intent retrieval/reuse, legal disclosure, actual communication evidence, emergency SOP, closure no-feedback approvals, exact FHIR/BPJS profile. Candidate orchestration and deliveries added below; external exam/P14 and review/action next. No external call, no mock, no UAT.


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