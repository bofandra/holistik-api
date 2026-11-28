# Resep & Farmasi — v0.15.0-draft

Doc24 bagian 2–3, Doc22 model, Doc23 ETL. D08–D11, TR-08-01/02. P16/P17/P18 dipertahankan. Semua contoh sintetis; tidak ada petunjuk terapi, mock atau backend. Schema DTO dan kode error masih kandidat.

[OpenAPI](../../openapi/pharmacy-extension.json) · [Registry](../../openapi/pharmacy-catalog.json) · [Postman](../../postman/pharmacy-extension.postman_collection.json)

## Alur
Dokter mencari obat → draft → place setelah tanda tangan valid → telaah farmasi → klarifikasi/amend/re-sign/re-review jika perlu → resolusi alert dan pemeriksaan independen sesuai SOP. Tidak ada stock issue atau dispense pada tahap ini. Farmasi internal hanya jika izin fasilitas, petugas dan SOP memenuhi syarat. Reuse master obat, KFA, formularium, alergi/CDS, dan signature; tidak mengasumsikan kode eksternal. Decimal string memakai kandidat numeric(18,6), >0 untuk jumlah/dosis yang berlaku; exact conversion, tidak menggunakan float. Tidak ada nilai dosis default.

## Traceability
- **TR-08-01:** D01/D02/D08 M11/M05; FR-003/020/037/038/013; P16/P17; Medication + MedicationRequest; KFA 92/93 NC, racikan sesuai profil; BPJS formularium JKN terpisah dari lokal; PKP15#01/#02/#04, PKP5#01 (indeks internal); EA pharmacy/master/signing; prescription/revision/line/ingredient; PrescriptionPlaced; UAT-RX01; evidence GAP.
- **TR-08-02:** D09/D10/D11 M11/M05; FR-020/074/052; P18; Observation pengkajian hanya jika profil applicable, tidak semua alert; BPJS internal kecuali kontrak; PKP15#04/#09, PMKP2#03 (indeks internal); EA safety/CDS; prescription_review/review_item/medication_alert/safety_check; PrescriptionReviewed; UAT-RX02; evidence GAP.

## Endpoint

| Method | Path | Operation ID | Izin |
|---|---|---|---|
| GET | `/pharmacy/drug-products` | holistikSearchPrescribableDrugs | prescription.read |
| POST | `/pharmacy/prescriptions/drafts` | createPrescriptionDraft | prescription.write |
| PATCH | `/pharmacy/prescriptions/{id}/draft` | holistikUpdatePrescriptionDraft | prescription.write |
| GET | `/pharmacy/prescriptions/{id}` | holistikGetPrescription | prescription.read |
| POST | `/pharmacy/prescriptions/{id}/place` | placePrescription | prescription.place |
| POST | `/pharmacy/prescriptions/{id}/amendments` | holistikAmendPlacedPrescription | prescription.place |
| POST | `/pharmacy/prescriptions/{id}/cancel-remaining` | holistikCancelRemainingPrescription | prescription.place |
| GET | `/pharmacy/prescriptions/{id}/authorized-copy` | holistikGetPrescriptionCopy | prescription.read |
| GET | `/pharmacy/worklist` | holistikListPharmacyWorklist | pharmacy.review |
| POST | `/pharmacy/prescriptions/{id}/review` | reviewPrescription | pharmacy.review |
| POST | `/pharmacy/medication-alerts/{id}/resolve` | holistikResolveMedicationAlert | clinical.cds.review |
| POST | `/pharmacy/medication-alerts/{id}/approve-override` | holistikApproveMedicationOverride | pharmacy.safety.approve |
| GET | `/pharmacy/prescriptions/{id}/alerts` | holistikListMedicationAlerts | pharmacy.review |
| POST | `/pharmacy/prescriptions/{id}/safety-checks` | holistikRecordMedicationSafetyCheck | pharmacy.safety.check |

### holistikSearchPrescribableDrugs

`GET /pharmacy/drug-products` → 200. Izin: `prescription.read`. Cari SKU/konsep master aktif; stok advisory, bukan reservasi; tidak membuat master KFA kedua.

**Acceptance (belum diuji):** scope sah berhasil; lintas organisasi ditolak; hasil tidak mengubah state; aturan domain di atas diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 422 VALIDATION_ERROR, 429 RATE_LIMITED, 503 UNAVAILABLE.

Response:
```json
{
  "data": [
    {
      "id": "80000000-0000-4000-8000-000000000001",
      "conceptId": "80000000-0000-4000-8000-000000000001",
      "display": "OBAT CONTOH",
      "form": "demo",
      "strength": "demo",
      "formularyStatus": "included",
      "riskFlags": [],
      "mappingStatus": "approved",
      "availabilityAdvisory": "unknown"
    }
  ],
  "meta": {
    "traceId": "demo-rx",
    "nextCursor": null
  }
}
```

