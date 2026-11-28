# Clinical care extension v0.8.0-draft

18 operasi Doc18 TR-06-01/02/03. P06–P10 IDs baseline; DTO kandidat. [OpenAPI](../../openapi/clinical-extension.json) | [Registry](../../openapi/clinical-catalog.json) | [Postman](../../postman/clinical-extension.postman_collection.json) | [Konvensi](../contract-conventions.md).

## Alur

SOAP/CPPT draft → link exact source revision → sign exact snapshot → addendum signed bila perlu koreksi. Diagnosis working tidak otomatis confirmed; primary confirmed unik, switch atomik. CarePlan goal → activity planned → actual evidence → evaluation, bukan order dianggap performed. Semua child mutation berkoordinasi dengan Encounter close. P11 existing visit candidate tidak diduplikasi; procedure extension dan P12, safety, resume, P15 batch berikutnya.

| Method | Path | Operation ID |
|---|---|---|
| POST | `/clinical/notes` | createClinicalNote |
| PATCH | `/clinical/notes/{id}` | holistikUpdateClinicalNote |
| GET | `/clinical/notes/{id}` | holistikGetClinicalNote |
| GET | `/encounters/{id}/notes` | holistikListClinicalNotes |
| POST | `/clinical/diagnoses` | recordDiagnosis |
| POST | `/clinical/diagnoses/{id}/revisions` | holistikReviseDiagnosis |
| POST | `/encounters/{id}/diagnoses/set-primary` | holistikSetPrimaryDiagnosis |
| GET | `/encounters/{id}/diagnoses` | holistikListDiagnoses |
| POST | `/clinical/notes/{id}/sign` | signClinicalNote |
| GET | `/clinical/signature-intents/{id}` | holistikGetSignatureIntent |
| POST | `/clinical/notes/{id}/addenda` | addClinicalAddendum |
| POST | `/clinical/note-addenda/{id}/sign` | holistikSignClinicalAddendum |
| POST | `/clinical/care-plans` | createCarePlan |
| POST | `/clinical/care-plans/{id}/activate` | holistikActivateCarePlan |
| POST | `/clinical/care-plans/{id}/revisions` | holistikReviseCarePlan |
| POST | `/care-activities/{id}/complete` | holistikCompleteCareActivity |
| POST | `/clinical/care-plans/{id}/evaluations` | holistikEvaluateCarePlan |
| GET | `/encounters/{id}/care-plans` | holistikListCarePlans |

### createClinicalNote

`POST /clinical/notes` → 201. Izin: clinical.note.write. P06 baseline ID; DTO kandidat. Derive patient dan author server; SOAP/CPPT sesuai template/profesi; temuan not_examined/unable bukan normal. Observation link exact revision; draft boleh incomplete.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Mutasi child berkoordinasi dengan lock Encounter agar close tidak berlomba; idempotency, audit/outbox atomik; after finished hanya amendment/followup sah. 

