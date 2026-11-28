# Clinical care extension v0.10.0-draft

43 operasi Doc18 TR-06-01–08 (31 + 12). P06–P10 IDs baseline; DTO kandidat. [OpenAPI](../../openapi/clinical-extension.json) | [Registry](../../openapi/clinical-catalog.json) | [Postman](../../postman/clinical-extension.postman_collection.json) | [Konvensi](../contract-conventions.md).

## Alur

SOAP/CPPT draft → link exact source revision → sign exact snapshot → addendum signed bila perlu koreksi. Diagnosis working tidak otomatis confirmed; primary confirmed unik, switch atomik. CarePlan goal → activity planned → actual evidence → evaluation, bukan order dianggap performed. Semua child mutation berkoordinasi dengan Encounter close. P11 existing visit candidate tidak diduplikasi; procedure, P12, safety dan edukasi ditambahkan. Resume, certificate, followup dan P15 ditambahkan pada batch 3.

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

DTO P06–P10 baseline, author/signer role, attestation vs legally valid TTE, provider callback, note template/completeness, terminology/diagnosis certainty, primary switch guard, plan goalRef temporary vs persisted ID, care activity outcome, approval, after-close amendment policy, 409 vs 412/428. Procedure and consent contracts are drafts; resume and P15 now covered in batch 3. Examples synthetic independent; UAT not run.


## Batch 2 — C11–C17

P11 canonical [Visit Extension](../../openapi/visit-extension.json), now v0.5.1-draft. Tidak ada duplikasi endpoint. Procedure consent extension (Doc18/TR-06-05): for procedure category/purpose, require procedureOrderId, orderVersion, explanationId and exact template/scope/authority. Existing general-service request unchanged. For revoke, consentId, reason and If-Match required; verify existing procedure binding and coordinate order/consent lock. Refusal/revoke blocks prospective action; in-progress outcome follows safety SOP, do not erase actual. Explanation is not consent decision. How consentRecordId is provisioned before explanation and category discriminator need freeze. No generic override.

| Method | Path | Operation ID |
|---|---|---|
| POST | `/clinical/procedures/orders` | holistikCreateProcedureOrder |
| POST | `/procedures/{id}/order` | holistikSignProcedureOrder |
| POST | `/procedures/{id}/accept` | holistikAcceptProcedureOrder |
| POST | `/procedures/{id}/cancel` | holistikCancelProcedureOrder |
| POST | `/procedures/{id}/consent-explanations` | holistikRecordProcedureConsentExplanation |
| POST | `/procedures/{id}/start` | holistikStartProcedure |
| POST | `/procedures/{id}/perform` | recordPerformedProcedureProposed |
| GET | `/encounters/{id}/procedures` | holistikListProcedures |
| POST | `/encounters/{id}/escalations` | holistikCreateEscalation |
| POST | `/clinical/escalations/{id}/transitions` | holistikUpdateEscalation |
| POST | `/encounters/{id}/educations` | holistikRecordEducation |
| POST | `/encounters/{id}/counseling` | holistikRecordCounseling |
| GET | `/encounters/{id}/education-history` | holistikListEducationHistory |

### holistikCreateProcedureOrder

`POST /clinical/procedures/orders` → 201. Izin: procedure.order. Draft order, service active/licensed, privilege, site and terminology according to approved master. Server derives consent and protocol; no charge or stock effect.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose dan no-store. Koordinasi Encounter lock, idempotency, audit/outbox atomik, after finished hanya authorized amendment/follow-up. 

Trace Doc16/17/18/38/39 TR-06-04; C11/C12 M05/M02; FR-016/025/074; ServiceRequest order, Procedure actual ICD-9-CM sesuai profil, usedCode KFA jika berlaku; BPJS actual sesuai kontrak; PKP5#02 PMKP2#01/#04/#05; EA procedure/inventory/billing; UAT-C04. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry tanpa duplikasi, state/version guard, rollback, preserve actual. Draft order, service active/licensed, privilege, site and terminology according to approved master. Server derives consent and protocol; no charge or stock effect.

Request example:
```json
{
  "encounterId": "61000000-0000-4000-8000-000000000001",
  "serviceId": "61000000-0000-4000-8000-000000000002",
  "indicationText": "Contoh sintetis",
  "priorityCode": "routine"
}
```

Response example:
```json
{
  "data": {
    "id": "61000000-0000-4000-8000-000000000003",
    "encounterId": "61000000-0000-4000-8000-000000000001",
    "serviceId": "61000000-0000-4000-8000-000000000002",
    "indicationText": "Contoh sintetis",
    "priorityCode": "routine",
    "status": "draft",
    "requiresConsent": true,
    "version": 1,
    "ordererId": "61000000-0000-4000-8000-000000000006"
  },
  "meta": {
    "traceId": "demo-procedure"
  }
}
```

### holistikSignProcedureOrder

`POST /procedures/{id}/order` → 200. Izin: procedure.order.sign. Draft to ordered; verify active service, orderer privilege and exact version/signature under Encounter lock; no actual event.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose dan no-store. Koordinasi Encounter lock, idempotency, audit/outbox atomik, after finished hanya authorized amendment/follow-up. If-Match kandidat, 409 baseline; 412/428 belum freeze.