### createPrescriptionDraft

`POST /pharmacy/prescriptions/drafts` → 201. Izin: `prescription.write`. Patient dan dokter dari Encounter/sesi; NC butuh produk/konsep yang sah; compound wajib ingredients; PRN alasan, unit dan dosis kondisional. Tidak mengubah stok.

**Acceptance (belum diuji):** scope sah berhasil; lintas organisasi ditolak; retry tidak menggandakan efek; stale version ditolak; rollback atomik; aturan domain di atas diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 409 IDEMPOTENCY_CONFLICT, 409 STALE_VERSION, 422 VALIDATION_ERROR, 422 ALLERGY_REVIEW_REQUIRED, 422 INVALID_UNIT_CONVERSION, 429 RATE_LIMITED, 503 UNAVAILABLE.

Request:
```json
{
  "encounterId": "80000000-0000-4000-8000-000000000001",
  "authoredAt": "2026-11-28T04:00:00Z",
  "fulfillmentMode": "internal",
  "lines": [
    {
      "lineType": "non_compound",
      "fulfillmentMode": "internal",
      "medicationDisplay": "OBAT CONTOH — bukan obat nyata",
      "dosageFormConceptId": "80000000-0000-4000-8000-000000000001",
      "routeConceptId": "80000000-0000-4000-8000-000000000001",
      "prn": false,
      "patientInstruction": "Instruksi sintetis",
      "quantity": "2",
      "quantityUnitConceptId": "80000000-0000-4000-8000-000000000001",
      "substitutionAllowed": false,
      "drugProductId": "80000000-0000-4000-8000-000000000001",
      "prescribedKfaConceptId": "80000000-0000-4000-8000-000000000001",
      "doseValue": "1",
      "doseUnitConceptId": "80000000-0000-4000-8000-000000000001"
    }
  ]
}
```
Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000001",
    "encounterId": "80000000-0000-4000-8000-000000000001",
    "prescriptionNumber": "RX-DEMO",
    "revisionNo": 1,
    "version": 1,
    "orderStatus": "draft",
    "reviewStatus": "pending",
    "fulfillmentStatus": "unfulfilled",
    "fulfillmentMode": "internal",
    "integrationStatus": "not_queued",
    "lines": [
      {
        "lineId": "80000000-0000-4000-8000-000000000001",
        "lineRevisionNo": 1,
        "specification": {
          "lineType": "non_compound",
          "fulfillmentMode": "internal",
          "medicationDisplay": "OBAT CONTOH — bukan obat nyata",
          "dosageFormConceptId": "80000000-0000-4000-8000-000000000001",
          "routeConceptId": "80000000-0000-4000-8000-000000000001",
          "prn": false,
          "patientInstruction": "Instruksi sintetis",
          "quantity": "2",
          "quantityUnitConceptId": "80000000-0000-4000-8000-000000000001",
          "substitutionAllowed": false,
          "drugProductId": "80000000-0000-4000-8000-000000000001",
          "prescribedKfaConceptId": "80000000-0000-4000-8000-000000000001"
        },
        "handedOverQuantity": "0",
        "remainingQuantity": "2"
      }
    ]
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

### holistikUpdatePrescriptionDraft

`PATCH /pharmacy/prescriptions/{id}/draft` → 200. Izin: `prescription.write`. Hanya draft; lineChanges kandidat add/replace/remove; replace/remove wajib lineId; add/replace wajib line; remove tanpa line; tidak mengubah signed snapshot.

**Acceptance (belum diuji):** scope sah berhasil; lintas organisasi ditolak; retry tidak menggandakan efek; stale version ditolak; rollback atomik; aturan domain di atas diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 409 IDEMPOTENCY_CONFLICT, 409 STALE_VERSION, 412 STALE_VERSION, 422 VALIDATION_ERROR, 428 VERSION_REQUIRED, 429 RATE_LIMITED, 503 UNAVAILABLE.