Trace Doc16/17/18/38/39, TR-06-01. C06/C07/C09/C23/C24 M02/M05; FR-009/013/042/074; FHIR Condition/Observation/ClinicalImpression hanya binding yang sesuai, bukan SOAP blob; BPJS field sesuai kontrak; PKP4#01/#02/#03, PKP12#01/#02/#03; EA clinical/RME/signing; UAT-C01. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak duplikasi, stale/state invalid ditolak, rollback dan histori terjaga. P06 baseline ID; DTO kandidat. Derive patient dan author server; SOAP/CPPT sesuai template/profesi; temuan not_examined/unable bukan normal. Observation link exact revision; draft boleh incomplete. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
{
  "encounterId": "60000000-0000-4000-8000-000000000001",
  "noteType": "SOAP",
  "schemaVersion": "demo-v1",
  "effectiveAt": "2026-11-29T02:00:00Z",
  "examFindings": [
    {
      "bodySystemCode": "general",
      "examStatus": "not_examined"
    }
  ],
  "sourceLinks": [],
  "subjectiveText": "Keluhan sintetis"
}
```

Response example:
```json
{
  "data": {
    "id": "60000000-0000-4000-8000-000000000002",
    "encounterId": "60000000-0000-4000-8000-000000000003",
    "noteType": "SOAP",
    "schemaVersion": "demo-v1",
    "effectiveAt": "2026-11-29T02:00:00Z",
    "authorPractitionerId": "60000000-0000-4000-8000-000000000004",
    "status": "draft",
    "revisionNo": 1,
    "version": 1,
    "examFindings": [],
    "sourceLinks": []
  },
  "meta": {
    "traceId": "demo-clinical"
  }
}
```

### holistikUpdateClinicalNote

`PATCH /clinical/notes/{id}` → 200. Izin: clinical.note.write. Draft saja, changes nonempty; append revision, validate resulting links and exam findings. Signed original tidak boleh PATCH.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Mutasi child berkoordinasi dengan lock Encounter agar close tidak berlomba; idempotency, audit/outbox atomik; after finished hanya amendment/followup sah. If-Match kandidat; 409 baseline, 412/428 belum freeze.

Trace Doc16/17/18/38/39, TR-06-01. C06/C07/C09/C23/C24 M02/M05; FR-009/013/042/074; FHIR Condition/Observation/ClinicalImpression hanya binding yang sesuai, bukan SOAP blob; BPJS field sesuai kontrak; PKP4#01/#02/#03, PKP12#01/#02/#03; EA clinical/RME/signing; UAT-C01. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak duplikasi, stale/state invalid ditolak, rollback dan histori terjaga. Draft saja, changes nonempty; append revision, validate resulting links and exam findings. Signed original tidak boleh PATCH. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
{
  "subjectiveText": "Klarifikasi sintetis"
}
```

Response example:
```json
{
  "data": {
    "id": "60000000-0000-4000-8000-000000000005",
    "encounterId": "60000000-0000-4000-8000-000000000006",
    "noteType": "SOAP",
    "schemaVersion": "demo-v1",
    "effectiveAt": "2026-11-29T02:00:00Z",
    "authorPractitionerId": "60000000-0000-4000-8000-000000000007",
    "status": "draft",
    "revisionNo": 1,
    "version": 1,
    "examFindings": [],
    "sourceLinks": []
  },
  "meta": {
    "traceId": "demo-clinical"
  }
}
```

### holistikGetClinicalNote

`GET /clinical/notes/{id}` → 200. Izin: clinical.read. Detail scoped, exact current revision dan provenance; ETag, bukan live source yang berubah setelah sign.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Read-only scoped. 

Trace Doc16/17/18/38/39, TR-06-01. C06/C07/C09/C23/C24 M02/M05; FR-009/013/042/074; FHIR Condition/Observation/ClinicalImpression hanya binding yang sesuai, bukan SOAP blob; BPJS field sesuai kontrak; PKP4#01/#02/#03, PKP12#01/#02/#03; EA clinical/RME/signing; UAT-C01. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; filter dan masking benar. Detail scoped, exact current revision dan provenance; ETag, bukan live source yang berubah setelah sign. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "id": "60000000-0000-4000-8000-000000000008",
    "encounterId": "60000000-0000-4000-8000-000000000009",
    "noteType": "SOAP",
    "schemaVersion": "demo-v1",
    "effectiveAt": "2026-11-29T02:00:00Z",
    "authorPractitionerId": "60000000-0000-4000-8000-000000000010",
    "status": "draft",
    "revisionNo": 1,
    "version": 1,
    "examFindings": [],
    "sourceLinks": []
  },
  "meta": {
    "traceId": "demo-clinical"
  }
}
```

### holistikListClinicalNotes

`GET /encounters/{id}/notes` → 200. Izin: clinical.read. Timeline lintas profesi sesuai scope/purpose, penulis asli tetap terlihat.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Read-only scoped. 

Trace Doc16/17/18/38/39, TR-06-01. C06/C07/C09/C23/C24 M02/M05; FR-009/013/042/074; FHIR Condition/Observation/ClinicalImpression hanya binding yang sesuai, bukan SOAP blob; BPJS field sesuai kontrak; PKP4#01/#02/#03, PKP12#01/#02/#03; EA clinical/RME/signing; UAT-C01. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; filter dan masking benar. Timeline lintas profesi sesuai scope/purpose, penulis asli tetap terlihat. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "id": "60000000-0000-4000-8000-000000000011",
      "encounterId": "60000000-0000-4000-8000-000000000012",
      "noteType": "SOAP",
      "schemaVersion": "demo-v1",
      "effectiveAt": "2026-11-29T02:00:00Z",
      "authorPractitionerId": "60000000-0000-4000-8000-000000000013",
      "status": "draft",
      "revisionNo": 1,
      "version": 1,
      "examFindings": [],
      "sourceLinks": []
    }
  ],
  "meta": {
    "traceId": "demo-clinical",
    "nextCursor": null
  }
}
```