Trace Doc16/17/18/38/39 TR-06-04; C11/C12 M05/M02; FR-016/025/074; ServiceRequest order, Procedure actual ICD-9-CM sesuai profil, usedCode KFA jika berlaku; BPJS actual sesuai kontrak; PKP5#02 PMKP2#01/#04/#05; EA procedure/inventory/billing; UAT-C04. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry tanpa duplikasi, state/version guard, rollback, preserve actual. Draft to ordered; verify active service, orderer privilege and exact version/signature under Encounter lock; no actual event.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "id": "61000000-0000-4000-8000-000000000007",
    "encounterId": "61000000-0000-4000-8000-000000000008",
    "serviceId": "61000000-0000-4000-8000-000000000009",
    "indicationText": "Contoh sintetis",
    "priorityCode": "routine",
    "status": "ordered",
    "requiresConsent": true,
    "version": 1,
    "ordererId": "61000000-0000-4000-8000-000000000010"
  },
  "meta": {
    "traceId": "demo-procedure"
  }
}
```

### holistikAcceptProcedureOrder

`POST /procedures/{id}/accept` → 200. Izin: procedure.perform. Ordered to accepted; assigned authorized role/unit, current version; acceptance not performed.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose dan no-store. Koordinasi Encounter lock, idempotency, audit/outbox atomik, after finished hanya authorized amendment/follow-up. If-Match kandidat, 409 baseline; 412/428 belum freeze.

Trace Doc16/17/18/38/39 TR-06-04; C11/C12 M05/M02; FR-016/025/074; ServiceRequest order, Procedure actual ICD-9-CM sesuai profil, usedCode KFA jika berlaku; BPJS actual sesuai kontrak; PKP5#02 PMKP2#01/#04/#05; EA procedure/inventory/billing; UAT-C04. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry tanpa duplikasi, state/version guard, rollback, preserve actual. Ordered to accepted; assigned authorized role/unit, current version; acceptance not performed.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "id": "61000000-0000-4000-8000-000000000011",
    "encounterId": "61000000-0000-4000-8000-000000000012",
    "serviceId": "61000000-0000-4000-8000-000000000013",
    "indicationText": "Contoh sintetis",
    "priorityCode": "routine",
    "status": "accepted",
    "requiresConsent": true,
    "version": 1,
    "ordererId": "61000000-0000-4000-8000-000000000014"
  },
  "meta": {
    "traceId": "demo-procedure"
  }
}
```

### holistikCancelProcedureOrder

`POST /procedures/{id}/cancel` → 200. Izin: procedure.order. Before actual start only per SOP; no delete; in progress must document actual/aborted outcome and safety response, not cancel as if never occurred.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose dan no-store. Koordinasi Encounter lock, idempotency, audit/outbox atomik, after finished hanya authorized amendment/follow-up. If-Match kandidat, 409 baseline; 412/428 belum freeze.