Request:
```json
{
  "lineChanges": [
    {
      "action": "add",
      "line": {
        "lineType": "non_compound",
        "fulfillmentMode": "internal",
        "medicationDisplay": "OBAT CONTOH — bukan obat nyata",
        "dosageFormConceptId": "80000000-0000-4000-8000-000000000001",
        "routeConceptId": "80000000-0000-4000-8000-000000000001",
        "prn": false,
        "patientInstruction": "Instruksi sintetis",
        "quantity": "2",
        "quantityUnitConceptId": "80000000-0000-4000-8000-000000000001",
        "substitutionAllowed": false,
        "drugProductId": "80000000-0000-4000-8000-000000000001"
      }
    }
  ]
}
```
Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000001",
    "encounterId": "80000000-0000-4000-8000-000000000001",
    "prescriptionNumber": "RX-DEMO",
    "revisionNo": 1,
    "version": 1,
    "orderStatus": "draft",
    "reviewStatus": "pending",
    "fulfillmentStatus": "unfulfilled",
    "fulfillmentMode": "internal",
    "integrationStatus": "not_queued",
    "lines": [
      {
        "lineId": "80000000-0000-4000-8000-000000000001",
        "lineRevisionNo": 1,
        "specification": {
          "lineType": "non_compound",
          "fulfillmentMode": "internal",
          "medicationDisplay": "OBAT CONTOH — bukan obat nyata",
          "dosageFormConceptId": "80000000-0000-4000-8000-000000000001",
          "routeConceptId": "80000000-0000-4000-8000-000000000001",
          "prn": false,
          "patientInstruction": "Instruksi sintetis",
          "quantity": "2",
          "quantityUnitConceptId": "80000000-0000-4000-8000-000000000001",
          "substitutionAllowed": false,
          "drugProductId": "80000000-0000-4000-8000-000000000001",
          "prescribedKfaConceptId": "80000000-0000-4000-8000-000000000001"
        },
        "handedOverQuantity": "0",
        "remainingQuantity": "2"
      }
    ]
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

### holistikGetPrescription

`GET /pharmacy/prescriptions/{id}` → 200. Izin: `prescription.read`. Order, review, fulfillment dan integration adalah status independen.

**Acceptance (belum diuji):** scope sah berhasil; lintas organisasi ditolak; hasil tidak mengubah state; aturan domain di atas diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 422 VALIDATION_ERROR, 429 RATE_LIMITED, 503 UNAVAILABLE.

Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000001",
    "encounterId": "80000000-0000-4000-8000-000000000001",
    "prescriptionNumber": "RX-DEMO",
    "revisionNo": 1,
    "version": 1,
    "orderStatus": "draft",
    "reviewStatus": "pending",
    "fulfillmentStatus": "unfulfilled",
    "fulfillmentMode": "internal",
    "integrationStatus": "not_queued",
    "lines": [
      {
        "lineId": "80000000-0000-4000-8000-000000000001",
        "lineRevisionNo": 1,
        "specification": {
          "lineType": "non_compound",
          "fulfillmentMode": "internal",
          "medicationDisplay": "OBAT CONTOH — bukan obat nyata",
          "dosageFormConceptId": "80000000-0000-4000-8000-000000000001",
          "routeConceptId": "80000000-0000-4000-8000-000000000001",
          "prn": false,
          "patientInstruction": "Instruksi sintetis",
          "quantity": "2",
          "quantityUnitConceptId": "80000000-0000-4000-8000-000000000001",
          "substitutionAllowed": false,
          "drugProductId": "80000000-0000-4000-8000-000000000001",
          "prescribedKfaConceptId": "80000000-0000-4000-8000-000000000001"
        },
        "handedOverQuantity": "0",
        "remainingQuantity": "2"
      }
    ]
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

### placePrescription

`POST /pharmacy/prescriptions/{id}/place` → 200 atau 202 signature pending. Izin: `prescription.place`. Validasi versi alergi, kelengkapan, formularium, privilege dan signature exact snapshot. Unknown bukan NKDA. 202 hanya TTE pending; jangan tandai placed atau dispense. Event PrescriptionPlaced setelah signature sah.

**Acceptance (belum diuji):** scope sah berhasil; lintas organisasi ditolak; retry tidak menggandakan efek; stale version ditolak; rollback atomik; aturan domain di atas diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 409 IDEMPOTENCY_CONFLICT, 409 STALE_VERSION, 409 REVIEW_OUTDATED, 412 STALE_VERSION, 422 VALIDATION_ERROR, 422 ALLERGY_REVIEW_REQUIRED, 422 BLOCKING_ALERT, 422 INVALID_UNIT_CONVERSION, 428 VERSION_REQUIRED, 429 RATE_LIMITED, 503 UNAVAILABLE.