### recordDiagnosis

`POST /clinical/diagnoses` → 201. Izin: clinical.diagnosis.write. P07 ID baseline, DTO kandidat. ICD-10 approved pinned release; status draft/confirmed ditetapkan server sesuai authority, working/differential tidak otomatis confirmed. Satu primary confirmed current maksimal.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Mutasi child berkoordinasi dengan lock Encounter agar close tidak berlomba; idempotency, audit/outbox atomik; after finished hanya amendment/followup sah. 

Trace Doc16/17/18/38/39, TR-06-02. C08 M05/M02; FR-003/009/032/067; Condition ICD-10 dan Encounter.diagnosis sesuai profil; diagnosis klaim terpisah; PKP4#01 PKP5#01; EA terminology/clinical; UAT-C02. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak duplikasi, stale/state invalid ditolak, rollback dan histori terjaga. P07 ID baseline, DTO kandidat. ICD-10 approved pinned release; status draft/confirmed ditetapkan server sesuai authority, working/differential tidak otomatis confirmed. Satu primary confirmed current maksimal. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
{
  "encounterId": "60000000-0000-4000-8000-000000000014",
  "conceptId": "60000000-0000-4000-8000-000000000015",
  "diagnosisRole": "working",
  "certaintyCode": "working",
  "assertedAt": "2026-11-29T02:00:00Z"
}
```

Response example:
```json
{
  "data": {
    "id": "60000000-0000-4000-8000-000000000016",
    "encounterId": "60000000-0000-4000-8000-000000000017",
    "conceptId": "60000000-0000-4000-8000-000000000018",
    "diagnosisRole": "working",
    "certaintyCode": "working",
    "assertedAt": "2026-11-29T02:00:00Z",
    "codeSystem": "http://hl7.org/fhir/sid/icd-10",
    "code": "R69",
    "display": "Contoh kode sintetis",
    "status": "draft",
    "revisionNo": 1,
    "version": 1
  },
  "meta": {
    "traceId": "demo-clinical"
  }
}
```

### holistikReviseDiagnosis

`POST /clinical/diagnoses/{id}/revisions` → 201. Izin: clinical.diagnosis.amend. If-Match, perubahan bermakna dan resulting state valid; append revision; claim snapshot terpisah, no patient swap.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Mutasi child berkoordinasi dengan lock Encounter agar close tidak berlomba; idempotency, audit/outbox atomik; after finished hanya amendment/followup sah. If-Match kandidat; 409 baseline, 412/428 belum freeze.

Trace Doc16/17/18/38/39, TR-06-02. C08 M05/M02; FR-003/009/032/067; Condition ICD-10 dan Encounter.diagnosis sesuai profil; diagnosis klaim terpisah; PKP4#01 PKP5#01; EA terminology/clinical; UAT-C02. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak duplikasi, stale/state invalid ditolak, rollback dan histori terjaga. If-Match, perubahan bermakna dan resulting state valid; append revision; claim snapshot terpisah, no patient swap. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
{
  "reason": "Klarifikasi sintetis",
  "changes": {
    "onsetText": "Keterangan sintetis"
  }
}
```

