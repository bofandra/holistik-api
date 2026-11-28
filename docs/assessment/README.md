# Clinical assessment extension v0.7.0-draft

33 operasi dari Doc15: 22 pengkajian/TTV/skrining/CDS + 11 longitudinal. P04/P05 dipertahankan sebagai ID; DTO baseline PRD belum direkonsiliasi. Alergi, medication history dan history C04/C05 ditambahkan pada batch 2. [OpenAPI](../../openapi/assessment-extension.json) | [Registry](../../openapi/assessment-catalog.json) | [Postman](../../postman/assessment-extension.postman_collection.json) | [Konvensi](../contract-conventions.md).

## Alur

C01 draft → link versi data → sign → addendum bila koreksi. C02 catat Observation atomik atau batch per-item → revision atau entered-in-error, bukan delete. C03 pilih instrumen approved → draft → finalize dengan rule pinned → followup actual; CDS acknowledgement bukan tindakan. C04/C05 memakai sumber longitudinal dan review snapshot berversi; bukan diagnosis atau resep otomatis. Tidak ada diagnosis otomatis.

| Method | Path | Operation ID |
|---|---|---|
| POST | `/nursing/assessments` | saveNursingAssessment |
| GET | `/nursing/assessments/{id}` | holistikGetNursingAssessment |
| PATCH | `/nursing/assessments/{id}` | holistikUpdateNursingAssessment |
| POST | `/nursing/assessments/{id}/sign` | holistikSignNursingAssessment |
| POST | `/nursing/assessments/{id}/addenda` | holistikAddNursingAssessmentAddendum |
| GET | `/encounters/{id}/assessments` | holistikListEncounterAssessments |
| POST | `/clinical/observations` | recordObservation |
| POST | `/clinical/observations/batch` | holistikRecordObservationBatch |
| GET | `/encounters/{id}/observations` | holistikListObservations |
| GET | `/clinical/observations/{id}/revisions` | holistikListObservationRevisions |
| POST | `/clinical/observations/{id}/amendments` | holistikAmendObservation |
| POST | `/clinical/observations/{id}/entered-in-error` | holistikVoidObservation |
| POST | `/clinical/observations/derive-bmi` | holistikDeriveBMI |
| GET | `/screening-instruments` | holistikListApplicableInstruments |
| POST | `/clinical/screenings` | holistikCreateScreening |
| PATCH | `/clinical/screenings/{id}` | holistikUpdateScreening |
| POST | `/clinical/screenings/{id}/finalize` | holistikFinalizeScreening |
| POST | `/clinical/screenings/{id}/corrections` | holistikCorrectScreening |
| POST | `/clinical/screenings/{id}/followups` | holistikCreateScreeningFollowup |
| POST | `/screening-followups/{id}/complete` | holistikCompleteScreeningFollowup |
| GET | `/encounters/{id}/cds-evaluations` | holistikListCDSEvaluations |
| POST | `/cds-evaluations/{id}/acknowledge` | holistikAcknowledgeCDS |

### saveNursingAssessment

`POST /nursing/assessments` → 201. Izin: nursing.assess. P04 dipertahankan sebagai ID baseline; DTO dari Doc15 kandidat. Lima domain masing-masing tepat sekali; status tidak dapat dinilai wajib alasan; sumber wali wajib guardian valid. Links pinned revision; tidak menduplikasi TTV.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Idempotency, audit dan event atomik; exception batch per item. 

Trace Doc13/14/15/38/39, TR-05-01. C01 M06/M05; FR-076/012/042; FHIR Observation/Condition hanya elemen binding; BPJS kontrak klinis; PKP4#01/#02, PKP12#02; EA RME; UAT-A01. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; retry tidak duplikasi; stale atau state invalid ditolak, histori terjaga. P04 dipertahankan sebagai ID baseline; DTO dari Doc15 kandidat. Lima domain masing-masing tepat sekali; status tidak dapat dinilai wajib alasan; sumber wali wajib guardian valid. Links pinned revision; tidak menduplikasi TTV. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
{
  "encounterId": "50000000-0000-4000-8000-000000000001",
  "observedAt": "2026-11-29T02:00:00Z",
  "informationSource": "patient",
  "schemaVersion": "demo-v1",
  "domains": [
    {
      "domainCode": "physical",
      "reviewStatus": "reviewed",
      "schemaVersion": "demo-v1"
    },
    {
      "domainCode": "psychosocial_spiritual",
      "reviewStatus": "reviewed",
      "schemaVersion": "demo-v1"
    },
    {
      "domainCode": "health_history",
      "reviewStatus": "reviewed",
      "schemaVersion": "demo-v1"
    },
    {
      "domainCode": "medication",
      "reviewStatus": "reviewed",
      "schemaVersion": "demo-v1"
    },
    {
      "domainCode": "nutrition",
      "reviewStatus": "reviewed",
      "schemaVersion": "demo-v1"
    }
  ],
  "links": []
}
```

Response example:
```json
{
  "data": {
    "id": "50000000-0000-4000-8000-000000000002",
    "encounterId": "50000000-0000-4000-8000-000000000003",
    "status": "draft",
    "version": 1,
    "domains": [
      {
        "domainCode": "physical",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      },
      {
        "domainCode": "psychosocial_spiritual",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      },
      {
        "domainCode": "health_history",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      },
      {
        "domainCode": "medication",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      },
      {
        "domainCode": "nutrition",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      }
    ],
    "links": []
  },
  "meta": {
    "traceId": "demo-assessment"
  }
}
```

### holistikGetNursingAssessment

`GET /nursing/assessments/{id}` → 200. Izin: nursing.read. Detail scoped dengan link versi, bukan live data yang berubah setelah sign.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Read-only scoped. 

Trace Doc13/14/15/38/39, TR-05-01. C01 M06/M05; FR-076/012/042; FHIR Observation/Condition hanya elemen binding; BPJS kontrak klinis; PKP4#01/#02, PKP12#02; EA RME; UAT-A01. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; filter dan masking benar. Detail scoped dengan link versi, bukan live data yang berubah setelah sign. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "id": "50000000-0000-4000-8000-000000000004",
    "encounterId": "50000000-0000-4000-8000-000000000005",
    "status": "draft",
    "version": 1,
    "domains": [
      {
        "domainCode": "physical",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      },
      {
        "domainCode": "psychosocial_spiritual",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      },
      {
        "domainCode": "health_history",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      },
      {
        "domainCode": "medication",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      },
      {
        "domainCode": "nutrition",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      }
    ],
    "links": []
  },
  "meta": {
    "traceId": "demo-assessment"
  }
}
```

### holistikUpdateNursingAssessment

`PATCH /nursing/assessments/{id}` → 200. Izin: nursing.assess. Draft/saved saja; signed immutable, patch nonempty dan validasi ulang domain, link serta source.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Idempotency, audit dan event atomik; exception batch per item. If-Match kandidat, konflik versi 409 baseline, 412/428 usulan.