Request:
```json
{
  "expectedRevision": 1,
  "confirmation": true
}
```
Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000001",
    "encounterId": "80000000-0000-4000-8000-000000000001",
    "prescriptionNumber": "RX-DEMO",
    "revisionNo": 1,
    "version": 1,
    "orderStatus": "placed",
    "reviewStatus": "pending",
    "fulfillmentStatus": "unfulfilled",
    "fulfillmentMode": "internal",
    "integrationStatus": "queued",
    "lines": [
      {
        "lineId": "80000000-0000-4000-8000-000000000001",
        "lineRevisionNo": 1,
        "specification": {
          "lineType": "non_compound",
          "fulfillmentMode": "internal",
          "medicationDisplay": "OBAT CONTOH — bukan obat nyata",
          "dosageFormConceptId": "80000000-0000-4000-8000-000000000001",
          "routeConceptId": "80000000-0000-4000-8000-000000000001",
          "prn": false,
          "patientInstruction": "Instruksi sintetis",
          "quantity": "2",
          "quantityUnitConceptId": "80000000-0000-4000-8000-000000000001",
          "substitutionAllowed": false,
          "drugProductId": "80000000-0000-4000-8000-000000000001",
          "prescribedKfaConceptId": "80000000-0000-4000-8000-000000000001"
        },
        "handedOverQuantity": "0",
        "remainingQuantity": "2"
      }
    ]
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

### holistikAmendPlacedPrescription

`POST /pharmacy/prescriptions/{id}/amendments` → 201. Izin: `prescription.place`. Revisi draft baru; riwayat signed dan actual handover tetap immutable; re-sign/re-review; tidak boleh mengurangi jumlah di bawah actual.

**Acceptance (belum diuji):** scope sah berhasil; lintas organisasi ditolak; retry tidak menggandakan efek; stale version ditolak; rollback atomik; aturan domain di atas diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 409 IDEMPOTENCY_CONFLICT, 409 STALE_VERSION, 412 STALE_VERSION, 422 VALIDATION_ERROR, 428 VERSION_REQUIRED, 429 RATE_LIMITED, 503 UNAVAILABLE.

Request:
```json
{
  "reason": "demo",
  "lineChanges": [
    {
      "action": "add",
      "line": {
        "lineType": "non_compound",
        "fulfillmentMode": "internal",
        "medicationDisplay": "OBAT CONTOH — bukan obat nyata",
        "dosageFormConceptId": "80000000-0000-4000-8000-000000000001",
        "routeConceptId": "80000000-0000-4000-8000-000000000001",
        "prn": false,
        "patientInstruction": "Instruksi sintetis",
        "quantity": "2",
        "quantityUnitConceptId": "80000000-0000-4000-8000-000000000001",
        "substitutionAllowed": false,
        "drugProductId": "80000000-0000-4000-8000-000000000001"
      }
    }
  ]
}
```
Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000001",
    "encounterId": "80000000-0000-4000-8000-000000000001",
    "prescriptionNumber": "RX-DEMO",
    "revisionNo": 1,
    "version": 1,
    "orderStatus": "draft",
    "reviewStatus": "pending",
    "fulfillmentStatus": "unfulfilled",
    "fulfillmentMode": "internal",
    "integrationStatus": "not_queued",
    "lines": [
      {
        "lineId": "80000000-0000-4000-8000-000000000001",
        "lineRevisionNo": 1,
        "specification": {
          "lineType": "non_compound",
          "fulfillmentMode": "internal",
          "medicationDisplay": "OBAT CONTOH — bukan obat nyata",
          "dosageFormConceptId": "80000000-0000-4000-8000-000000000001",
          "routeConceptId": "80000000-0000-4000-8000-000000000001",
          "prn": false,
          "patientInstruction": "Instruksi sintetis",
          "quantity": "2",
          "quantityUnitConceptId": "80000000-0000-4000-8000-000000000001",
          "substitutionAllowed": false,
          "drugProductId": "80000000-0000-4000-8000-000000000001",
          "prescribedKfaConceptId": "80000000-0000-4000-8000-000000000001"
        },
        "handedOverQuantity": "0",
        "remainingQuantity": "2"
      }
    ]
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

### holistikCancelRemainingPrescription

`POST /pharmacy/prescriptions/{id}/cancel-remaining` → 200. Izin: `prescription.place`. Batalkan sisa saja, bukan handover aktual. Set ID dan expectedVersions harus identik, periksa lock dan sisa; release reservation hanya yang belum consumed.

**Acceptance (belum diuji):** scope sah berhasil; lintas organisasi ditolak; retry tidak menggandakan efek; stale version ditolak; rollback atomik; aturan domain di atas diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 409 IDEMPOTENCY_CONFLICT, 409 STALE_VERSION, 412 STALE_VERSION, 422 VALIDATION_ERROR, 428 VERSION_REQUIRED, 429 RATE_LIMITED, 503 UNAVAILABLE.