Response example:
```json
{
  "data": {
    "id": "60000000-0000-4000-8000-000000000019",
    "encounterId": "60000000-0000-4000-8000-000000000020",
    "conceptId": "60000000-0000-4000-8000-000000000021",
    "diagnosisRole": "primary",
    "certaintyCode": "working",
    "assertedAt": "2026-11-29T02:00:00Z",
    "codeSystem": "http://hl7.org/fhir/sid/icd-10",
    "code": "R69",
    "display": "Contoh kode sintetis",
    "status": "draft",
    "revisionNo": 2,
    "version": 2
  },
  "meta": {
    "traceId": "demo-clinical"
  }
}
```

### holistikSetPrimaryDiagnosis

`POST /encounters/{id}/diagnoses/set-primary` → 200. Izin: clinical.diagnosis.write. Lock Encounter dan affected diagnosis dalam urutan deterministik; target eligible confirmed; demote old primary atomik, preserve history. Expected versions lengkap untuk affected rows; tidak promote working otomatis.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Mutasi child berkoordinasi dengan lock Encounter agar close tidak berlomba; idempotency, audit/outbox atomik; after finished hanya amendment/followup sah. If-Match kandidat; 409 baseline, 412/428 belum freeze.

Trace Doc16/17/18/38/39, TR-06-02. C08 M05/M02; FR-003/009/032/067; Condition ICD-10 dan Encounter.diagnosis sesuai profil; diagnosis klaim terpisah; PKP4#01 PKP5#01; EA terminology/clinical; UAT-C02. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak duplikasi, stale/state invalid ditolak, rollback dan histori terjaga. Lock Encounter dan affected diagnosis dalam urutan deterministik; target eligible confirmed; demote old primary atomik, preserve history. Expected versions lengkap untuk affected rows; tidak promote working otomatis. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
{
  "diagnosisId": "60000000-0000-4000-8000-000000000022",
  "reason": "Klarifikasi sintetis",
  "expectedDiagnosisVersions": [
    {
      "id": "60000000-0000-4000-8000-000000000022",
      "version": 1
    }
  ]
}
```

Response example:
```json
{
  "data": {
    "encounterId": "60000000-0000-4000-8000-000000000023",
    "primaryDiagnosisId": "60000000-0000-4000-8000-000000000024",
    "affected": [],
    "encounterVersion": 1
  },
  "meta": {
    "traceId": "demo-clinical"
  }
}
```

### holistikListDiagnoses

`GET /encounters/{id}/diagnoses` → 200. Izin: clinical.read. Current clinical diagnosis per Encounter; status, certainty dan role eksplisit; bukan claim coding.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Read-only scoped. 

Trace Doc16/17/18/38/39, TR-06-02. C08 M05/M02; FR-003/009/032/067; Condition ICD-10 dan Encounter.diagnosis sesuai profil; diagnosis klaim terpisah; PKP4#01 PKP5#01; EA terminology/clinical; UAT-C02. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; filter dan masking benar. Current clinical diagnosis per Encounter; status, certainty dan role eksplisit; bukan claim coding. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "id": "60000000-0000-4000-8000-000000000025",
      "encounterId": "60000000-0000-4000-8000-000000000026",
      "conceptId": "60000000-0000-4000-8000-000000000027",
      "diagnosisRole": "primary",
      "certaintyCode": "working",
      "assertedAt": "2026-11-29T02:00:00Z",
      "codeSystem": "http://hl7.org/fhir/sid/icd-10",
      "code": "R69",
      "display": "Contoh kode sintetis",
      "status": "draft",
      "revisionNo": 1,
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-clinical",
    "nextCursor": null
  }
}
```

### signClinicalNote

`POST /clinical/notes/{id}/sign` → 200. Izin: clinical.note.sign. P08 ID baseline. Local authenticated attestation hanya sesuai policy sah; lock note + Encounter, validate signer/author, completeness, exact source versions, hash canonical snapshot. External TTE 202 intent hanya jika adapter disetujui; verified callback exact revision/hash/identity; stale tidak sign. Hash bukan TTE.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Mutasi child berkoordinasi dengan lock Encounter agar close tidak berlomba; idempotency, audit/outbox atomik; after finished hanya amendment/followup sah. If-Match kandidat; 409 baseline, 412/428 belum freeze.