Trace Doc13/14/15/38/39, TR-05-01. C01 M06/M05; FR-076/012/042; FHIR Observation/Condition hanya elemen binding; BPJS kontrak klinis; PKP4#01/#02, PKP12#02; EA RME; UAT-A01. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; retry tidak duplikasi; stale atau state invalid ditolak, histori terjaga. Draft/saved saja; signed immutable, patch nonempty dan validasi ulang domain, link serta source. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
{
  "domains": [
    {
      "domainCode": "physical",
      "reviewStatus": "reviewed",
      "schemaVersion": "demo-v1"
    },
    {
      "domainCode": "psychosocial_spiritual",
      "reviewStatus": "reviewed",
      "schemaVersion": "demo-v1"
    },
    {
      "domainCode": "health_history",
      "reviewStatus": "reviewed",
      "schemaVersion": "demo-v1"
    },
    {
      "domainCode": "medication",
      "reviewStatus": "reviewed",
      "schemaVersion": "demo-v1"
    },
    {
      "domainCode": "nutrition",
      "reviewStatus": "reviewed",
      "schemaVersion": "demo-v1"
    }
  ]
}
```

Response example:
```json
{
  "data": {
    "id": "50000000-0000-4000-8000-000000000006",
    "encounterId": "50000000-0000-4000-8000-000000000007",
    "status": "draft",
    "version": 1,
    "domains": [
      {
        "domainCode": "physical",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      },
      {
        "domainCode": "psychosocial_spiritual",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      },
      {
        "domainCode": "health_history",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      },
      {
        "domainCode": "medication",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      },
      {
        "domainCode": "nutrition",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      }
    ],
    "links": []
  },
  "meta": {
    "traceId": "demo-assessment"
  }
}
```

### holistikSignNursingAssessment

`POST /nursing/assessments/{id}/sign` → 200. Izin: nursing.sign. Verifikasi privilege, domain applicable, risiko dan followup, pinned versions; simpan hash/signature dan AssessmentSigned atomik.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Idempotency, audit dan event atomik; exception batch per item. If-Match kandidat, konflik versi 409 baseline, 412/428 usulan.

Trace Doc13/14/15/38/39, TR-05-01. C01 M06/M05; FR-076/012/042; FHIR Observation/Condition hanya elemen binding; BPJS kontrak klinis; PKP4#01/#02, PKP12#02; EA RME; UAT-A01. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; retry tidak duplikasi; stale atau state invalid ditolak, histori terjaga. Verifikasi privilege, domain applicable, risiko dan followup, pinned versions; simpan hash/signature dan AssessmentSigned atomik. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "id": "50000000-0000-4000-8000-000000000008",
    "encounterId": "50000000-0000-4000-8000-000000000009",
    "status": "signed",
    "version": 1,
    "domains": [
      {
        "domainCode": "physical",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      },
      {
        "domainCode": "psychosocial_spiritual",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      },
      {
        "domainCode": "health_history",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      },
      {
        "domainCode": "medication",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      },
      {
        "domainCode": "nutrition",
        "reviewStatus": "reviewed",
        "schemaVersion": "demo-v1"
      }
    ],
    "links": []
  },
  "meta": {
    "traceId": "demo-assessment"
  }
}
```

### holistikAddNursingAssessmentAddendum

`POST /nursing/assessments/{id}/addenda` → 201. Izin: nursing.amend. Hanya original signed; tambah addendum dengan provenance, jangan rewrite isi atau hash original.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Idempotency, audit dan event atomik; exception batch per item. If-Match kandidat, konflik versi 409 baseline, 412/428 usulan.

Trace Doc13/14/15/38/39, TR-05-01. C01 M06/M05; FR-076/012/042; FHIR Observation/Condition hanya elemen binding; BPJS kontrak klinis; PKP4#01/#02, PKP12#02; EA RME; UAT-A01. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; retry tidak duplikasi; stale atau state invalid ditolak, histori terjaga. Hanya original signed; tambah addendum dengan provenance, jangan rewrite isi atau hash original. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
{
  "reason": "Koreksi sintetis",
  "correctionText": "demo"
}
```

Response example:
```json
{
  "data": {
    "id": "50000000-0000-4000-8000-000000000010",
    "assessmentId": "50000000-0000-4000-8000-000000000011",
    "reason": "Koreksi sintetis",
    "correctionText": "demo",
    "createdAt": "2026-11-29T02:00:00Z"
  },
  "meta": {
    "traceId": "demo-assessment"
  }
}
```

### holistikListEncounterAssessments

`GET /encounters/{id}/assessments` → 200. Izin: clinical.read. Review domain independen dari status signed; scope unit dan purpose.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Read-only scoped. 

Trace Doc13/14/15/38/39, TR-05-01. C01 M06/M05; FR-076/012/042; FHIR Observation/Condition hanya elemen binding; BPJS kontrak klinis; PKP4#01/#02, PKP12#02; EA RME; UAT-A01. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; filter dan masking benar. Review domain independen dari status signed; scope unit dan purpose. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "id": "50000000-0000-4000-8000-000000000012",
      "encounterId": "50000000-0000-4000-8000-000000000013",
      "status": "draft",
      "version": 1,
      "domains": [
        {
          "domainCode": "physical",
          "reviewStatus": "reviewed",
          "schemaVersion": "demo-v1"
        },
        {
          "domainCode": "psychosocial_spiritual",
          "reviewStatus": "reviewed",
          "schemaVersion": "demo-v1"
        },
        {
          "domainCode": "health_history",
          "reviewStatus": "reviewed",
          "schemaVersion": "demo-v1"
        },
        {
          "domainCode": "medication",
          "reviewStatus": "reviewed",
          "schemaVersion": "demo-v1"
        },
        {
          "domainCode": "nutrition",
          "reviewStatus": "reviewed",
          "schemaVersion": "demo-v1"
        }
      ],
      "links": []
    }
  ],
  "meta": {
    "traceId": "demo-assessment",
    "nextCursor": null
  }
}
```

### recordObservation

`POST /clinical/observations` → 201. Izin: clinical.observation.write. P05 ID baseline, DTO Doc15 kandidat. Server resolve master/type/release; tepat satu nilai atau absentReason, quantity wajib decimal string dan UCUM; SYS/DIA terpisah. Waktu efektif berbeda waktu input; stable clientMeasurementKey; revision + event atomik.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Idempotency, audit dan event atomik; exception batch per item. 