Request:
```json
{
  "lineIds": [
    "80000000-0000-4000-8000-000000000001"
  ],
  "reason": "demo",
  "expectedVersions": [
    {
      "lineId": "80000000-0000-4000-8000-000000000001",
      "version": 1
    }
  ]
}
```
Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000001",
    "encounterId": "80000000-0000-4000-8000-000000000001",
    "prescriptionNumber": "RX-DEMO",
    "revisionNo": 1,
    "version": 1,
    "orderStatus": "placed",
    "reviewStatus": "pending",
    "fulfillmentStatus": "unfulfilled",
    "fulfillmentMode": "internal",
    "integrationStatus": "queued",
    "lines": [
      {
        "lineId": "80000000-0000-4000-8000-000000000001",
        "lineRevisionNo": 1,
        "specification": {
          "lineType": "non_compound",
          "fulfillmentMode": "internal",
          "medicationDisplay": "OBAT CONTOH — bukan obat nyata",
          "dosageFormConceptId": "80000000-0000-4000-8000-000000000001",
          "routeConceptId": "80000000-0000-4000-8000-000000000001",
          "prn": false,
          "patientInstruction": "Instruksi sintetis",
          "quantity": "2",
          "quantityUnitConceptId": "80000000-0000-4000-8000-000000000001",
          "substitutionAllowed": false,
          "drugProductId": "80000000-0000-4000-8000-000000000001",
          "prescribedKfaConceptId": "80000000-0000-4000-8000-000000000001"
        },
        "handedOverQuantity": "0",
        "remainingQuantity": "0"
      }
    ]
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

### holistikGetPrescriptionCopy

`GET /pharmacy/prescriptions/{id}/authorized-copy` → 200. Izin: `prescription.read`. Salinan signed privat; privilege penerima, audit, no-store; resep keluar bukan dispensing lokal. MIME PDF kandidat, belum freeze.

**Acceptance (belum diuji):** scope sah berhasil; lintas organisasi ditolak; hasil tidak mengubah state; aturan domain di atas diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 422 VALIDATION_ERROR, 429 RATE_LIMITED, 503 UNAVAILABLE.

Response: binary PDF privat kandidat; tidak ada file pasien pada contoh.

### holistikListPharmacyWorklist

`GET /pharmacy/worklist` → 200. Izin: `pharmacy.review`. Scope location/authorization; exclude external-only; readiness berbeda dari review.

**Acceptance (belum diuji):** scope sah berhasil; lintas organisasi ditolak; hasil tidak mengubah state; aturan domain di atas diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 422 VALIDATION_ERROR, 429 RATE_LIMITED, 503 UNAVAILABLE.

Response:
```json
{
  "data": [
    {
      "prescriptionId": "80000000-0000-4000-8000-000000000001",
      "prescriptionRevisionNo": 1,
      "reviewStatus": "pending",
      "readiness": "blocked"
    }
  ],
  "meta": {
    "traceId": "demo-rx",
    "nextCursor": null
  }
}
```

### reviewPrescription

`POST /pharmacy/prescriptions/{id}/review` → 201. Izin: `pharmacy.review`. Review exact current revision dan allergy; fail/unknown wajib tindak lanjut sesuai SOP; tidak otomatis pass; clarification/rejection blok persiapan; perubahan versi invalidate approval.

**Acceptance (belum diuji):** scope sah berhasil; lintas organisasi ditolak; retry tidak menggandakan efek; stale version ditolak; rollback atomik; aturan domain di atas diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 409 IDEMPOTENCY_CONFLICT, 409 STALE_VERSION, 409 REVIEW_OUTDATED, 412 STALE_VERSION, 422 VALIDATION_ERROR, 422 ALLERGY_REVIEW_REQUIRED, 422 BLOCKING_ALERT, 428 VERSION_REQUIRED, 429 RATE_LIMITED, 503 UNAVAILABLE.

Request:
```json
{
  "prescriptionRevisionNo": 1,
  "protocolVersionId": "80000000-0000-4000-8000-000000000001",
  "checks": [
    {
      "checkType": "administrative",
      "outcome": "pass"
    }
  ],
  "decision": "clarification",
  "reviewedAt": "2026-11-28T04:00:00Z",
  "decisionReason": "Contoh perlu klarifikasi"
}
```
Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000001",
    "prescriptionId": "80000000-0000-4000-8000-000000000001",
    "prescriptionRevisionNo": 1,
    "status": "clarification",
    "reviewedAt": "2026-11-28T04:00:00Z",
    "version": 1
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

### holistikResolveMedicationAlert

`POST /pharmacy/medication-alerts/{id}/resolve` → 200. Izin: `clinical.cds.review`. Mitigasi atau request override; request bukan approval. Non-overridable block ditolak; evidence dan rule version wajib.