Trace Doc16/17/18/38/39, TR-06-01. C06/C07/C09/C23/C24 M02/M05; FR-009/013/042/074; FHIR Condition/Observation/ClinicalImpression hanya binding yang sesuai, bukan SOAP blob; BPJS field sesuai kontrak; PKP4#01/#02/#03, PKP12#01/#02/#03; EA clinical/RME/signing; UAT-C01. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak duplikasi, stale/state invalid ditolak, rollback dan histori terjaga. P08 ID baseline. Local authenticated attestation hanya sesuai policy sah; lock note + Encounter, validate signer/author, completeness, exact source versions, hash canonical snapshot. External TTE 202 intent hanya jika adapter disetujui; verified callback exact revision/hash/identity; stale tidak sign. Hash bukan TTE. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
{
  "confirmation": true,
  "expectedRevision": 1
}
```

Response example:
```json
{
  "data": {
    "id": "60000000-0000-4000-8000-000000000028",
    "encounterId": "60000000-0000-4000-8000-000000000029",
    "noteType": "SOAP",
    "schemaVersion": "demo-v1",
    "effectiveAt": "2026-11-29T02:00:00Z",
    "authorPractitionerId": "60000000-0000-4000-8000-000000000030",
    "status": "signed",
    "revisionNo": 1,
    "version": 2,
    "examFindings": [],
    "sourceLinks": [],
    "signedAt": "2026-11-29T02:00:00Z",
    "signatureId": "60000000-0000-4000-8000-000000000031"
  },
  "meta": {
    "traceId": "demo-clinical"
  }
}
```

### holistikGetSignatureIntent

`GET /clinical/signature-intents/{id}` → 200. Izin: clinical.note.read. Status intent scoped; pending bukan signed. Provider ACK private adapter, tidak bisa diisi FE. Stale callback tidak mengubah note.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Read-only scoped. 

Trace Doc16/17/18/38/39, TR-06-01. C06/C07/C09/C23/C24 M02/M05; FR-009/013/042/074; FHIR Condition/Observation/ClinicalImpression hanya binding yang sesuai, bukan SOAP blob; BPJS field sesuai kontrak; PKP4#01/#02/#03, PKP12#01/#02/#03; EA clinical/RME/signing; UAT-C01. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; filter dan masking benar. Status intent scoped; pending bukan signed. Provider ACK private adapter, tidak bisa diisi FE. Stale callback tidak mengubah note. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "id": "60000000-0000-4000-8000-000000000034",
    "recordId": "60000000-0000-4000-8000-000000000035",
    "expectedRevision": 1,
    "status": "pending",
    "version": 1
  },
  "meta": {
    "traceId": "demo-clinical"
  }
}
```

### addClinicalAddendum

`POST /clinical/notes/{id}/addenda` → 201. Izin: clinical.note.amend. P09 ID baseline. Original harus signed, referensi exact revision, author server, authorization cross-author sesuai SOP. Addendum draft sendiri; original tidak berubah.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Mutasi child berkoordinasi dengan lock Encounter agar close tidak berlomba; idempotency, audit/outbox atomik; after finished hanya amendment/followup sah. If-Match kandidat; 409 baseline, 412/428 belum freeze.