Trace Doc16/17/18/38/39 TR-06-04; C11/C12 M05/M02; FR-016/025/074; ServiceRequest order, Procedure actual ICD-9-CM sesuai profil, usedCode KFA jika berlaku; BPJS actual sesuai kontrak; PKP5#02 PMKP2#01/#04/#05; EA procedure/inventory/billing; UAT-C04. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry tanpa duplikasi, state/version guard, rollback, preserve actual. Before actual start only per SOP; no delete; in progress must document actual/aborted outcome and safety response, not cancel as if never occurred.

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
    "id": "61000000-0000-4000-8000-000000000015",
    "encounterId": "61000000-0000-4000-8000-000000000016",
    "serviceId": "61000000-0000-4000-8000-000000000017",
    "indicationText": "Contoh sintetis",
    "priorityCode": "routine",
    "status": "cancelled",
    "requiresConsent": true,
    "version": 1,
    "ordererId": "61000000-0000-4000-8000-000000000018"
  },
  "meta": {
    "traceId": "demo-procedure"
  }
}
```

### holistikRecordProcedureConsentExplanation

`POST /procedures/{id}/consent-explanations` → 201. Izin: clinical.consent.write. Explanation refers to same patient, order revision, consent record and active template. Guardian authority checked. Explanation is not decision. P11 is owned by Visit Extension, reused without duplicate endpoint. How pending consent record is created before explanation needs freeze.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose dan no-store. Koordinasi Encounter lock, idempotency, audit/outbox atomik, after finished hanya authorized amendment/follow-up. If-Match kandidat, 409 baseline; 412/428 belum freeze.

Trace Doc16/17/18/38/39 TR-06-05; C13/C14 M21/M05; FR-008/074; Consent jika profil meminta; BPJS internal kecuali kontrak/hukum; PKP2#01 PKP12#03; EA consent; UAT-C05. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry tanpa duplikasi, state/version guard, rollback, preserve actual. Explanation refers to same patient, order revision, consent record and active template. Guardian authority checked. Explanation is not decision. P11 is owned by Visit Extension, reused without duplicate endpoint. How pending consent record is created before explanation needs freeze.

Request example:
```json
{
  "consentRecordId": "61000000-0000-4000-8000-000000000019",
  "templateVersionId": "61000000-0000-4000-8000-000000000020",
  "indicationText": "Contoh sintetis",
  "procedureText": "Contoh sintetis",
  "benefitText": "Contoh sintetis",
  "riskText": "Contoh sintetis",
  "alternativeText": "Contoh sintetis",
  "noTreatmentConsequence": "Contoh sintetis",
  "explainedAt": "2026-11-29T02:00:00Z",
  "recipientType": "patient",
  "comprehensionStatus": "acknowledged"
}
```

Response example:
```json
{
  "data": {
    "id": "61000000-0000-4000-8000-000000000021",
    "procedureOrderId": "61000000-0000-4000-8000-000000000022",
    "orderVersion": 1,
    "consentRecordId": "61000000-0000-4000-8000-000000000019",
    "templateVersionId": "61000000-0000-4000-8000-000000000020",
    "explainedAt": "2026-11-29T02:00:00Z",
    "recipientType": "patient",
    "comprehensionStatus": "acknowledged",
    "explainedBy": "61000000-0000-4000-8000-000000000025",
    "version": 1,
    "indicationText": "Contoh sintetis",
    "procedureText": "Contoh sintetis",
    "benefitText": "Contoh sintetis",
    "riskText": "Contoh sintetis",
    "alternativeText": "Contoh sintetis",
    "noTreatmentConsequence": "Contoh sintetis"
  },
  "meta": {
    "traceId": "demo-procedure"
  }
}
```

### holistikStartProcedure

`POST /procedures/{id}/start` → 200. Izin: procedure.perform. Accepted to in_progress; lock order and effective consent plus Encounter, privilege, identity, site/checklist per approved protocol. Refusal/revocation before start blocks prospective act; general consent not enough. No UI bypass; emergency exception separate lawful SOP.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose dan no-store. Koordinasi Encounter lock, idempotency, audit/outbox atomik, after finished hanya authorized amendment/follow-up. If-Match kandidat, 409 baseline; 412/428 belum freeze.

Trace Doc16/17/18/38/39 TR-06-04; C11/C12 M05/M02; FR-016/025/074; ServiceRequest order, Procedure actual ICD-9-CM sesuai profil, usedCode KFA jika berlaku; BPJS actual sesuai kontrak; PKP5#02 PMKP2#01/#04/#05; EA procedure/inventory/billing; UAT-C04. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry tanpa duplikasi, state/version guard, rollback, preserve actual. Accepted to in_progress; lock order and effective consent plus Encounter, privilege, identity, site/checklist per approved protocol. Refusal/revocation before start blocks prospective act; general consent not enough. No UI bypass; emergency exception separate lawful SOP.

Request example:
```json
{
  "identityConfirmed": true,
  "performedStart": "2026-11-29T02:00:00Z"
}
```

Response example:
```json
{
  "data": {
    "id": "61000000-0000-4000-8000-000000000026",
    "encounterId": "61000000-0000-4000-8000-000000000027",
    "serviceId": "61000000-0000-4000-8000-000000000028",
    "indicationText": "Contoh sintetis",
    "priorityCode": "routine",
    "status": "in_progress",
    "requiresConsent": true,
    "version": 1,
    "ordererId": "61000000-0000-4000-8000-000000000029"
  },
  "meta": {
    "traceId": "demo-procedure"
  }
}
```

### recordPerformedProcedureProposed

`POST /procedures/{id}/perform` → 201. Izin: procedure.perform. P12 candidate. One terminal actual per order (initial policy); require started order, actual times, outcome, complication status and evidence; performedEnd conditional per SOP. Revoke after start requires safety handling and truthful actual outcome; not blind authorization bypass. If unauthorized actual already happened, separate incident/correction workflow (not defined here). Positive quantity, valid unit and unique sourceLineKey; actual consumption even aborted if real. Clinical event/audit/outbox atomic; inventory/billing idempotent downstream, posting failure never erases clinical fact.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose dan no-store. Koordinasi Encounter lock, idempotency, audit/outbox atomik, after finished hanya authorized amendment/follow-up. If-Match kandidat, 409 baseline; 412/428 belum freeze.

Trace Doc16/17/18/38/39 TR-06-04; C11/C12 M05/M02; FR-016/025/074; ServiceRequest order, Procedure actual ICD-9-CM sesuai profil, usedCode KFA jika berlaku; BPJS actual sesuai kontrak; PKP5#02 PMKP2#01/#04/#05; EA procedure/inventory/billing; UAT-C04. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry tanpa duplikasi, state/version guard, rollback, preserve actual. P12 candidate. One terminal actual per order (initial policy); require started order, actual times, outcome, complication status and evidence; performedEnd conditional per SOP. Revoke after start requires safety handling and truthful actual outcome; not blind authorization bypass. If unauthorized actual already happened, separate incident/correction workflow (not defined here). Positive quantity, valid unit and unique sourceLineKey; actual consumption even aborted if real. Clinical event/audit/outbox atomic; inventory/billing idempotent downstream, posting failure never erases clinical fact.

Request example:
```json
{
  "outcomeStatus": "performed",
  "performedStart": "2026-11-29T02:00:00Z",
  "complicationStatus": "none",
  "identityVerified": true,
  "consumptions": [
    {
      "itemId": "61000000-0000-4000-8000-000000000035",
      "quantity": "1",
      "unitConceptId": "61000000-0000-4000-8000-000000000036",
      "sourceLineKey": "demo-line-1"
    }
  ],
  "performedEnd": "2026-11-29T02:10:00Z"
}
```

Response example:
```json
{
  "data": {
    "id": "61000000-0000-4000-8000-000000000030",
    "procedureOrderId": "61000000-0000-4000-8000-000000000031",
    "encounterId": "61000000-0000-4000-8000-000000000032",
    "performerId": "61000000-0000-4000-8000-000000000033",
    "outcomeStatus": "performed",
    "performedStart": "2026-11-29T02:00:00Z",
    "complicationStatus": "none",
    "identityVerified": true,
    "consumptions": [
      {
        "itemId": "61000000-0000-4000-8000-000000000035",
        "quantity": "1",
        "unitConceptId": "61000000-0000-4000-8000-000000000036",
        "sourceLineKey": "demo-line-1"
      }
    ],
    "eventRevision": 1,
    "sourceEventId": "61000000-0000-4000-8000-000000000034",
    "inventoryPostingStatus": "pending",
    "billingPostingStatus": "pending",
    "version": 1,
    "performedEnd": "2026-11-29T02:10:00Z"
  },
  "meta": {
    "traceId": "demo-procedure"
  }
}
```

### holistikListProcedures

`GET /encounters/{id}/procedures` → 200. Izin: clinical.read. Separate order, actual and posting status; scope/role/purpose; no inference that order is performed.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose dan no-store. Read-only scoped. 

Trace Doc16/17/18/38/39 TR-06-04; C11/C12 M05/M02; FR-016/025/074; ServiceRequest order, Procedure actual ICD-9-CM sesuai profil, usedCode KFA jika berlaku; BPJS actual sesuai kontrak; PKP5#02 PMKP2#01/#04/#05; EA procedure/inventory/billing; UAT-C04. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, scope dan masking benar. Separate order, actual and posting status; scope/role/purpose; no inference that order is performed.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "order": {
        "id": "61000000-0000-4000-8000-000000000037",
        "encounterId": "61000000-0000-4000-8000-000000000038",
        "serviceId": "61000000-0000-4000-8000-000000000039",
        "indicationText": "Contoh sintetis",
        "priorityCode": "routine",
        "status": "draft",
        "requiresConsent": true,
        "version": 1,
        "ordererId": "61000000-0000-4000-8000-000000000040"
      }
    }
  ],
  "meta": {
    "traceId": "demo-procedure",
    "nextCursor": null
  }
}
```

### holistikCreateEscalation

`POST /encounters/{id}/escalations` → 201. Izin: clinical.escalate. Source B07/C03/CDS or authorized clinical finding same Encounter; owner and urgency validate; immediate safety path never waits for BPJS/billing. No duplicate escalation from retry.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose dan no-store. Koordinasi Encounter lock, idempotency, audit/outbox atomik, after finished hanya authorized amendment/follow-up. If-Match kandidat, 409 baseline; 412/428 belum freeze.