**Acceptance (belum diuji):** scope sah berhasil; lintas organisasi ditolak; retry tidak menggandakan efek; stale version ditolak; rollback atomik; aturan domain di atas diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 409 IDEMPOTENCY_CONFLICT, 409 STALE_VERSION, 412 STALE_VERSION, 422 VALIDATION_ERROR, 422 BLOCKING_ALERT, 428 VERSION_REQUIRED, 429 RATE_LIMITED, 503 UNAVAILABLE.

Request:
```json
{
  "decision": "mitigate",
  "reason": "demo",
  "evidenceRefs": [
    "80000000-0000-4000-8000-000000000001"
  ]
}
```
Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000001",
    "prescriptionId": "80000000-0000-4000-8000-000000000001",
    "prescriptionRevisionNo": 1,
    "ruleVersionId": "80000000-0000-4000-8000-000000000001",
    "severity": "warning",
    "status": "mitigated",
    "evidenceRefs": [],
    "version": 1
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

### holistikApproveMedicationOverride

`POST /pharmacy/medication-alerts/{id}/approve-override` → 200. Izin: `pharmacy.safety.approve`. Approval independen bila kebijakan mewajibkan; privilege, rule, evidence dan versi terkini; non-overridable block ditolak.

**Acceptance (belum diuji):** scope sah berhasil; lintas organisasi ditolak; retry tidak menggandakan efek; stale version ditolak; rollback atomik; aturan domain di atas diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 409 IDEMPOTENCY_CONFLICT, 409 STALE_VERSION, 412 STALE_VERSION, 422 VALIDATION_ERROR, 422 BLOCKING_ALERT, 428 VERSION_REQUIRED, 429 RATE_LIMITED, 503 UNAVAILABLE.

Request:
```json
{
  "reason": "demo"
}
```
Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000001",
    "prescriptionId": "80000000-0000-4000-8000-000000000001",
    "prescriptionRevisionNo": 1,
    "ruleVersionId": "80000000-0000-4000-8000-000000000001",
    "severity": "warning",
    "status": "override_approved",
    "evidenceRefs": [],
    "version": 1
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

### holistikListMedicationAlerts

`GET /pharmacy/prescriptions/{id}/alerts` → 200. Izin: `pharmacy.review`. Severity dan bukti berdasarkan approved CDS rule; unknown bukan negatif; tidak menciptakan threshold klinis.

**Acceptance (belum diuji):** scope sah berhasil; lintas organisasi ditolak; hasil tidak mengubah state; aturan domain di atas diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 422 VALIDATION_ERROR, 429 RATE_LIMITED, 503 UNAVAILABLE.

Response:
```json
{
  "data": [
    {
      "id": "80000000-0000-4000-8000-000000000001",
      "prescriptionId": "80000000-0000-4000-8000-000000000001",
      "prescriptionRevisionNo": 1,
      "ruleVersionId": "80000000-0000-4000-8000-000000000001",
      "severity": "warning",
      "status": "open",
      "evidenceRefs": [],
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-rx",
    "nextCursor": null
  }
}
```

### holistikRecordMedicationSafetyCheck

`POST /pharmacy/prescriptions/{id}/safety-checks` → 201. Izin: `pharmacy.safety.check`. Checker dari sesi; second checker independen jika diwajibkan; check terikat versi resep/review/produk/lot; perubahan invalidate check.

**Acceptance (belum diuji):** scope sah berhasil; lintas organisasi ditolak; retry tidak menggandakan efek; stale version ditolak; rollback atomik; aturan domain di atas diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 409 IDEMPOTENCY_CONFLICT, 409 STALE_VERSION, 409 REVIEW_OUTDATED, 412 STALE_VERSION, 422 VALIDATION_ERROR, 422 SECOND_CHECK_REQUIRED, 428 VERSION_REQUIRED, 429 RATE_LIMITED, 503 UNAVAILABLE.

Request:
```json
{
  "reviewId": "80000000-0000-4000-8000-000000000001",
  "lineId": "80000000-0000-4000-8000-000000000001",
  "policyVersionId": "80000000-0000-4000-8000-000000000001",
  "checkType": "high_alert",
  "checkSequence": 1,
  "outcome": "fail"
}
```
Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000001",
    "reviewId": "80000000-0000-4000-8000-000000000001",
    "lineId": "80000000-0000-4000-8000-000000000001",
    "checkSequence": 1,
    "outcome": "fail",
    "checkedAt": "2026-11-28T04:00:00Z"
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

## Field dictionary
W = wajib secara schema; K/O = kondisional/opsional (lihat business rules). DTO camelCase; DB snake_case, beberapa mapping kandidat. Tidak semua field view boleh diinput. 