Trace Doc16/17/18/38/39, TR-06-01. C06/C07/C09/C23/C24 M02/M05; FR-009/013/042/074; FHIR Condition/Observation/ClinicalImpression hanya binding yang sesuai, bukan SOAP blob; BPJS field sesuai kontrak; PKP4#01/#02/#03, PKP12#01/#02/#03; EA clinical/RME/signing; UAT-C01. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak duplikasi, stale/state invalid ditolak, rollback dan histori terjaga. P09 ID baseline. Original harus signed, referensi exact revision, author server, authorization cross-author sesuai SOP. Addendum draft sendiri; original tidak berubah. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
{
  "originalRevisionNo": 1,
  "reason": "Klarifikasi sintetis",
  "correctionText": "Tambahan sintetis",
  "effectiveAt": "2026-11-29T02:00:00Z"
}
```

Response example:
```json
{
  "data": {
    "id": "60000000-0000-4000-8000-000000000036",
    "noteId": "60000000-0000-4000-8000-000000000037",
    "originalRevisionNo": 1,
    "reason": "Klarifikasi sintetis",
    "correctionText": "Tambahan sintetis",
    "effectiveAt": "2026-11-29T02:00:00Z",
    "authorPractitionerId": "60000000-0000-4000-8000-000000000038",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-clinical"
  }
}
```

### holistikSignClinicalAddendum

`POST /clinical/note-addenda/{id}/sign` → 200. Izin: clinical.note.sign. Sign addendum terpisah, exact version dan authority; NoteAddendumSigned; tandai summary reconciliation bila relevan. After close hanya amendment yang sah; tidak reopen.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Mutasi child berkoordinasi dengan lock Encounter agar close tidak berlomba; idempotency, audit/outbox atomik; after finished hanya amendment/followup sah. If-Match kandidat; 409 baseline, 412/428 belum freeze.

Trace Doc16/17/18/38/39, TR-06-01. C06/C07/C09/C23/C24 M02/M05; FR-009/013/042/074; FHIR Condition/Observation/ClinicalImpression hanya binding yang sesuai, bukan SOAP blob; BPJS field sesuai kontrak; PKP4#01/#02/#03, PKP12#01/#02/#03; EA clinical/RME/signing; UAT-C01. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak duplikasi, stale/state invalid ditolak, rollback dan histori terjaga. Sign addendum terpisah, exact version dan authority; NoteAddendumSigned; tandai summary reconciliation bila relevan. After close hanya amendment yang sah; tidak reopen. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "id": "60000000-0000-4000-8000-000000000039",
    "noteId": "60000000-0000-4000-8000-000000000040",
    "originalRevisionNo": 1,
    "reason": "Klarifikasi sintetis",
    "correctionText": "Tambahan sintetis",
    "effectiveAt": "2026-11-29T02:00:00Z",
    "authorPractitionerId": "60000000-0000-4000-8000-000000000041",
    "status": "signed",
    "version": 1
  },
  "meta": {
    "traceId": "demo-clinical"
  }
}
```

### createCarePlan

`POST /clinical/care-plans` → 201. Izin: careplan.write. P10 ID baseline. Owner dan assigned practitioner berwenang same org; period valid, source note pinned, goal target value perlu unit jika applicable; goalRef resolved server; ref format belum freeze; draft bukan actual.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Mutasi child berkoordinasi dengan lock Encounter agar close tidak berlomba; idempotency, audit/outbox atomik; after finished hanya amendment/followup sah. 