Trace Doc16/17/18/38/39 TR-06-06; C15/C16/C17 M02/M05/M12; FR-014/012/055/074; Procedure edukasi, NutritionOrder jika applicable; BPJS internal kecuali kontrak; PKP7#02 PKP2#02 PKP6#01/#02; EA safety/care; UAT-C06. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry tanpa duplikasi, state/version guard, rollback, preserve actual. Source B07/C03/CDS or authorized clinical finding same Encounter; owner and urgency validate; immediate safety path never waits for BPJS/billing. No duplicate escalation from retry.

Request example:
```json
{
  "sourceKind": "screening",
  "sourceId": "61000000-0000-4000-8000-000000000041",
  "urgencyCode": "urgent",
  "triggerText": "Contoh sintetis",
  "assignedPractitionerId": "61000000-0000-4000-8000-000000000042",
  "flaggedAt": "2026-11-29T02:00:00Z"
}
```

Response example:
```json
{
  "data": {
    "id": "61000000-0000-4000-8000-000000000043",
    "encounterId": "61000000-0000-4000-8000-000000000044",
    "sourceKind": "screening",
    "sourceId": "61000000-0000-4000-8000-000000000045",
    "urgencyCode": "urgent",
    "triggerText": "Contoh sintetis",
    "assignedPractitionerId": "61000000-0000-4000-8000-000000000046",
    "flaggedAt": "2026-11-29T02:00:00Z",
    "status": "flagged",
    "version": 1
  },
  "meta": {
    "traceId": "demo-procedure"
  }
}
```

### holistikUpdateEscalation

`POST /clinical/escalations/{id}/transitions` → 200. Izin: clinical.escalate. State transitions according to approved SOP flagged/assessed/stabilizing/referred/resolved; actual action and handover evidence required as applicable. Acknowledgement alone not resolution. Referral integration in stage 07.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose dan no-store. Koordinasi Encounter lock, idempotency, audit/outbox atomik, after finished hanya authorized amendment/follow-up. If-Match kandidat, 409 baseline; 412/428 belum freeze.

Trace Doc16/17/18/38/39 TR-06-06; C15/C16/C17 M02/M05/M12; FR-014/012/055/074; Procedure edukasi, NutritionOrder jika applicable; BPJS internal kecuali kontrak; PKP7#02 PKP2#02 PKP6#01/#02; EA safety/care; UAT-C06. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry tanpa duplikasi, state/version guard, rollback, preserve actual. State transitions according to approved SOP flagged/assessed/stabilizing/referred/resolved; actual action and handover evidence required as applicable. Acknowledgement alone not resolution. Referral integration in stage 07.

Request example:
```json
{
  "action": "assess",
  "evidenceRefs": [],
  "assessedAt": "2026-11-29T02:00:00Z"
}
```

Response example:
```json
{
  "data": {
    "id": "61000000-0000-4000-8000-000000000047",
    "encounterId": "61000000-0000-4000-8000-000000000048",
    "sourceKind": "screening",
    "sourceId": "61000000-0000-4000-8000-000000000049",
    "urgencyCode": "urgent",
    "triggerText": "Contoh sintetis",
    "assignedPractitionerId": "61000000-0000-4000-8000-000000000050",
    "flaggedAt": "2026-11-29T02:00:00Z",
    "status": "assessed",
    "version": 1,
    "assessedAt": "2026-11-29T02:00:00Z"
  },
  "meta": {
    "traceId": "demo-procedure"
  }
}
```

### holistikRecordEducation

`POST /encounters/{id}/educations` → 201. Izin: clinical.education.write. Actual education delivered; concept or text required, guardian authority if guardian, language/material version and comprehension. Follow-up if not understood/unable as SOP; not automatic proof of understanding.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose dan no-store. Koordinasi Encounter lock, idempotency, audit/outbox atomik, after finished hanya authorized amendment/follow-up. If-Match kandidat, 409 baseline; 412/428 belum freeze.

Trace Doc16/17/18/38/39 TR-06-06; C15/C16/C17 M02/M05/M12; FR-014/012/055/074; Procedure edukasi, NutritionOrder jika applicable; BPJS internal kecuali kontrak; PKP7#02 PKP2#02 PKP6#01/#02; EA safety/care; UAT-C06. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry tanpa duplikasi, state/version guard, rollback, preserve actual. Actual education delivered; concept or text required, guardian authority if guardian, language/material version and comprehension. Follow-up if not understood/unable as SOP; not automatic proof of understanding.

Request example:
```json
{
  "recipientType": "patient",
  "methodCode": "Contoh sintetis",
  "languageCode": "id",
  "deliveredAt": "2026-11-29T02:00:00Z",
  "understandingStatus": "acknowledged",
  "topicText": "Topik sintetis"
}
```

Response example:
```json
{
  "data": {
    "id": "61000000-0000-4000-8000-000000000051",
    "encounterId": "61000000-0000-4000-8000-000000000052",
    "recipientType": "patient",
    "methodCode": "Contoh sintetis",
    "languageCode": "id",
    "deliveredAt": "2026-11-29T02:00:00Z",
    "understandingStatus": "acknowledged",
    "educatorId": "61000000-0000-4000-8000-000000000053",
    "version": 1,
    "topicText": "Topik sintetis"
  },
  "meta": {
    "traceId": "demo-procedure"
  }
}
```

### holistikRecordCounseling

`POST /encounters/{id}/counseling` → 201. Izin: clinical.counseling.write. Actual preventive/promotive/nutrition advice, link valid goal/followup; no inpatient diet delivery, no auto NutritionOrder unless applicable.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose dan no-store. Koordinasi Encounter lock, idempotency, audit/outbox atomik, after finished hanya authorized amendment/follow-up. If-Match kandidat, 409 baseline; 412/428 belum freeze.

Trace Doc16/17/18/38/39 TR-06-06; C15/C16/C17 M02/M05/M12; FR-014/012/055/074; Procedure edukasi, NutritionOrder jika applicable; BPJS internal kecuali kontrak; PKP7#02 PKP2#02 PKP6#01/#02; EA safety/care; UAT-C06. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry tanpa duplikasi, state/version guard, rollback, preserve actual. Actual preventive/promotive/nutrition advice, link valid goal/followup; no inpatient diet delivery, no auto NutritionOrder unless applicable.