Trace Doc13/14/15/38/39, TR-05-02. C02 M05/M06; FR-012/076/032; FHIR Observation code/value/unit/subject/encounter/effective/performer; BPJS TTV jika kontrak; PKP4#02 PMKP2#01; EA terminology/outbox; UAT-A02. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; retry tidak duplikasi; stale atau state invalid ditolak, histori terjaga. P05 ID baseline, DTO Doc15 kandidat. Server resolve master/type/release; tepat satu nilai atau absentReason, quantity wajib decimal string dan UCUM; SYS/DIA terpisah. Waktu efektif berbeda waktu input; stable clientMeasurementKey; revision + event atomik. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
{
  "encounterId": "50000000-0000-4000-8000-000000000016",
  "observationTypeId": "50000000-0000-4000-8000-000000000017",
  "valueType": "quantity",
  "observedAt": "2026-11-29T02:00:00Z",
  "clientMeasurementKey": "demo-sys-1",
  "valueDecimal": "120",
  "unitUcum": "mm[Hg]"
}
```

Response example:
```json
{
  "data": {
    "id": "50000000-0000-4000-8000-000000000018",
    "codeSystem": "http://loinc.org",
    "code": "8480-6",
    "valueType": "quantity",
    "status": "recorded",
    "revisionNo": 1,
    "version": 1,
    "valueDecimal": "120",
    "unitUcum": "mm[Hg]"
  },
  "meta": {
    "traceId": "demo-assessment"
  }
}
```

### holistikRecordObservationBatch

`POST /clinical/observations/batch` → 200. Izin: clinical.observation.write. Envelope invalid tolak sebelum proses; batas 30 kandidat. Setiap item atomic, success/failure eksplisit; retry identik item sukses hasil awal; item gagal dikoreksi memakai key item baru dan key request baru jika payload berubah. HTTP 200 bukan semua sukses.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Idempotency, audit dan event atomik; exception batch per item. 

Trace Doc13/14/15/38/39, TR-05-02. C02 M05/M06; FR-012/076/032; FHIR Observation code/value/unit/subject/encounter/effective/performer; BPJS TTV jika kontrak; PKP4#02 PMKP2#01; EA terminology/outbox; UAT-A02. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; retry tidak duplikasi; stale atau state invalid ditolak, histori terjaga. Envelope invalid tolak sebelum proses; batas 30 kandidat. Setiap item atomic, success/failure eksplisit; retry identik item sukses hasil awal; item gagal dikoreksi memakai key item baru dan key request baru jika payload berubah. HTTP 200 bukan semua sukses. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
{
  "items": [
    {
      "encounterId": "50000000-0000-4000-8000-000000000021",
      "observationTypeId": "50000000-0000-4000-8000-000000000022",
      "valueType": "quantity",
      "observedAt": "2026-11-29T02:00:00Z",
      "clientMeasurementKey": "demo-sys-1",
      "valueDecimal": "120",
      "unitUcum": "mm[Hg]"
    },
    {
      "encounterId": "50000000-0000-4000-8000-000000000023",
      "observationTypeId": "50000000-0000-4000-8000-000000000024",
      "valueType": "quantity",
      "observedAt": "2026-11-29T02:00:00Z",
      "clientMeasurementKey": "demo-dia-1",
      "valueDecimal": "80",
      "unitUcum": "mm[Hg]"
    }
  ]
}
```

Response example:
```json
{
  "data": {
    "items": [
      {
        "clientMeasurementKey": "demo-sys-1",
        "status": "recorded",
        "observationId": "50000000-0000-4000-8000-000000000025",
        "version": 1
      },
      {
        "clientMeasurementKey": "demo-dia-1",
        "status": "failed",
        "error": {
          "code": "UNIT_MISMATCH",
          "message": "Satuan tidak sesuai master"
        }
      }
    ]
  },
  "meta": {
    "traceId": "demo-assessment"
  }
}
```

### holistikListObservations

`GET /encounters/{id}/observations` → 200. Izin: clinical.read. Latest revision dan effective time; delivery state terpisah; scope clinical.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Read-only scoped. 

Trace Doc13/14/15/38/39, TR-05-02. C02 M05/M06; FR-012/076/032; FHIR Observation code/value/unit/subject/encounter/effective/performer; BPJS TTV jika kontrak; PKP4#02 PMKP2#01; EA terminology/outbox; UAT-A02. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; filter dan masking benar. Latest revision dan effective time; delivery state terpisah; scope clinical. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "id": "50000000-0000-4000-8000-000000000026",
      "codeSystem": "http://loinc.org",
      "code": "8480-6",
      "valueType": "quantity",
      "status": "recorded",
      "revisionNo": 1,
      "version": 1,
      "valueDecimal": "120",
      "unitUcum": "mm[Hg]"
    }
  ],
  "meta": {
    "traceId": "demo-assessment",
    "nextCursor": null
  }
}
```

### holistikListObservationRevisions

`GET /clinical/observations/{id}/revisions` → 200. Izin: clinical.read. Riwayat immutable termasuk amended/entered-in-error, provenance server.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Read-only scoped. 

Trace Doc13/14/15/38/39, TR-05-02. C02 M05/M06; FR-012/076/032; FHIR Observation code/value/unit/subject/encounter/effective/performer; BPJS TTV jika kontrak; PKP4#02 PMKP2#01; EA terminology/outbox; UAT-A02. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; filter dan masking benar. Riwayat immutable termasuk amended/entered-in-error, provenance server. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "id": "50000000-0000-4000-8000-000000000028",
      "codeSystem": "http://loinc.org",
      "code": "8480-6",
      "valueType": "quantity",
      "status": "recorded",
      "revisionNo": 1,
      "version": 1,
      "valueDecimal": "120",
      "unitUcum": "mm[Hg]"
    }
  ],
  "meta": {
    "traceId": "demo-assessment",
    "nextCursor": null
  }
}
```

### holistikAmendObservation

`POST /clinical/observations/{id}/amendments` → 201. Izin: clinical.observation.amend. If-Match; koreksi melalui revision; tidak swap patient/Encounter; validasi XOR/UCUM final; original tetap, evaluasi turunan dan alert terdampak.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Idempotency, audit dan event atomik; exception batch per item. If-Match kandidat, konflik versi 409 baseline, 412/428 usulan.

Trace Doc13/14/15/38/39, TR-05-02. C02 M05/M06; FR-012/076/032; FHIR Observation code/value/unit/subject/encounter/effective/performer; BPJS TTV jika kontrak; PKP4#02 PMKP2#01; EA terminology/outbox; UAT-A02. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; retry tidak duplikasi; stale atau state invalid ditolak, histori terjaga. If-Match; koreksi melalui revision; tidak swap patient/Encounter; validasi XOR/UCUM final; original tetap, evaluasi turunan dan alert terdampak. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
{
  "reason": "Koreksi sintetis",
  "valueType": "quantity",
  "valueDecimal": "118",
  "unitUcum": "mm[Hg]"
}
```

Response example:
```json
{
  "data": {
    "id": "50000000-0000-4000-8000-000000000029",
    "codeSystem": "http://loinc.org",
    "code": "8480-6",
    "valueType": "quantity",
    "status": "amended",
    "revisionNo": 2,
    "version": 2,
    "valueDecimal": "118",
    "unitUcum": "mm[Hg]"
  },
  "meta": {
    "traceId": "demo-assessment"
  }
}
```

### holistikVoidObservation

`POST /clinical/observations/{id}/entered-in-error` → 200. Izin: clinical.observation.amend. Privilege dan reason; revision invalidation bukan DELETE; turunan dan alert perlu review.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Idempotency, audit dan event atomik; exception batch per item. If-Match kandidat, konflik versi 409 baseline, 412/428 usulan.

Trace Doc13/14/15/38/39, TR-05-02. C02 M05/M06; FR-012/076/032; FHIR Observation code/value/unit/subject/encounter/effective/performer; BPJS TTV jika kontrak; PKP4#02 PMKP2#01; EA terminology/outbox; UAT-A02. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; retry tidak duplikasi; stale atau state invalid ditolak, histori terjaga. Privilege dan reason; revision invalidation bukan DELETE; turunan dan alert perlu review. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
{
  "reason": "Koreksi sintetis"
}
```