Trace Doc16/17/18/38/39, TR-06-03. C10 M05/M06; FR-012/076; Goal/CarePlan/instruksi jika profil sesuai; BPJS internal kecuali kontrak; PKP5#01–03 PKP4#03; EA care workflow; UAT-C03. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak duplikasi, stale/state invalid ditolak, rollback dan histori terjaga. P10 ID baseline. Owner dan assigned practitioner berwenang same org; period valid, source note pinned, goal target value perlu unit jika applicable; goalRef resolved server; ref format belum freeze; draft bukan actual. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
{
  "encounterId": "60000000-0000-4000-8000-000000000042",
  "ownerPractitionerId": "60000000-0000-4000-8000-000000000043",
  "intent": "plan",
  "periodStart": "2026-11-29T02:00:00Z",
  "goals": [
    {
      "description": "Tujuan sintetis",
      "priority": "routine",
      "ownerId": "60000000-0000-4000-8000-000000000047"
    }
  ],
  "activities": [
    {
      "activityType": "education",
      "description": "Tujuan sintetis",
      "assignedPractitionerId": "60000000-0000-4000-8000-000000000048"
    }
  ]
}
```

Response example:
```json
{
  "data": {
    "id": "60000000-0000-4000-8000-000000000044",
    "encounterId": "60000000-0000-4000-8000-000000000045",
    "ownerPractitionerId": "60000000-0000-4000-8000-000000000046",
    "intent": "plan",
    "periodStart": "2026-11-29T02:00:00Z",
    "goals": [],
    "activities": [],
    "status": "draft",
    "planVersion": 1,
    "version": 1
  },
  "meta": {
    "traceId": "demo-clinical"
  }
}
```

### holistikActivateCarePlan

`POST /clinical/care-plans/{id}/activate` → 200. Izin: careplan.approve. Validate owner, goals, activities dan period; snapshot versi approved; no overwrite approved plan.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Mutasi child berkoordinasi dengan lock Encounter agar close tidak berlomba; idempotency, audit/outbox atomik; after finished hanya amendment/followup sah. If-Match kandidat; 409 baseline, 412/428 belum freeze.

Trace Doc16/17/18/38/39, TR-06-03. C10 M05/M06; FR-012/076; Goal/CarePlan/instruksi jika profil sesuai; BPJS internal kecuali kontrak; PKP5#01–03 PKP4#03; EA care workflow; UAT-C03. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak duplikasi, stale/state invalid ditolak, rollback dan histori terjaga. Validate owner, goals, activities dan period; snapshot versi approved; no overwrite approved plan. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "id": "60000000-0000-4000-8000-000000000049",
    "encounterId": "60000000-0000-4000-8000-000000000050",
    "ownerPractitionerId": "60000000-0000-4000-8000-000000000051",
    "intent": "plan",
    "periodStart": "2026-11-29T02:00:00Z",
    "goals": [],
    "activities": [],
    "status": "active",
    "planVersion": 1,
    "version": 1
  },
  "meta": {
    "traceId": "demo-clinical"
  }
}
```

### holistikReviseCarePlan

`POST /clinical/care-plans/{id}/revisions` → 201. Izin: careplan.write. Append revision, preserve prior approved plan and performed activity; validate references; state of revised plan/approval policy pending freeze.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Mutasi child berkoordinasi dengan lock Encounter agar close tidak berlomba; idempotency, audit/outbox atomik; after finished hanya amendment/followup sah. If-Match kandidat; 409 baseline, 412/428 belum freeze.

Trace Doc16/17/18/38/39, TR-06-03. C10 M05/M06; FR-012/076; Goal/CarePlan/instruksi jika profil sesuai; BPJS internal kecuali kontrak; PKP5#01–03 PKP4#03; EA care workflow; UAT-C03. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak duplikasi, stale/state invalid ditolak, rollback dan histori terjaga. Append revision, preserve prior approved plan and performed activity; validate references; state of revised plan/approval policy pending freeze. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
{
  "reason": "Klarifikasi sintetis",
  "changes": {
    "periodEnd": "2026-12-01T02:00:00Z"
  }
}
```

Response example:
```json
{
  "data": {
    "id": "60000000-0000-4000-8000-000000000052",
    "encounterId": "60000000-0000-4000-8000-000000000053",
    "ownerPractitionerId": "60000000-0000-4000-8000-000000000054",
    "intent": "plan",
    "periodStart": "2026-11-29T02:00:00Z",
    "goals": [],
    "activities": [],
    "status": "draft",
    "planVersion": 1,
    "version": 1
  },
  "meta": {
    "traceId": "demo-clinical"
  }
}
```

### holistikCompleteCareActivity

`POST /care-activities/{id}/complete` → 200. Izin: careplan.perform. Actual performedRef wajib dan tenant-safe; order bukan bukti actual; completed once; no duplicate charge. Outcome persistence candidate.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Mutasi child berkoordinasi dengan lock Encounter agar close tidak berlomba; idempotency, audit/outbox atomik; after finished hanya amendment/followup sah. If-Match kandidat; 409 baseline, 412/428 belum freeze.

Trace Doc16/17/18/38/39, TR-06-03. C10 M05/M06; FR-012/076; Goal/CarePlan/instruksi jika profil sesuai; BPJS internal kecuali kontrak; PKP5#01–03 PKP4#03; EA care workflow; UAT-C03. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak duplikasi, stale/state invalid ditolak, rollback dan histori terjaga. Actual performedRef wajib dan tenant-safe; order bukan bukti actual; completed once; no duplicate charge. Outcome persistence candidate. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
{
  "performedRef": "60000000-0000-4000-8000-000000000055",
  "completedAt": "2026-11-29T02:00:00Z",
  "outcome": "partial"
}
```