### Ingredient

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `prescribedConceptId` | string | W | Konsep bahan yang diresepkan |
| `componentType` | string | W | Jenis komponen |
| `numerator` | string | W | Pembilang strength |
| `numeratorUnitConceptId` | string | W | Unit pembilang |
| `denominator` | string | W | Penyebut strength; harus positif |
| `denominatorUnitConceptId` | string | W | Unit penyebut |
| `basis` | string | W | Basis rasio |

### DosageSchedule

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `sequenceNo` | integer | W | Urutan jadwal |
| `periodStart` | string | K/O | Mulai jadwal |
| `periodEnd` | string | K/O | Akhir jadwal |
| `doseValue` | string | W | Dosis per pemberian |
| `doseUnitConceptId` | string | W | Unit dosis |
| `frequencyValue` | string | K/O | Jumlah pemberian |
| `frequencyPeriod` | string | K/O | Panjang periode |
| `frequencyPeriodUnit` | string | K/O | Unit periode |
| `routeConceptId` | string | K/O | Rute |
| `patientInstruction` | string | W | Instruksi sintetis |

### PrescriptionLine

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `lineType` | string | W | Jenis resep |
| `fulfillmentMode` | string | W | Mode item |
| `drugProductId` | string | K/O | SKU lokal, kondisional |
| `prescribedKfaConceptId` | string | K/O | Referensi konsep master, bukan kode KFA literal |
| `medicationDisplay` | string | W | Nama sintetis |
| `dosageFormConceptId` | string | W | Konsep bentuk sediaan |
| `doseValue` | string | K/O | Dosis per pemberian, bukan jumlah resep |
| `doseUnitConceptId` | string | K/O | Unit dosis |
| `doseText` | string | K/O | Regimen kompleks jika sesuai SOP |
| `routeConceptId` | string | W | Rute |
| `frequencyValue` | string | K/O | Frekuensi |
| `frequencyPeriod` | string | K/O | Panjang periode |
| `frequencyPeriodUnit` | string | K/O | Unit periode |
| `timingCode` | string | K/O | Kode timing berlaku |
| `prn` | boolean | W | Bila diperlukan |
| `prnReason` | string | K/O | Wajib kondisional bila PRN |
| `durationValue` | string | K/O | Durasi |
| `durationUnit` | string | K/O | Unit durasi |
| `patientInstruction` | string | W | Instruksi contoh, bukan panduan terapi |
| `indicationRef` | string | K/O | Referensi indikasi |
| `quantity` | string | W | Jumlah total output yang diresepkan; >0 |
| `quantityUnitConceptId` | string | W | Unit output |
| `substitutionAllowed` | boolean | W | Izin substitusi sesuai kebijakan |
| `formularyExceptionReason` | string | K/O | Alasan pengecualian kondisional |
| `ingredients` | array[] | K/O | Daftar Ingredient |
| `dosageSchedules` | array[] | K/O | Daftar DosageSchedule |

### DraftRequest

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `encounterId` | string | W | Encounter aktif |
| `authoredAt` | string | W | Waktu resep aktual |
| `fulfillmentMode` | string | W | Mode header |
| `allergyReviewId` | string | K/O | Review alergi |
| `formularyVersionId` | string | K/O | Versi formularium |
| `sourceNoteId` | string | K/O | Catatan sumber |
| `sourceNoteRevision` | integer | K/O | Versi catatan sumber |
| `lines` | array[] | W | Daftar PrescriptionLine |

### LineChange

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `action` | string | W | Operasi kandidat |
| `lineId` | string | K/O | Wajib untuk replace/remove |
| `line` | PrescriptionLine | K/O | Struktur kandidat; lihat OpenAPI |

### UpdateDraft

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `lineChanges` | array[] | W | Daftar LineChange |
| `fulfillmentMode` | string | K/O | Mode header |
| `allergyReviewId` | string | K/O | Review terbaru |
| `formularyVersionId` | string | K/O | Versi formularium |

### PlaceRequest

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `expectedRevision` | integer | W | Revisi resep tepat |
| `confirmation` | boolean | W | Konfirmasi penempatan oleh prescriber |
| `allergyReviewVersion` | integer | K/O | Versi review alergi terkini |

### AmendRequest

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `reason` | string | W | Alasan perubahan |
| `lineChanges` | array[] | W | Daftar LineChange |

### CancelRequest

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `lineIds` | array[] | W | Struktur kandidat; lihat OpenAPI |
| `reason` | string | W | Alasan pembatalan sisa |
| `expectedVersions` | array[] | W | Struktur kandidat; lihat OpenAPI |

### ReviewCheck

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `lineId` | string | K/O | Jika telaah per item |
| `checkType` | string | W | Jenis pemeriksaan |
| `outcome` | string | W | Hasil aktual |
| `findingText` | string | K/O | Temuan kondisional |
| `resolutionText` | string | K/O | Resolusi kondisional |