Response example:
```json
{
  "data": {
    "id": "50000000-0000-4000-8000-000000000030",
    "codeSystem": "http://loinc.org",
    "code": "8480-6",
    "valueType": "quantity",
    "status": "entered_in_error",
    "revisionNo": 2,
    "version": 2,
    "valueDecimal": "120",
    "unitUcum": "mm[Hg]"
  },
  "meta": {
    "traceId": "demo-assessment"
  }
}
```

### holistikDeriveBMI

`POST /clinical/observations/derive-bmi` → 201. Izin: clinical.observation.write. Server hitung dari unit dan window episode sesuai rule disetujui; input revision tepat; stale/void ditolak atau review; bukan diagnosis otomatis.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Idempotency, audit dan event atomik; exception batch per item. 

Trace Doc13/14/15/38/39, TR-05-02. C02 M05/M06; FR-012/076/032; FHIR Observation code/value/unit/subject/encounter/effective/performer; BPJS TTV jika kontrak; PKP4#02 PMKP2#01; EA terminology/outbox; UAT-A02. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; retry tidak duplikasi; stale atau state invalid ditolak, histori terjaga. Server hitung dari unit dan window episode sesuai rule disetujui; input revision tepat; stale/void ditolak atau review; bukan diagnosis otomatis. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
{
  "encounterId": "50000000-0000-4000-8000-000000000031",
  "weightObservationId": "50000000-0000-4000-8000-000000000032",
  "weightRevisionNo": 1,
  "heightObservationId": "50000000-0000-4000-8000-000000000033",
  "heightRevisionNo": 1
}
```

Response example:
```json
{
  "data": {
    "id": "50000000-0000-4000-8000-000000000034",
    "codeSystem": "http://loinc.org",
    "code": "8480-6",
    "valueType": "quantity",
    "status": "recorded",
    "revisionNo": 1,
    "version": 1,
    "valueDecimal": "120",
    "unitUcum": "mm[Hg]"
  },
  "meta": {
    "traceId": "demo-assessment"
  }
}
```

### holistikListApplicableInstruments

`GET /screening-instruments` → 200. Izin: screening.read. Hanya instrumen approved efektif sesuai konteks dan applicability; reuse shared form engine, tidak hardcode scoring.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Read-only scoped. 

Trace Doc13/14/15/38/39, TR-05-03. C03 M06/M05; FR-055/076/074; Observation/QuestionnaireResponse jika profil relevan; BPJS internal kecuali kontrak; PMKP2#07/#08 PKP4#02 PKP7#02; EA CDS; UAT-A03. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; filter dan masking benar. Hanya instrumen approved efektif sesuai konteks dan applicability; reuse shared form engine, tidak hardcode scoring. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "id": "50000000-0000-4000-8000-000000000035",
      "versionId": "50000000-0000-4000-8000-000000000036",
      "riskDomain": "demo",
      "applicability": "demo",
      "items": []
    }
  ],
  "meta": {
    "traceId": "demo-assessment",
    "nextCursor": null
  }
}
```

### holistikCreateScreening

`POST /clinical/screenings` → 201. Izin: screening.write. Draft; N/A/unable wajib alasan; typed answer tepat satu atau absent; missing bukan nol.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Idempotency, audit dan event atomik; exception batch per item. 

Trace Doc13/14/15/38/39, TR-05-03. C03 M06/M05; FR-055/076/074; Observation/QuestionnaireResponse jika profil relevan; BPJS internal kecuali kontrak; PMKP2#07/#08 PKP4#02 PKP7#02; EA CDS; UAT-A03. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; retry tidak duplikasi; stale atau state invalid ditolak, histori terjaga. Draft; N/A/unable wajib alasan; typed answer tepat satu atau absent; missing bukan nol. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
{
  "encounterId": "50000000-0000-4000-8000-000000000038",
  "instrumentVersionId": "50000000-0000-4000-8000-000000000039",
  "riskDomain": "demo",
  "applicability": "applicable",
  "observedAt": "2026-11-29T02:00:00Z",
  "answers": [
    {
      "itemId": "50000000-0000-4000-8000-000000000040",
      "valueBoolean": false
    }
  ]
}
```

Response example:
```json
{
  "data": {
    "id": "50000000-0000-4000-8000-000000000041",
    "encounterId": "50000000-0000-4000-8000-000000000042",
    "instrumentVersionId": "50000000-0000-4000-8000-000000000043",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-assessment"
  }
}
```

### holistikUpdateScreening

`PATCH /clinical/screenings/{id}` → 200. Izin: screening.write. Draft saja; instrumen pinned, tidak menerima score/interpretation dari client.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Idempotency, audit dan event atomik; exception batch per item. If-Match kandidat, konflik versi 409 baseline, 412/428 usulan.

Trace Doc13/14/15/38/39, TR-05-03. C03 M06/M05; FR-055/076/074; Observation/QuestionnaireResponse jika profil relevan; BPJS internal kecuali kontrak; PMKP2#07/#08 PKP4#02 PKP7#02; EA CDS; UAT-A03. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; retry tidak duplikasi; stale atau state invalid ditolak, histori terjaga. Draft saja; instrumen pinned, tidak menerima score/interpretation dari client. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
{
  "answers": [
    {
      "itemId": "50000000-0000-4000-8000-000000000044",
      "valueBoolean": false
    }
  ]
}
```

Response example:
```json
{
  "data": {
    "id": "50000000-0000-4000-8000-000000000045",
    "encounterId": "50000000-0000-4000-8000-000000000046",
    "instrumentVersionId": "50000000-0000-4000-8000-000000000047",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-assessment"
  }
}
```

### holistikFinalizeScreening

`POST /clinical/screenings/{id}/finalize` → 200. Izin: screening.sign. Score server berdasarkan rule pinned; incomplete → indeterminate/pending, bukan negatif. Positif/unable berisiko wajib owner/action sesuai SOP; no auto diagnosis; event ScreeningFinalized.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Idempotency, audit dan event atomik; exception batch per item. If-Match kandidat, konflik versi 409 baseline, 412/428 usulan.

Trace Doc13/14/15/38/39, TR-05-03. C03 M06/M05; FR-055/076/074; Observation/QuestionnaireResponse jika profil relevan; BPJS internal kecuali kontrak; PMKP2#07/#08 PKP4#02 PKP7#02; EA CDS; UAT-A03. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; retry tidak duplikasi; stale atau state invalid ditolak, histori terjaga. Score server berdasarkan rule pinned; incomplete → indeterminate/pending, bukan negatif. Positif/unable berisiko wajib owner/action sesuai SOP; no auto diagnosis; event ScreeningFinalized. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "id": "50000000-0000-4000-8000-000000000048",
    "encounterId": "50000000-0000-4000-8000-000000000049",
    "instrumentVersionId": "50000000-0000-4000-8000-000000000050",
    "status": "finalized",
    "version": 1,
    "interpretation": "indeterminate",
    "followupRequired": true
  },
  "meta": {
    "traceId": "demo-assessment"
  }
}
```

### holistikCorrectScreening

`POST /clinical/screenings/{id}/corrections` → 201. Izin: screening.amend. Buat superseding result; simpan skor/rule original; hitung ulang server dan review followup.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Idempotency, audit dan event atomik; exception batch per item. If-Match kandidat, konflik versi 409 baseline, 412/428 usulan.

Trace Doc13/14/15/38/39, TR-05-03. C03 M06/M05; FR-055/076/074; Observation/QuestionnaireResponse jika profil relevan; BPJS internal kecuali kontrak; PMKP2#07/#08 PKP4#02 PKP7#02; EA CDS; UAT-A03. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; retry tidak duplikasi; stale atau state invalid ditolak, histori terjaga. Buat superseding result; simpan skor/rule original; hitung ulang server dan review followup. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
{
  "reason": "Koreksi sintetis",
  "answers": [
    {
      "itemId": "50000000-0000-4000-8000-000000000051",
      "valueBoolean": false
    }
  ]
}
```