Request example:
```json
{
  "type": "preventive",
  "needText": "Contoh sintetis",
  "recommendationText": "Contoh sintetis",
  "deliveredAt": "2026-11-29T02:00:00Z"
}
```

Response example:
```json
{
  "data": {
    "id": "61000000-0000-4000-8000-000000000054",
    "encounterId": "61000000-0000-4000-8000-000000000055",
    "type": "preventive",
    "needText": "Contoh sintetis",
    "recommendationText": "Contoh sintetis",
    "deliveredAt": "2026-11-29T02:00:00Z",
    "counselorId": "61000000-0000-4000-8000-000000000056",
    "version": 1
  },
  "meta": {
    "traceId": "demo-procedure"
  }
}
```

### holistikListEducationHistory

`GET /encounters/{id}/education-history` → 200. Izin: clinical.read. History typed education/counseling, scope/role/purpose; actual versus planned distinct.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose dan no-store. Read-only scoped. 

Trace Doc16/17/18/38/39 TR-06-06; C15/C16/C17 M02/M05/M12; FR-014/012/055/074; Procedure edukasi, NutritionOrder jika applicable; BPJS internal kecuali kontrak; PKP7#02 PKP2#02 PKP6#01/#02; EA safety/care; UAT-C06. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, scope dan masking benar. History typed education/counseling, scope/role/purpose; actual versus planned distinct.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "kind": "education",
      "record": {
        "id": "61000000-0000-4000-8000-000000000057",
        "encounterId": "61000000-0000-4000-8000-000000000058",
        "recipientType": "patient",
        "methodCode": "Contoh sintetis",
        "languageCode": "id",
        "deliveredAt": "2026-11-29T02:00:00Z",
        "understandingStatus": "acknowledged",
        "educatorId": "61000000-0000-4000-8000-000000000059",
        "version": 1
      }
    }
  ],
  "meta": {
    "traceId": "demo-procedure",
    "nextCursor": null
  }
}
```

## Freeze blockers batch 2

Consent record provisioning and category discriminator, consent/order lock and in-progress refusal, protocol/privilege, actual incident/correction workflow, P12 baseline DTO, inventory/billing transaction boundary and compensation, escalation transition enum and referral stage 07, evidence/teach-back and clinical approval. No implementation, no UAT.

## Batch 3 — C20–C22/C26

Clinical state canonical Doc10/38: arrived/in_progress/finished/cancelled. Visit v0.5.2-draft aligns worklist and query. Registration completed separate. P15 only here. Preview POST read-only, no mutation or idempotency. Hash sample placeholder synthetic; FE must use current server preview, not fixed value. 

| Method | Path | Operation ID |
|---|---|---|
| POST | `/encounters/{id}/summaries/preview` | holistikPreviewClinicalSummary |
| POST | `/encounters/{id}/summaries` | holistikCreateClinicalSummary |
| POST | `/clinical/summaries/{id}/sign` | holistikSignClinicalSummary |
| POST | `/clinical/summaries/{id}/amendments` | holistikAmendClinicalSummary |
| GET | `/encounters/{id}/summaries` | holistikListClinicalSummaries |
| POST | `/encounters/{id}/certificates` | holistikCreateMedicalCertificate |
| POST | `/clinical/certificates/{id}/issue` | holistikIssueMedicalCertificate |
| POST | `/clinical/certificates/{id}/revoke` | holistikRevokeMedicalCertificate |
| POST | `/encounters/{id}/followups` | holistikCreateFollowup |
| POST | `/clinical/followups/{id}/complete` | holistikCompleteFollowup |
| GET | `/encounters/{id}/closure-check` | holistikPreviewEncounterClosure |
| POST | `/encounters/{id}/complete` | completeOutpatientEncounter |

### holistikPreviewClinicalSummary

`POST /encounters/{id}/summaries/preview` → 200. Izin: clinical.summary.write. Read-only preview using actual source versions and applicability; missing/pending explicit, no fabricated values; no mutation or idempotency key needed; never signs.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose, no-store. Read-only scoped.

Trace Doc16/17/18/38/39 TR-06-07; C20/C21/C22 M05/M02; FR-060/013/012/014; Composition resume 88645-7, CarePlan/ServiceRequest followup if applicable; certificate not automatically Composition; BPJS sesuai kontrak; PKP5#03 PKP12#02/#03 PKP10 kandidat; EA document/workflow; UAT-C07. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, scope, actual source and masking correct. Read-only preview using actual source versions and applicability; missing/pending explicit, no fabricated values; no mutation or idempotency key needed; never signs.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "encounterId": "62000000-0000-4000-8000-000000000001",
    "sourceRefs": [],
    "missingSections": [],
    "narrativeSnapshot": {},
    "encounterVersion": 1
  },
  "meta": {
    "traceId": "demo-closure"
  }
}
```

### holistikCreateClinicalSummary

`POST /encounters/{id}/summaries` → 201. Izin: clinical.summary.write. Server validates exact source refs, authorized same-encounter or longitudinal context, applicability and template; builds canonical snapshot. Included requires kind/id/version, pending or N/A requires reason. Narrative not client authority. Draft only; own lifecycle.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose, no-store. Lock coordination Encounter, idempotency, audit/outbox atomik; after finished only authorized amendment/followup. If-Match candidate, 409 baseline; 412/428 not frozen.

Trace Doc16/17/18/38/39 TR-06-07; C20/C21/C22 M05/M02; FR-060/013/012/014; Composition resume 88645-7, CarePlan/ServiceRequest followup if applicable; certificate not automatically Composition; BPJS sesuai kontrak; PKP5#03 PKP12#02/#03 PKP10 kandidat; EA document/workflow; UAT-C07. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry without duplication, state/version guard, rollback and preserve history. Server validates exact source refs, authorized same-encounter or longitudinal context, applicability and template; builds canonical snapshot. Included requires kind/id/version, pending or N/A requires reason. Narrative not client authority. Draft only; own lifecycle.