Response example:
```json
{
  "data": {
    "id": "60000000-0000-4000-8000-000000000056",
    "activityType": "education",
    "description": "Tujuan sintetis",
    "assignedPractitionerId": "60000000-0000-4000-8000-000000000057",
    "status": "completed",
    "version": 1,
    "performedRef": "60000000-0000-4000-8000-000000000055",
    "completedAt": "2026-11-29T02:00:00Z"
  },
  "meta": {
    "traceId": "demo-clinical"
  }
}
```

### holistikEvaluateCarePlan

`POST /clinical/care-plans/{id}/evaluations` → 201. Izin: careplan.evaluate. Goal/activity bila diisi harus milik plan; evidence refs exact version; evaluasi append-only, bukan auto completion.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Mutasi child berkoordinasi dengan lock Encounter agar close tidak berlomba; idempotency, audit/outbox atomik; after finished hanya amendment/followup sah. If-Match kandidat; 409 baseline, 412/428 belum freeze.

Trace Doc16/17/18/38/39, TR-06-03. C10 M05/M06; FR-012/076; Goal/CarePlan/instruksi jika profil sesuai; BPJS internal kecuali kontrak; PKP5#01–03 PKP4#03; EA care workflow; UAT-C03. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak duplikasi, stale/state invalid ditolak, rollback dan histori terjaga. Goal/activity bila diisi harus milik plan; evidence refs exact version; evaluasi append-only, bukan auto completion. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
{
  "evaluatedAt": "2026-11-29T02:00:00Z",
  "outcome": "achieved",
  "evidenceRefs": [],
  "narrative": "Evaluasi sintetis"
}
```

Response example:
```json
{
  "data": {
    "id": "60000000-0000-4000-8000-000000000058",
    "carePlanId": "60000000-0000-4000-8000-000000000059",
    "evaluatedAt": "2026-11-29T02:00:00Z",
    "outcome": "achieved",
    "evidenceRefs": [],
    "narrative": "Evaluasi sintetis"
  },
  "meta": {
    "traceId": "demo-clinical"
  }
}
```

### holistikListCarePlans

`GET /encounters/{id}/care-plans` → 200. Izin: clinical.read. Plan, activity and actual evidence scoped; no assumption completed from order alone.

Org/actor/practitioner dari sesi; same-org FK, scope unit/purpose, privilege; no-store dan audit tanpa PHI raw. Read-only scoped. 

Trace Doc16/17/18/38/39, TR-06-03. C10 M05/M06; FR-012/076; Goal/CarePlan/instruksi jika profil sesuai; BPJS internal kecuali kontrak; PKP5#01–03 PKP4#03; EA care workflow; UAT-C03. EP internal kandidat, evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; filter dan masking benar. Plan, activity and actual evidence scoped; no assumption completed from order alone. DTO, enum, permission, signature policy belum freeze.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "id": "60000000-0000-4000-8000-000000000060",
      "encounterId": "60000000-0000-4000-8000-000000000061",
      "ownerPractitionerId": "60000000-0000-4000-8000-000000000062",
      "intent": "plan",
      "periodStart": "2026-11-29T02:00:00Z",
      "goals": [],
      "activities": [],
      "status": "draft",
      "planVersion": 1,
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-clinical",
    "nextCursor": null
  }
}
```

## Freeze blockers

DTO P06–P10 baseline, author/signer role, attestation vs legally valid TTE, provider callback, note template/completeness, terminology/diagnosis certainty, primary switch guard, plan goalRef temporary vs persisted ID, care activity outcome, approval, after-close amendment policy, 409 vs 412/428. Consent procedure and actual procedure, resume and P15 not implemented in this batch. Examples synthetic independent; UAT not run.