Response example:
```json
{
  "data": {
    "id": "50000000-0000-4000-8000-000000000052",
    "encounterId": "50000000-0000-4000-8000-000000000053",
    "instrumentVersionId": "50000000-0000-4000-8000-000000000054",
    "status": "corrected",
    "version": 1
  },
  "meta": {
    "traceId": "demo-assessment"
  }
}
```

### holistikCreateScreeningFollowup

`POST /clinical/screenings/{id}/followups` → 201. Izin: screening.followup.write. Owner efektif same org, action jelas; acknowledgement bukan tindakan; link care plan hanya bila sah.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Idempotency, audit dan event atomik; exception batch per item. If-Match kandidat, konflik versi 409 baseline, 412/428 usulan.

Trace Doc13/14/15/38/39, TR-05-03. C03 M06/M05; FR-055/076/074; Observation/QuestionnaireResponse jika profil relevan; BPJS internal kecuali kontrak; PMKP2#07/#08 PKP4#02 PKP7#02; EA CDS; UAT-A03. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; retry tidak duplikasi; stale atau state invalid ditolak, histori terjaga. Owner efektif same org, action jelas; acknowledgement bukan tindakan; link care plan hanya bila sah. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
{
  "actionType": "demo",
  "assignedPractitionerId": "50000000-0000-4000-8000-000000000055"
}
```

Response example:
```json
{
  "data": {
    "id": "50000000-0000-4000-8000-000000000056",
    "screeningId": "50000000-0000-4000-8000-000000000057",
    "status": "open",
    "assignedPractitionerId": "50000000-0000-4000-8000-000000000058",
    "version": 1
  },
  "meta": {
    "traceId": "demo-assessment"
  }
}
```

### holistikCompleteScreeningFollowup

`POST /screening-followups/{id}/complete` → 200. Izin: screening.followup.write. Actual action dan evidence sesuai SOP; tidak fake completion; role/version check.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Idempotency, audit dan event atomik; exception batch per item. If-Match kandidat, konflik versi 409 baseline, 412/428 usulan.

Trace Doc13/14/15/38/39, TR-05-03. C03 M06/M05; FR-055/076/074; Observation/QuestionnaireResponse jika profil relevan; BPJS internal kecuali kontrak; PMKP2#07/#08 PKP4#02 PKP7#02; EA CDS; UAT-A03. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; retry tidak duplikasi; stale atau state invalid ditolak, histori terjaga. Actual action dan evidence sesuai SOP; tidak fake completion; role/version check. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
{
  "performedAt": "2026-11-29T02:00:00Z"
}
```

Response example:
```json
{
  "data": {
    "id": "50000000-0000-4000-8000-000000000059",
    "screeningId": "50000000-0000-4000-8000-000000000060",
    "status": "completed",
    "assignedPractitionerId": "50000000-0000-4000-8000-000000000061",
    "version": 1
  },
  "meta": {
    "traceId": "demo-assessment"
  }
}
```

### holistikListCDSEvaluations

`GET /encounters/{id}/cds-evaluations` → 200. Izin: clinical.read. Rule approved version, input refs, outcome dan rekomendasi; missing bukan normal; tidak otomatis resource atau diagnosis.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Read-only scoped. 