Request example:
```json
{
  "templateVersionId": "62000000-0000-4000-8000-000000000002",
  "sourceRefs": [
    {
      "sectionCode": "diagnosis",
      "kind": "diagnosis",
      "id": "62000000-0000-4000-8000-000000000006",
      "version": 1,
      "applicabilityStatus": "included"
    }
  ],
  "dispositionCode": "home",
  "narrativeSnapshot": {}
}
```

Response example:
```json
{
  "data": {
    "id": "62000000-0000-4000-8000-000000000003",
    "encounterId": "62000000-0000-4000-8000-000000000004",
    "revisionNo": 1,
    "templateVersionId": "62000000-0000-4000-8000-000000000005",
    "sourceRefs": [
      {
        "sectionCode": "diagnosis",
        "kind": "diagnosis",
        "id": "62000000-0000-4000-8000-000000000006",
        "version": 1,
        "applicabilityStatus": "included"
      }
    ],
    "dispositionCode": "home",
    "narrativeSnapshot": {},
    "status": "draft_generated",
    "version": 1
  },
  "meta": {
    "traceId": "demo-closure"
  }
}
```

### holistikSignClinicalSummary

`POST /clinical/summaries/{id}/sign` → 200. Izin: clinical.summary.sign. Exact current source versions, authorized signer, completeness and canonical snapshot; local attestation only per approved policy; external TTE 202 intent candidate, no signed state until verified exact hash/revision/identity. One current signed summary per episode; prior preserved.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose, no-store. Lock coordination Encounter, idempotency, audit/outbox atomik; after finished only authorized amendment/followup. If-Match candidate, 409 baseline; 412/428 not frozen.

Trace Doc16/17/18/38/39 TR-06-07; C20/C21/C22 M05/M02; FR-060/013/012/014; Composition resume 88645-7, CarePlan/ServiceRequest followup if applicable; certificate not automatically Composition; BPJS sesuai kontrak; PKP5#03 PKP12#02/#03 PKP10 kandidat; EA document/workflow; UAT-C07. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry without duplication, state/version guard, rollback and preserve history. Exact current source versions, authorized signer, completeness and canonical snapshot; local attestation only per approved policy; external TTE 202 intent candidate, no signed state until verified exact hash/revision/identity. One current signed summary per episode; prior preserved.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "id": "62000000-0000-4000-8000-000000000007",
    "encounterId": "62000000-0000-4000-8000-000000000008",
    "revisionNo": 1,
    "templateVersionId": "62000000-0000-4000-8000-000000000009",
    "sourceRefs": [],
    "dispositionCode": "home",
    "narrativeSnapshot": {},
    "status": "signed",
    "version": 1,
    "contentHash": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "signedAt": "2026-11-29T02:00:00Z",
    "signatureId": "62000000-0000-4000-8000-000000000010"
  },
  "meta": {
    "traceId": "demo-closure"
  }
}
```

### holistikAmendClinicalSummary

`POST /clinical/summaries/{id}/amendments` → 201. Izin: clinical.summary.amend. Original signed immutable; new draft version, re-sign, reconcile source revisions and external delivery. After finished do not silently reopen or change actual end; reason and evidence required.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose, no-store. Lock coordination Encounter, idempotency, audit/outbox atomik; after finished only authorized amendment/followup. If-Match candidate, 409 baseline; 412/428 not frozen.

Trace Doc16/17/18/38/39 TR-06-07; C20/C21/C22 M05/M02; FR-060/013/012/014; Composition resume 88645-7, CarePlan/ServiceRequest followup if applicable; certificate not automatically Composition; BPJS sesuai kontrak; PKP5#03 PKP12#02/#03 PKP10 kandidat; EA document/workflow; UAT-C07. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry without duplication, state/version guard, rollback and preserve history. Original signed immutable; new draft version, re-sign, reconcile source revisions and external delivery. After finished do not silently reopen or change actual end; reason and evidence required.

Request example:
```json
{
  "reason": "Klarifikasi sintetis",
  "sourceRefs": [
    {
      "sectionCode": "diagnosis",
      "kind": "diagnosis",
      "id": "62000000-0000-4000-8000-000000000016",
      "version": 1,
      "applicabilityStatus": "included"
    }
  ],
  "changes": {
    "followupInstruction": "Instruksi sintetis diperbarui"
  }
}
```

Response example:
```json
{
  "data": {
    "id": "62000000-0000-4000-8000-000000000013",
    "encounterId": "62000000-0000-4000-8000-000000000014",
    "revisionNo": 2,
    "templateVersionId": "62000000-0000-4000-8000-000000000015",
    "sourceRefs": [
      {
        "sectionCode": "diagnosis",
        "kind": "diagnosis",
        "id": "62000000-0000-4000-8000-000000000016",
        "version": 1,
        "applicabilityStatus": "included"
      }
    ],
    "dispositionCode": "home",
    "narrativeSnapshot": {},
    "status": "draft_generated",
    "version": 1,
    "supersedesSummaryId": "62000000-0000-4000-8000-000000000017"
  },
  "meta": {
    "traceId": "demo-closure"
  }
}
```

### holistikListClinicalSummaries

`GET /encounters/{id}/summaries` → 200. Izin: clinical.read. Scoped versions and signed snapshot provenance; no arbitrary latest remote references.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose, no-store. Read-only scoped.

Trace Doc16/17/18/38/39 TR-06-07; C20/C21/C22 M05/M02; FR-060/013/012/014; Composition resume 88645-7, CarePlan/ServiceRequest followup if applicable; certificate not automatically Composition; BPJS sesuai kontrak; PKP5#03 PKP12#02/#03 PKP10 kandidat; EA document/workflow; UAT-C07. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, scope, actual source and masking correct. Scoped versions and signed snapshot provenance; no arbitrary latest remote references.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "id": "62000000-0000-4000-8000-000000000018",
      "encounterId": "62000000-0000-4000-8000-000000000019",
      "revisionNo": 1,
      "templateVersionId": "62000000-0000-4000-8000-000000000020",
      "sourceRefs": [],
      "dispositionCode": "home",
      "narrativeSnapshot": {},
      "status": "draft_generated",
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-closure",
    "nextCursor": null
  }
}
```

### holistikCreateMedicalCertificate