### ReviewRequest

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `prescriptionRevisionNo` | integer | W | Revisi yang ditelaah |
| `protocolVersionId` | string | W | Protokol telaah |
| `allergyReviewId` | string | K/O | Review alergi |
| `allergyReviewVersion` | integer | K/O | Versi review alergi |
| `checks` | array[] | W | Daftar ReviewCheck |
| `decision` | string | W | Keputusan apoteker |
| `decisionReason` | string | K/O | Alasan keputusan kondisional |
| `reviewedAt` | string | W | Waktu aktual |

### AlertResolution

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `decision` | string | W | Keputusan |
| `reason` | string | W | Alasan |
| `evidenceRefs` | array[] | W | Struktur kandidat; lihat OpenAPI |

### OverrideApproval

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `reason` | string | W | Justifikasi independen |

### SafetyCheckRequest

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `reviewId` | string | W | Telaah terkini |
| `lineId` | string | W | Item |
| `preparationId` | string | K/O | Penyiapan kondisional |
| `policyVersionId` | string | W | Versi kebijakan |
| `checkType` | string | W | Jenis pemeriksaan |
| `checkSequence` | integer | W | Urutan pemeriksa |
| `outcome` | string | W | Hasil aktual |
| `evidenceRef` | string | K/O | Bukti kondisional |

### DrugView

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `id` | string | W | SKU |
| `conceptId` | string | W | Konsep KFA master |
| `display` | string | W | Nama sintetis |
| `form` | string | W | Bentuk |
| `strength` | string | W | Kekuatan contoh |
| `formularyStatus` | string | W | Status formularium kandidat |
| `riskFlags` | array[] | W | Struktur kandidat; lihat OpenAPI |
| `mappingStatus` | string | W | Mapping |
| `availabilityAdvisory` | string | W | Informasi bukan reservasi |

### RxView

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `id` | string | W | Resep logis |
| `encounterId` | string | W | Encounter |
| `prescriptionNumber` | string | W | Nomor sintetis |
| `revisionNo` | integer | W | Revisi aktif |
| `version` | integer | W | Versi aggregate |
| `orderStatus` | string | W | Status order |
| `reviewStatus` | string | W | Status telaah terpisah |
| `fulfillmentStatus` | string | W | Proyeksi pemenuhan |
| `fulfillmentMode` | string | W | Mode |
| `integrationStatus` | string | W | Status delivery, bukan ACK klinis |
| `lines` | array[] | W | Struktur kandidat; lihat OpenAPI |

### SignPending

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `prescriptionId` | string | W | Resep |
| `revisionNo` | integer | W | Revisi |
| `signatureStatus` | string | W | TTE belum terverifikasi |
| `jobId` | string | W | Job signature |

### ReviewView

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `id` | string | W | Telaah |
| `prescriptionId` | string | W | Resep |
| `prescriptionRevisionNo` | integer | W | Revisi tepat |
| `status` | string | W | Keputusan |
| `reviewedAt` | string | W | Waktu aktual |
| `version` | integer | W | Versi |

### AlertView

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `id` | string | W | Temuan |
| `prescriptionId` | string | W | Resep |
| `prescriptionRevisionNo` | integer | W | Revisi |
| `ruleVersionId` | string | W | Aturan resmi |
| `severity` | string | W | Risiko |
| `status` | string | W | Status |
| `evidenceRefs` | array[] | W | Struktur kandidat; lihat OpenAPI |
| `version` | integer | W | Versi |

### CheckView

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `id` | string | W | Bukti pemeriksaan |
| `reviewId` | string | W | Telaah |
| `lineId` | string | W | Item |
| `checkSequence` | integer | W | Urutan |
| `outcome` | string | W | Hasil |
| `checkedAt` | string | W | Waktu dari server |

### WorklistItem

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `prescriptionId` | string | W | Resep |
| `prescriptionRevisionNo` | integer | W | Revisi |
| `reviewStatus` | string | W | Telaah |
| `readiness` | string | W | Kesiapan internal kandidat |

### Error

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `code` | string | W | Kode mesin |
| `message` | string | W | Pesan aman |
| `field_errors` | array[] | W | Struktur kandidat; lihat OpenAPI |
| `trace_id` | string | W | Trace aman |

## Gate dan scope berikutnya

Schema lint, request/response parity, kebijakan farmasi dan izin, DTO baseline YAML P16–P18, exact version 409 vs 412/428, review protocol, signature dan salinan signed perlu freeze. P19/P20 preparation/dispense, P27 return, P31 shared incident belum dicakup. Stock ledger, billing, remote delivery dan evidence UAT masih GAP. Tidak ada coding atau uji produksi.