Trace Doc13/14/15/38/39, TR-05-06. C03/C04/C15 M05/M06/M11; FR-055/074/084 kandidat; CDS bukan FHIR otomatis; BPJS internal; PKP7#02 PMKP2#07/#08; EA CDS registry; UAT-A06. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; filter dan masking benar. Rule approved version, input refs, outcome dan rekomendasi; missing bukan normal; tidak otomatis resource atau diagnosis. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "id": "50000000-0000-4000-8000-000000000062",
      "ruleVersionId": "50000000-0000-4000-8000-000000000063",
      "inputRefs": [],
      "outcome": "demo",
      "recommendation": "demo",
      "followupStatus": "demo",
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-assessment",
    "nextCursor": null
  }
}
```

### holistikAcknowledgeCDS

`POST /cds-evaluations/{id}/acknowledge` → 200. Izin: clinical.cds.review. Override wajib alasan; keputusan manusia, tidak auto resep/diagnosis, acknowledgement bukan completion.

Organisasi dan actor server-side, pasien dari Encounter, practitioner privilege dan unit tervalidasi. No-store; audit tanpa PHI raw. Idempotency, audit dan event atomik; exception batch per item. If-Match kandidat, konflik versi 409 baseline, 412/428 usulan.

Trace Doc13/14/15/38/39, TR-05-06. C03/C04/C15 M05/M06/M11; FR-055/074/084 kandidat; CDS bukan FHIR otomatis; BPJS internal; PKP7#02 PMKP2#07/#08; EA CDS registry; UAT-A06. EP internal kandidat, evidence GAP.

Acceptance belum diuji: sukses scoped, cross-org denied; retry tidak duplikasi; stale atau state invalid ditolak, histori terjaga. Override wajib alasan; keputusan manusia, tidak auto resep/diagnosis, acknowledgement bukan completion. Enum, conditional fields, SOP dan mapping final belum freeze.

Request example:
```json
{
  "decision": "demo"
}
```

Response example:
```json
{
  "data": {
    "id": "50000000-0000-4000-8000-000000000064",
    "ruleVersionId": "50000000-0000-4000-8000-000000000065",
    "inputRefs": [],
    "outcome": "demo",
    "recommendation": "demo",
    "followupStatus": "demo",
    "version": 1
  },
  "meta": {
    "traceId": "demo-assessment"
  }
}
```

## Freeze blockers

Baseline P04/P05 DTO, domain/status enum, observation value type dan missing semantics, unit/UCUM binding, batch limits, BMI approved window, instruments/rule/score and followup policy, signature, evidence, exact mapping FHIR/BPJS, EP applicability, 409 vs 412/428. Cross-field rules not fully expressible in schemas; backend must validate. Synthetic examples are independent. No UAT or implementation.


## Batch 2 — C04/C05

| Method | Path | Operation ID |
|---|---|---|
| GET | `/patients/{id}/allergies` | holistikListAllergies |
| POST | `/patients/{id}/allergies` | holistikCreateAllergy |
| POST | `/allergies/{id}/revisions` | holistikReviseAllergy |
| POST | `/encounters/{id}/allergy-reviews` | holistikRecordAllergyReview |
| GET | `/patients/{id}/medication-history` | holistikListMedicationHistory |
| POST | `/patients/{id}/medication-history` | holistikRecordMedicationHistory |
| POST | `/medication-history/{id}/revisions` | holistikReviseMedicationHistory |
| GET | `/patients/{id}/history` | holistikListPatientHistory |
| POST | `/patients/{id}/history` | holistikCreateHistoryEntry |
| POST | `/history-entries/{id}/revisions` | holistikReviseHistoryEntry |
| POST | `/encounters/{id}/history-reviews` | holistikRecordHistoryReview |

### holistikListAllergies

`GET /patients/{id}/allergies` → 200. Izin: clinical.read. Aktif dan provenance alias sesuai role/purpose. Ringkasan review per scope drug/all; jika belum ada review, unknown bukan none_known. Jangan sembunyikan konflik alergi aktif. DTO object items/reviews kandidat; cursor untuk items, summary tetap per scope.

Org/actor server-side; same-org FK, authorized purpose dan clinical privilege. No-store, audit aman tanpa PII raw. Read-only scoped. 

Trace Doc13/14/15/38/39, TR-05-04. C04 M05/M11; FR-052/020/074/032; AllergyIntolerance/MedicationStatement sesuai use case dan mapping valid; BPJS tidak default; PKP4#02, PKP15#04 kandidat; EA Patient360/pharmacy; UAT-A04. EP internal kandidat; evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; hasil kosong/unknown dan masking benar. Aktif dan provenance alias sesuai role/purpose. Ringkasan review per scope drug/all; jika belum ada review, unknown bukan none_known. Jangan sembunyikan konflik alergi aktif. DTO object items/reviews kandidat; cursor untuk items, summary tetap per scope. Enum, legal policy, DTO dan conditional rules masih review.

Request example:
```json
null
```

Response example:
```json
{
  "data": {
    "items": [],
    "reviews": [
      {
        "scope": "drug",
        "reviewState": "unknown",
        "conflictPresent": false
      },
      {
        "scope": "all",
        "reviewState": "unknown",
        "conflictPresent": false
      }
    ]
  },
  "meta": {
    "traceId": "demo-longitudinal",
    "nextCursor": null
  }
}
```

### holistikCreateAllergy

`POST /patients/{id}/allergies` → 201. Izin: clinical.allergy.write. Alergen aktual wajib conceptId atau text; tidak membuat kode palsu. Tiap reaction wajib manifestation concept atau text; source jelas. Source Encounter jika ada harus milik pasien dan scope yang sama. Unknown dicatat sebagai review, bukan allergy palsu.

Org/actor server-side; same-org FK, authorized purpose dan clinical privilege. No-store, audit aman tanpa PII raw. Idempotency-Key; local record, version, audit/event commit bersama. 

Trace Doc13/14/15/38/39, TR-05-04. C04 M05/M11; FR-052/020/074/032; AllergyIntolerance/MedicationStatement sesuai use case dan mapping valid; BPJS tidak default; PKP4#02, PKP15#04 kandidat; EA Patient360/pharmacy; UAT-A04. EP internal kandidat; evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak menggandakan efek; reject stale atau invalid refs; preserve history dan rollback. Alergen aktual wajib conceptId atau text; tidak membuat kode palsu. Tiap reaction wajib manifestation concept atau text; source jelas. Source Encounter jika ada harus milik pasien dan scope yang sama. Unknown dicatat sebagai review, bukan allergy palsu. Enum, legal policy, DTO dan conditional rules masih review.

Request example:
```json
{
  "category": "medication",
  "clinicalStatus": "active",
  "verificationStatus": "unconfirmed",
  "sourceType": "patient",
  "reactions": [
    {
      "source": "patient",
      "manifestationText": "Ruam dilaporkan"
    }
  ],
  "allergenText": "Obat contoh A"
}
```

Response example:
```json
{
  "data": {
    "id": "51000000-0000-4000-8000-000000000002",
    "patientId": "51000000-0000-4000-8000-000000000003",
    "category": "medication",
    "clinicalStatus": "active",
    "verificationStatus": "unconfirmed",
    "sourceType": "patient",
    "reactions": [
      {
        "source": "patient",
        "manifestationText": "Ruam dilaporkan"
      }
    ],
    "version": 1,
    "recordedAt": "2026-11-29T02:00:00Z",
    "allergenText": "Obat contoh A"
  },
  "meta": {
    "traceId": "demo-longitudinal"
  }
}
```

### holistikReviseAllergy

`POST /allergies/{id}/revisions` → 201. Izin: clinical.allergy.write. If-Match; minimal satu perubahan bermakna. Validate final state dan provenance, preserve original dan reaksi historis; refuted/entered_in_error melalui revisi, bukan delete. Review atau alert yang mengacu versi lama perlu re-evaluasi.

Org/actor server-side; same-org FK, authorized purpose dan clinical privilege. No-store, audit aman tanpa PII raw. Idempotency-Key; local record, version, audit/event commit bersama. If-Match kandidat; 409 baseline, 412/428 belum freeze.

Trace Doc13/14/15/38/39, TR-05-04. C04 M05/M11; FR-052/020/074/032; AllergyIntolerance/MedicationStatement sesuai use case dan mapping valid; BPJS tidak default; PKP4#02, PKP15#04 kandidat; EA Patient360/pharmacy; UAT-A04. EP internal kandidat; evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak menggandakan efek; reject stale atau invalid refs; preserve history dan rollback. If-Match; minimal satu perubahan bermakna. Validate final state dan provenance, preserve original dan reaksi historis; refuted/entered_in_error melalui revisi, bukan delete. Review atau alert yang mengacu versi lama perlu re-evaluasi. Enum, legal policy, DTO dan conditional rules masih review.

Request example:
```json
{
  "reason": "Klarifikasi sintetis",
  "changes": {
    "verificationStatus": "confirmed"
  }
}
```

Response example:
```json
{
  "data": {
    "id": "51000000-0000-4000-8000-000000000004",
    "patientId": "51000000-0000-4000-8000-000000000005",
    "category": "medication",
    "clinicalStatus": "active",
    "verificationStatus": "confirmed",
    "sourceType": "patient",
    "reactions": [],
    "version": 2,
    "recordedAt": "2026-11-29T02:00:00Z",
    "allergenText": "Obat contoh A"
  },
  "meta": {
    "traceId": "demo-longitudinal"
  }
}
```

### holistikRecordAllergyReview

`POST /encounters/{id}/allergy-reviews` → 201. Izin: clinical.allergy.review. Patient dari Encounter. none_known tidak boleh bertentangan dengan confirmed active allergy dalam scope; known_allergy memerlukan refs yang valid; unknown/unable membutuhkan alasan sesuai SOP. Drug != all. Guard perubahan alergi concurrent dan pin refs; event AllergyReviewRecorded. Jangan menghapus riwayat atau menyatakan aman meresepkan otomatis.

Org/actor server-side; same-org FK, authorized purpose dan clinical privilege. No-store, audit aman tanpa PII raw. Idempotency-Key; local record, version, audit/event commit bersama. If-Match kandidat; 409 baseline, 412/428 belum freeze.

Trace Doc13/14/15/38/39, TR-05-04. C04 M05/M11; FR-052/020/074/032; AllergyIntolerance/MedicationStatement sesuai use case dan mapping valid; BPJS tidak default; PKP4#02, PKP15#04 kandidat; EA Patient360/pharmacy; UAT-A04. EP internal kandidat; evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak menggandakan efek; reject stale atau invalid refs; preserve history dan rollback. Patient dari Encounter. none_known tidak boleh bertentangan dengan confirmed active allergy dalam scope; known_allergy memerlukan refs yang valid; unknown/unable membutuhkan alasan sesuai SOP. Drug != all. Guard perubahan alergi concurrent dan pin refs; event AllergyReviewRecorded. Jangan menghapus riwayat atau menyatakan aman meresepkan otomatis. Enum, legal policy, DTO dan conditional rules masih review.

Request example:
```json
{
  "reviewState": "unknown",
  "scope": "drug",
  "sourceType": "patient",
  "reviewedAt": "2026-11-29T02:00:00Z",
  "allergyRefs": [],
  "reason": "Informasi belum dapat diperoleh"
}
```

Response example:
```json
{
  "data": {
    "id": "51000000-0000-4000-8000-000000000006",
    "encounterId": "51000000-0000-4000-8000-000000000007",
    "reviewState": "unknown",
    "scope": "drug",
    "sourceType": "patient",
    "reviewedAt": "2026-11-29T02:00:00Z",
    "allergyRefs": [],
    "version": 1,
    "reason": "Informasi belum dapat diperoleh"
  },
  "meta": {
    "traceId": "demo-longitudinal"
  }
}
```

### holistikListMedicationHistory

`GET /patients/{id}/medication-history` → 200. Izin: clinical.read. Scoped longitudinal review dan provenance, bukan daftar resep aktif. Missing history tidak menyatakan pasien tidak menggunakan obat.

Org/actor server-side; same-org FK, authorized purpose dan clinical privilege. No-store, audit aman tanpa PII raw. Read-only scoped. 

Trace Doc13/14/15/38/39, TR-05-04. C04 M05/M11; FR-052/020/074/032; AllergyIntolerance/MedicationStatement sesuai use case dan mapping valid; BPJS tidak default; PKP4#02, PKP15#04 kandidat; EA Patient360/pharmacy; UAT-A04. EP internal kandidat; evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; hasil kosong/unknown dan masking benar. Scoped longitudinal review dan provenance, bukan daftar resep aktif. Missing history tidak menyatakan pasien tidak menggunakan obat. Enum, legal policy, DTO dan conditional rules masih review.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "id": "51000000-0000-4000-8000-000000000008",
      "patientId": "51000000-0000-4000-8000-000000000009",
      "sourceType": "patient",
      "status": "active",
      "reviewedAt": "2026-11-29T02:00:00Z",
      "version": 1,
      "reportedName": "Obat contoh B"
    }
  ],
  "meta": {
    "traceId": "demo-longitudinal",
    "nextCursor": null
  }
}
```