`POST /encounters/{id}/certificates` → 201. Izin: clinical.certificate.write. Draft only, clinical evidence and template, authorized doctor; validity range consistent; content canonicalized, no public file.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose, no-store. Lock coordination Encounter, idempotency, audit/outbox atomik; after finished only authorized amendment/followup. If-Match candidate, 409 baseline; 412/428 not frozen.

Trace Doc16/17/18/38/39 TR-06-07; C20/C21/C22 M05/M02; FR-060/013/012/014; Composition resume 88645-7, CarePlan/ServiceRequest followup if applicable; certificate not automatically Composition; BPJS sesuai kontrak; PKP5#03 PKP12#02/#03 PKP10 kandidat; EA document/workflow; UAT-C07. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry without duplication, state/version guard, rollback and preserve history. Draft only, clinical evidence and template, authorized doctor; validity range consistent; content canonicalized, no public file.

Request example:
```json
{
  "certificateType": "demo",
  "templateVersionId": "62000000-0000-4000-8000-000000000021",
  "reason": "Klarifikasi sintetis",
  "content": {}
}
```

Response example:
```json
{
  "data": {
    "id": "62000000-0000-4000-8000-000000000022",
    "encounterId": "62000000-0000-4000-8000-000000000023",
    "certificateType": "demo",
    "templateVersionId": "62000000-0000-4000-8000-000000000024",
    "reason": "Klarifikasi sintetis",
    "content": {},
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-closure"
  }
}
```

### holistikIssueMedicalCertificate

`POST /clinical/certificates/{id}/issue` → 200. Izin: clinical.certificate.issue. Issue only after verified signature on exact snapshot; allocate unique number and private file reference; repeat does not create duplicate. Signature acquisition/shared document engine workflow still candidate, no client ACK.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose, no-store. Lock coordination Encounter, idempotency, audit/outbox atomik; after finished only authorized amendment/followup. If-Match candidate, 409 baseline; 412/428 not frozen.

Trace Doc16/17/18/38/39 TR-06-07; C20/C21/C22 M05/M02; FR-060/013/012/014; Composition resume 88645-7, CarePlan/ServiceRequest followup if applicable; certificate not automatically Composition; BPJS sesuai kontrak; PKP5#03 PKP12#02/#03 PKP10 kandidat; EA document/workflow; UAT-C07. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry without duplication, state/version guard, rollback and preserve history. Issue only after verified signature on exact snapshot; allocate unique number and private file reference; repeat does not create duplicate. Signature acquisition/shared document engine workflow still candidate, no client ACK.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "id": "62000000-0000-4000-8000-000000000025",
    "encounterId": "62000000-0000-4000-8000-000000000026",
    "certificateType": "demo",
    "templateVersionId": "62000000-0000-4000-8000-000000000027",
    "reason": "Klarifikasi sintetis",
    "content": {},
    "status": "issued",
    "version": 1,
    "signatureId": "62000000-0000-4000-8000-000000000028",
    "fileId": "62000000-0000-4000-8000-000000000029",
    "certificateNumber": "DEMO-0001"
  },
  "meta": {
    "traceId": "demo-closure"
  }
}
```

### holistikRevokeMedicalCertificate

`POST /clinical/certificates/{id}/revoke` → 200. Izin: clinical.certificate.issue. Issued to revoked under authority; preserve number, document and audit. Reissue new record, not overwrite; invalid public access prevented.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose, no-store. Lock coordination Encounter, idempotency, audit/outbox atomik; after finished only authorized amendment/followup. If-Match candidate, 409 baseline; 412/428 not frozen.

Trace Doc16/17/18/38/39 TR-06-07; C20/C21/C22 M05/M02; FR-060/013/012/014; Composition resume 88645-7, CarePlan/ServiceRequest followup if applicable; certificate not automatically Composition; BPJS sesuai kontrak; PKP5#03 PKP12#02/#03 PKP10 kandidat; EA document/workflow; UAT-C07. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry without duplication, state/version guard, rollback and preserve history. Issued to revoked under authority; preserve number, document and audit. Reissue new record, not overwrite; invalid public access prevented.

Request example:
```json
{
  "reason": "Klarifikasi sintetis"
}
```

Response example:
```json
{
  "data": {
    "id": "62000000-0000-4000-8000-000000000030",
    "encounterId": "62000000-0000-4000-8000-000000000031",
    "certificateType": "demo",
    "templateVersionId": "62000000-0000-4000-8000-000000000032",
    "reason": "Klarifikasi sintetis",
    "content": {},
    "status": "revoked",
    "version": 1
  },
  "meta": {
    "traceId": "demo-closure"
  }
}
```

### holistikCreateFollowup

`POST /encounters/{id}/followups` → 201. Izin: clinical.followup.write. Owner valid, clinical trigger and instructions; scheduled requires dueAt per SOP, result_pending linked to appropriate source/owner; refs same context. Authorized followup can remain active after closure; no reopen.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose, no-store. Lock coordination Encounter, idempotency, audit/outbox atomik; after finished only authorized amendment/followup. If-Match candidate, 409 baseline; 412/428 not frozen.

Trace Doc16/17/18/38/39 TR-06-07; C20/C21/C22 M05/M02; FR-060/013/012/014; Composition resume 88645-7, CarePlan/ServiceRequest followup if applicable; certificate not automatically Composition; BPJS sesuai kontrak; PKP5#03 PKP12#02/#03 PKP10 kandidat; EA document/workflow; UAT-C07. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry without duplication, state/version guard, rollback and preserve history. Owner valid, clinical trigger and instructions; scheduled requires dueAt per SOP, result_pending linked to appropriate source/owner; refs same context. Authorized followup can remain active after closure; no reopen.

Request example:
```json
{
  "assignedPractitionerId": "62000000-0000-4000-8000-000000000033",
  "triggerType": "scheduled",
  "instructionText": "Instruksi sintetis",
  "dueAt": "2026-12-01T02:00:00Z"
}
```

Response example:
```json
{
  "data": {
    "id": "62000000-0000-4000-8000-000000000034",
    "encounterId": "62000000-0000-4000-8000-000000000035",
    "assignedPractitionerId": "62000000-0000-4000-8000-000000000036",
    "triggerType": "scheduled",
    "instructionText": "Instruksi sintetis",
    "status": "planned",
    "version": 1
  },
  "meta": {
    "traceId": "demo-closure"
  }
}
```

### holistikCompleteFollowup

`POST /clinical/followups/{id}/complete` → 200. Izin: clinical.followup.write. Actual completion evidence and time required; same-patient authorized ref; no fake completion and no reopen; clinical followup distinct from transport ACK.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose, no-store. Lock coordination Encounter, idempotency, audit/outbox atomik; after finished only authorized amendment/followup. If-Match candidate, 409 baseline; 412/428 not frozen.

Trace Doc16/17/18/38/39 TR-06-07; C20/C21/C22 M05/M02; FR-060/013/012/014; Composition resume 88645-7, CarePlan/ServiceRequest followup if applicable; certificate not automatically Composition; BPJS sesuai kontrak; PKP5#03 PKP12#02/#03 PKP10 kandidat; EA document/workflow; UAT-C07. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry without duplication, state/version guard, rollback and preserve history. Actual completion evidence and time required; same-patient authorized ref; no fake completion and no reopen; clinical followup distinct from transport ACK.

Request example:
```json
{
  "completionRef": "62000000-0000-4000-8000-000000000037",
  "completedAt": "2026-11-29T02:00:00Z"
}
```

Response example:
```json
{
  "data": {
    "id": "62000000-0000-4000-8000-000000000038",
    "encounterId": "62000000-0000-4000-8000-000000000039",
    "assignedPractitionerId": "62000000-0000-4000-8000-000000000040",
    "triggerType": "scheduled",
    "instructionText": "Instruksi sintetis",
    "status": "done",
    "version": 1,
    "completionRef": "62000000-0000-4000-8000-000000000037",
    "completedAt": "2026-11-29T02:00:00Z"
  },
  "meta": {
    "traceId": "demo-closure"
  }
}
```

### holistikPreviewEncounterClosure

`GET /encounters/{id}/closure-check` → 200. Izin: encounter.complete. Advisory only; ruleVersion, blocking/warnings, inputVersionHash from canonical source revisions and encounterVersion. Clinical blockers include identity, applicable assessment/diagnosis, signed note/summary, order disposition, consent exceptions, unresolved unsafe risk and actual handover/follow-up. Payment/claim/FHIR not blockers.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose, no-store. Read-only scoped.

Trace Doc16/17/18/38/39 TR-06-08; C26 M02/M05; FR-067/068/079/032; Encounter finished, diagnosis refs, statusHistory, discharge; Composition after exact remote dependencies; BPJS claim independent; PKP5#03 PKP12#02; EA episode/outbox; UAT-C08. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, scope, actual source and masking correct. Advisory only; ruleVersion, blocking/warnings, inputVersionHash from canonical source revisions and encounterVersion. Clinical blockers include identity, applicable assessment/diagnosis, signed note/summary, order disposition, consent exceptions, unresolved unsafe risk and actual handover/follow-up. Payment/claim/FHIR not blockers.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "blocking": [],
    "warnings": [],
    "ruleVersion": "demo-v1",
    "inputVersionHash": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "encounterVersion": 1
  },
  "meta": {
    "traceId": "demo-closure"
  }
}
```