### holistikRecordMedicationHistory

`POST /patients/{id}/medication-history` → 201. Izin: clinical.medication.history.write. Minimal salah satu identitas obat product/KFA/reportedName/verified reference. Jika banyak referensi harus konsisten. Dose numeric perlu unit; waktu awal <= akhir jika ada; sumber prior_dispense harus verified. Tidak menghasilkan Rx, dispense, ledger, charge atau otomatis menghentikan terapi.

Org/actor server-side; same-org FK, authorized purpose dan clinical privilege. No-store, audit aman tanpa PII raw. Idempotency-Key; local record, version, audit/event commit bersama. 

Trace Doc13/14/15/38/39, TR-05-04. C04 M05/M11; FR-052/020/074/032; AllergyIntolerance/MedicationStatement sesuai use case dan mapping valid; BPJS tidak default; PKP4#02, PKP15#04 kandidat; EA Patient360/pharmacy; UAT-A04. EP internal kandidat; evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak menggandakan efek; reject stale atau invalid refs; preserve history dan rollback. Minimal salah satu identitas obat product/KFA/reportedName/verified reference. Jika banyak referensi harus konsisten. Dose numeric perlu unit; waktu awal <= akhir jika ada; sumber prior_dispense harus verified. Tidak menghasilkan Rx, dispense, ledger, charge atau otomatis menghentikan terapi. Enum, legal policy, DTO dan conditional rules masih review.

Request example:
```json
{
  "sourceType": "patient",
  "status": "active",
  "reviewedAt": "2026-11-29T02:00:00Z",
  "reportedName": "Obat contoh B"
}
```

Response example:
```json
{
  "data": {
    "id": "51000000-0000-4000-8000-000000000010",
    "patientId": "51000000-0000-4000-8000-000000000011",
    "sourceType": "patient",
    "status": "active",
    "reviewedAt": "2026-11-29T02:00:00Z",
    "version": 1,
    "reportedName": "Obat contoh B"
  },
  "meta": {
    "traceId": "demo-longitudinal"
  }
}
```

### holistikReviseMedicationHistory

`POST /medication-history/{id}/revisions` → 201. Izin: clinical.medication.history.write. If-Match; changes tidak kosong; validasi resulting record; versi lama dan sumber tetap ada. Tidak mengubah resep/stock/billing yang asli.

Org/actor server-side; same-org FK, authorized purpose dan clinical privilege. No-store, audit aman tanpa PII raw. Idempotency-Key; local record, version, audit/event commit bersama. If-Match kandidat; 409 baseline, 412/428 belum freeze.

Trace Doc13/14/15/38/39, TR-05-04. C04 M05/M11; FR-052/020/074/032; AllergyIntolerance/MedicationStatement sesuai use case dan mapping valid; BPJS tidak default; PKP4#02, PKP15#04 kandidat; EA Patient360/pharmacy; UAT-A04. EP internal kandidat; evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak menggandakan efek; reject stale atau invalid refs; preserve history dan rollback. If-Match; changes tidak kosong; validasi resulting record; versi lama dan sumber tetap ada. Tidak mengubah resep/stock/billing yang asli. Enum, legal policy, DTO dan conditional rules masih review.

Request example:
```json
{
  "reason": "Klarifikasi sintetis",
  "changes": {
    "status": "stopped"
  }
}
```

Response example:
```json
{
  "data": {
    "id": "51000000-0000-4000-8000-000000000012",
    "patientId": "51000000-0000-4000-8000-000000000013",
    "sourceType": "patient",
    "status": "stopped",
    "reviewedAt": "2026-11-29T02:00:00Z",
    "version": 2,
    "reportedName": "Obat contoh B"
  },
  "meta": {
    "traceId": "demo-longitudinal"
  }
}
```

### holistikListPatientHistory

`GET /patients/{id}/history` → 200. Izin: clinical.read. Scope purpose/role khususnya social; provenance alias; tidak otomatis membuat diagnosis dari riwayat.

Org/actor server-side; same-org FK, authorized purpose dan clinical privilege. No-store, audit aman tanpa PII raw. Read-only scoped. 

Trace Doc13/14/15/38/39, TR-05-05. C05 M05/M02; FR-009/034/032; Condition history/complaint dan FamilyMemberHistory hanya jika sesuai use case; diagnosis klaim bukan history otomatis; PKP4#01/#02, PKP12#03 kandidat; EA clinical longitudinal; UAT-A05. EP internal kandidat; evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; hasil kosong/unknown dan masking benar. Scope purpose/role khususnya social; provenance alias; tidak otomatis membuat diagnosis dari riwayat. Enum, legal policy, DTO dan conditional rules masih review.

Request example:
```json
null
```

Response example:
```json
{
  "data": [
    {
      "id": "51000000-0000-4000-8000-000000000014",
      "patientId": "51000000-0000-4000-8000-000000000015",
      "historyType": "personal_current",
      "verificationStatus": "unconfirmed",
      "sourceType": "patient",
      "recordedAt": "2026-11-29T02:00:00Z",
      "version": 1,
      "narrative": "Riwayat sintetis"
    }
  ],
  "meta": {
    "traceId": "demo-longitudinal",
    "nextCursor": null
  }
}
```

### holistikCreateHistoryEntry

`POST /patients/{id}/history` → 201. Izin: clinical.history.write. Minimal concept atau narrative; family perlu relationshipConceptId; source Encounter same patient dan scope; family history bukan patient record baru; complaint tidak dipromosikan otomatis menjadi diagnosis.

Org/actor server-side; same-org FK, authorized purpose dan clinical privilege. No-store, audit aman tanpa PII raw. Idempotency-Key; local record, version, audit/event commit bersama. 

Trace Doc13/14/15/38/39, TR-05-05. C05 M05/M02; FR-009/034/032; Condition history/complaint dan FamilyMemberHistory hanya jika sesuai use case; diagnosis klaim bukan history otomatis; PKP4#01/#02, PKP12#03 kandidat; EA clinical longitudinal; UAT-A05. EP internal kandidat; evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak menggandakan efek; reject stale atau invalid refs; preserve history dan rollback. Minimal concept atau narrative; family perlu relationshipConceptId; source Encounter same patient dan scope; family history bukan patient record baru; complaint tidak dipromosikan otomatis menjadi diagnosis. Enum, legal policy, DTO dan conditional rules masih review.

Request example:
```json
{
  "historyType": "personal_current",
  "verificationStatus": "unconfirmed",
  "sourceType": "patient",
  "narrative": "Riwayat sintetis"
}
```

Response example:
```json
{
  "data": {
    "id": "51000000-0000-4000-8000-000000000016",
    "patientId": "51000000-0000-4000-8000-000000000017",
    "historyType": "personal_current",
    "verificationStatus": "unconfirmed",
    "sourceType": "patient",
    "recordedAt": "2026-11-29T02:00:00Z",
    "version": 1,
    "narrative": "Riwayat sintetis"
  },
  "meta": {
    "traceId": "demo-longitudinal"
  }
}
```

### holistikReviseHistoryEntry

`POST /history-entries/{id}/revisions` → 201. Izin: clinical.history.write. If-Match dan perubahan bermakna; pertahankan sumber dan versi historis, validasi final; tidak swap pasien.

Org/actor server-side; same-org FK, authorized purpose dan clinical privilege. No-store, audit aman tanpa PII raw. Idempotency-Key; local record, version, audit/event commit bersama. If-Match kandidat; 409 baseline, 412/428 belum freeze.

Trace Doc13/14/15/38/39, TR-05-05. C05 M05/M02; FR-009/034/032; Condition history/complaint dan FamilyMemberHistory hanya jika sesuai use case; diagnosis klaim bukan history otomatis; PKP4#01/#02, PKP12#03 kandidat; EA clinical longitudinal; UAT-A05. EP internal kandidat; evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak menggandakan efek; reject stale atau invalid refs; preserve history dan rollback. If-Match dan perubahan bermakna; pertahankan sumber dan versi historis, validasi final; tidak swap pasien. Enum, legal policy, DTO dan conditional rules masih review.

Request example:
```json
{
  "reason": "Klarifikasi sintetis",
  "changes": {
    "narrative": "Riwayat sintetis diklarifikasi"
  }
}
```

Response example:
```json
{
  "data": {
    "id": "51000000-0000-4000-8000-000000000018",
    "patientId": "51000000-0000-4000-8000-000000000019",
    "historyType": "personal_current",
    "verificationStatus": "unconfirmed",
    "sourceType": "patient",
    "recordedAt": "2026-11-29T02:00:00Z",
    "version": 2,
    "narrative": "Riwayat sintetis diklarifikasi"
  },
  "meta": {
    "traceId": "demo-longitudinal"
  }
}
```

### holistikRecordHistoryReview

`POST /encounters/{id}/history-reviews` → 201. Izin: clinical.history.review. Patient dari Encounter. present membutuhkan entry refs yang relevan; unknown/unable dan none_reported berbeda; alasan sesuai SOP; konflik existing facts harus terlihat, tidak overwrite source. Event HistoryReviewed; bukan diagnosis otomatis.

Org/actor server-side; same-org FK, authorized purpose dan clinical privilege. No-store, audit aman tanpa PII raw. Idempotency-Key; local record, version, audit/event commit bersama. If-Match kandidat; 409 baseline, 412/428 belum freeze.

Trace Doc13/14/15/38/39, TR-05-05. C05 M05/M02; FR-009/034/032; Condition history/complaint dan FamilyMemberHistory hanya jika sesuai use case; diagnosis klaim bukan history otomatis; PKP4#01/#02, PKP12#03 kandidat; EA clinical longitudinal; UAT-A05. EP internal kandidat; evidence GAP.

Acceptance belum diuji: valid scoped; cross-tenant denied; retry tidak menggandakan efek; reject stale atau invalid refs; preserve history dan rollback. Patient dari Encounter. present membutuhkan entry refs yang relevan; unknown/unable dan none_reported berbeda; alasan sesuai SOP; konflik existing facts harus terlihat, tidak overwrite source. Event HistoryReviewed; bukan diagnosis otomatis. Enum, legal policy, DTO dan conditional rules masih review.

Request example:
```json
{
  "domainCode": "personal_past",
  "reviewState": "unknown",
  "entryRefs": [],
  "reviewedAt": "2026-11-29T02:00:00Z",
  "reason": "Informasi belum tersedia"
}
```

Response example:
```json
{
  "data": {
    "id": "51000000-0000-4000-8000-000000000020",
    "encounterId": "51000000-0000-4000-8000-000000000021",
    "domainCode": "personal_past",
    "reviewState": "unknown",
    "entryRefs": [],
    "reviewedAt": "2026-11-29T02:00:00Z",
    "version": 1,
    "reason": "Informasi belum tersedia"
  },
  "meta": {
    "traceId": "demo-longitudinal"
  }
}
```

## Safety boundary dan freeze

Drug scope tidak berarti all. Unknown atau unable bukan none_known; known allergy dan review conflict tetap terlihat saat prescribing. Tidak ada klaim otomatis aman meresepkan, tidak ada clinical override otomatis. Medication history bukan resep/dispense/stock/charge. History complaint bukan diagnosis. Snapshot refs harus same-patient, exact version dan tervalidasi ulang. Bentuk changes/reactionAdditions, ETag untuk review create, pagination envelope allergy, enum, discrepancy workflow, alias provenance, SOP dan mapping partner perlu freeze. Contoh independen; acceptance belum dieksekusi.