### completeOutpatientEncounter

`POST /encounters/{id}/complete` → 200. Izin: encounter.complete. P15 candidate DTO, baseline operationId retained. Lock Encounter and coordinate all clinical child writes; re-evaluate current input hash, rule version and dependencies under lock. Stale preview 409 CLOSURE_INPUT_CHANGED; clinical blockers 422 CLINICAL_CLOSE_BLOCKED. Current signed summary and safe actual disposition/handovers required; pending external results allowed only with assigned safe followup; no blanket override. Set clinicalStatus finished, registration completed, applicable unit/queue based on actual care; no-show not served; actual end server-authoritative, supplied completedAt subject to approved policy. Audit/status event atomic. Payment, claim, FHIR ACK not gates; no fake remote ACK, no reopen.

Org/actor/practitioner dari sesi, privilege, same-org FK, purpose, no-store. Lock coordination Encounter, idempotency, audit/outbox atomik; after finished only authorized amendment/followup. If-Match candidate, 409 baseline; 412/428 not frozen.

Trace Doc16/17/18/38/39 TR-06-08; C26 M02/M05; FR-067/068/079/032; Encounter finished, diagnosis refs, statusHistory, discharge; Composition after exact remote dependencies; BPJS claim independent; PKP5#03 PKP12#02; EA episode/outbox; UAT-C08. EP kandidat, evidence GAP. Acceptance belum diuji: scoped success, cross-tenant denied, retry without duplication, state/version guard, rollback and preserve history. P15 candidate DTO, baseline operationId retained. Lock Encounter and coordinate all clinical child writes; re-evaluate current input hash, rule version and dependencies under lock. Stale preview 409 CLOSURE_INPUT_CHANGED; clinical blockers 422 CLINICAL_CLOSE_BLOCKED. Current signed summary and safe actual disposition/handovers required; pending external results allowed only with assigned safe followup; no blanket override. Set clinicalStatus finished, registration completed, applicable unit/queue based on actual care; no-show not served; actual end server-authoritative, supplied completedAt subject to approved policy. Audit/status event atomic. Payment, claim, FHIR ACK not gates; no fake remote ACK, no reopen.

Request example:
```json
{
  "summaryId": "62000000-0000-4000-8000-000000000041",
  "dispositionCode": "home",
  "inputVersionHash": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
}
```

Response example:
```json
{
  "data": {
    "encounterId": "62000000-0000-4000-8000-000000000042",
    "clinicalStatus": "finished",
    "registrationStatus": "completed",
    "version": 13,
    "billingStatus": "unpaid",
    "integration": {
      "satusehat": "queued",
      "bpjs": "not_applicable"
    }
  },
  "meta": {
    "traceId": "demo-closure"
  }
}
```

## Freeze blockers batch 3

Summary sourceRefs discriminator and template/snapshot schema, signature acquisition and certificate issue, exact current source policy after amendment, closure rule version/hash and exception SOP, completedAt policy, clinical blocker code and correction action, FHIR/BPJS binding and referral/external result linkage. No full validator or UAT run.