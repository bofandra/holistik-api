# Resep & Farmasi — v0.16.0-draft

Doc24 bagian 2–5, Doc22 model, Doc23 ETL. D08–D14, TR-08-01–04. P16/P17/P18/P19/P20 dipertahankan. Semua contoh sintetis; tidak ada petunjuk terapi, mock atau backend. Schema DTO dan kode error masih kandidat.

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
| GET | `/pharmacy/prescriptions/{id}/lot-options` | holistikListFEFOOptions | dispense.prepare |
| POST | `/pharmacy/prescriptions/{id}/preparations` | prepareRx | dispense.prepare |
| POST | `/pharmacy/preparations/{id}/verify` | holistikVerifyPreparation | dispense.prepare.verify |
| GET | `/pharmacy/preparations/{id}/label` | holistikGetDispenseLabel | dispense.prepare |
| POST | `/pharmacy/preparations/{id}/cancel` | holistikCancelPreparation | dispense.prepare |
| POST | `/pharmacy/preparations/{id}/compound-batches` | holistikCreateCompoundBatch | pharmacy.compound |
| POST | `/pharmacy/compound-batches/{id}/record-production` | holistikRecordCompoundProduction | pharmacy.compound |
| POST | `/pharmacy/compound-batches/{id}/release` | holistikReleaseCompoundBatch | pharmacy.compound.verify |
| POST | `/pharmacy/dispenses` | dispensePrescription | pharmacy.dispense |
| GET | `/pharmacy/dispenses/{id}` | holistikGetDispense | pharmacy.dispense.read |
| GET | `/pharmacy/prescriptions/{id}/fulfillment` | holistikGetPrescriptionFulfillment | pharmacy.dispense.read |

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

Schema lint, request/response parity, kebijakan farmasi dan izin, DTO baseline YAML P16–P18, exact version 409 vs 412/428, review protocol, signature dan salinan signed perlu freeze. P19/P20 preparation/dispense sudah dicakup pada bagian berikut; P27 return, P31 shared incident belum dicakup. Stock ledger, billing, remote delivery dan evidence UAT masih GAP. Tidak ada coding atau uji produksi.

## D12–D14 — Penyiapan, racikan dan penyerahan aktual

Reservasi ≠ konsumsi ≠ handover. NC: stok direservasi ketika prepare, ledger issue saat handover. Racikan: konsumsi bahan aktual ketika production, output/yield dan BUD terpisah; handover tidak mengurangi bahan untuk kedua kalinya. Ready memerlukan verifikasi yang masih berlaku. FEFO hanya lot eligible, bukan substitusi klinis. Stok dan hak penebusan diperiksa ulang di transaksi. Tidak ada instruksi terapi pada contoh sintetis.

- **TR-08-03:** D12/D13 M11/M16; FR-021/022/074; P19; Medication ingredient untuk racikan, tidak ada MedicationDispense sebelum serah; BPJS internal kecuali kontrak; PKP15#04/#09/#10 (indeks internal); EA pharmacy/inventory; preparation/allocation/compound_batch/ingredient; PreparationReady; UAT-RX03; evidence GAP.
- **TR-08-04:** D14 M11/M16/M13; FR-021/022/025/067; P20; Medication + MedicationDispense per actual item, authorizingPrescription ke MedicationRequest versi sah; BPJS obat aktual sesuai kontrak FKTP; PKP15#04, PMKP2#01, PKP12#02 (indeks internal); EA ledger/billing; dispense/dispense_line/lot_allocation; DispensePosted; UAT-RX04; evidence GAP.

### State transition dan ownership

| Aggregate | Transisi kandidat | Otoritas / side effect |
|---|---|---|
| Preparation | preparing → verified/ready; cancel sebelum handover | Reservasi atomik, release unused; tidak issue NC |
| Compound batch | planned → produced → ready/rejected | Material ledger saat production, verifier sesuai SOP |
| Dispense | actual handover → posted | Ledger/reservation + audit/outbox dalam transaksi lokal |
| Fulfillment | unfulfilled → partial → completed | Proyeksi berdasarkan gross valid handover; retur terpisah |
| Charge dan delivery | queued → consumer result | Tidak menyamakan posted dengan ACK/pembayaran |


### holistikListFEFOOptions

`GET /pharmacy/prescriptions/{id}/lot-options` → 200. Izin: `dispense.prepare`. Daftar lot eligible, urut expiry/receivedAt/id, tidak mereservasi. Exclude expired, recall, quarantine, wrong scope, cold-chain blocked; bukan rekomendasi substitusi obat.

**Acceptance (belum diuji):** Lot eligible terawal tampil; blocked lot dan tenant lain tidak terlihat; race setelah GET tetap direcheck saat POST. Scope tenant dan privilege selalu diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 422 VALIDATION_ERROR, 422 LOT_NOT_ELIGIBLE, 429 RATE_LIMITED, 503 UNAVAILABLE.

Response:
```json
{
  "data": [
    {
      "stockLotId": "80000000-0000-4000-8000-000000000011",
      "drugProductId": "80000000-0000-4000-8000-000000000012",
      "locationId": "80000000-0000-4000-8000-000000000013",
      "expiryDate": "2027-06-30",
      "availableQuantityBase": "20",
      "baseUnitConceptId": "80000000-0000-4000-8000-000000000014",
      "conversionVersion": 1,
      "fefoRank": 1
    }
  ],
  "meta": {
    "traceId": "demo-rx",
    "nextCursor": null
  }
}
```

### prepareRx

`POST /pharmacy/prescriptions/{id}/preparations` → 201. Izin: `dispense.prepare`. Recheck exact signed Rx/review/allergy/safety, internal line dan sisa; atomic reservation under deterministic locks. Jika allocations absent, server memilih FEFO; bila supplied, validasi SKU, conversion, eligibility dan override reason. Jumlah parsial hanya atas permintaan eksplisit; tidak silent shrink. NC belum stock issue; compound link batch; tidak ada handover.

**Acceptance (belum diuji):** Dua request bersamaan untuk lot terakhir tidak membuat saldo negatif; stale review gagal; retry sama tidak gandakan reservation; jumlah request tidak diubah diam-diam. Scope tenant dan privilege selalu diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 409 IDEMPOTENCY_CONFLICT, 409 STALE_VERSION, 409 REVIEW_OUTDATED, 409 INSUFFICIENT_STOCK, 409 OVERDISPENSE, 412 STALE_VERSION, 422 VALIDATION_ERROR, 422 INVALID_UNIT_CONVERSION, 422 LOT_NOT_ELIGIBLE, 422 PHARMACY_NOT_AUTHORIZED, 422 BLOCKING_ALERT, 428 VERSION_REQUIRED, 429 RATE_LIMITED, 503 UNAVAILABLE.

Request:
```json
{
  "prescriptionRevisionNo": 1,
  "reviewId": "80000000-0000-4000-8000-000000000021",
  "lineId": "80000000-0000-4000-8000-000000000002",
  "lineRevisionNo": 1,
  "preparedQuantity": "4",
  "outputUnitConceptId": "80000000-0000-4000-8000-000000000004",
  "locationId": "80000000-0000-4000-8000-000000000013",
  "allocations": [
    {
      "stockLotId": "80000000-0000-4000-8000-000000000011",
      "reserveQuantityBase": "4",
      "conversionVersion": 1
    }
  ]
}
```
Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000003",
    "prescriptionId": "80000000-0000-4000-8000-000000000001",
    "prescriptionRevisionNo": 1,
    "reviewId": "80000000-0000-4000-8000-000000000021",
    "lineId": "80000000-0000-4000-8000-000000000002",
    "lineRevisionNo": 1,
    "preparedQuantity": "4",
    "outputUnitConceptId": "80000000-0000-4000-8000-000000000004",
    "status": "preparing",
    "version": 1,
    "allocations": [
      {
        "stockLotId": "80000000-0000-4000-8000-000000000011",
        "drugProductId": "80000000-0000-4000-8000-000000000012",
        "reserveQuantityBase": "4",
        "conversionVersion": 1,
        "reservationId": "80000000-0000-4000-8000-000000000022",
        "allocationStatus": "reserved"
      }
    ]
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

### holistikVerifyPreparation

`POST /pharmacy/preparations/{id}/verify` → 200. Izin: `dispense.prepare.verify`. Verifikasi etiket, exact version, lot, review, reservation dan safety checks terkini; If-Match dan expectedVersion harus konsisten. Compound harus released dan BUD valid. Pemeriksa berbeda bila diwajibkan SOP; ready bukan handed over.

**Acceptance (belum diuji):** Perubahan lot/resep setelah check invalidasi kesiapan; checker independen bila required; belum ada dispense. Scope tenant dan privilege selalu diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 409 IDEMPOTENCY_CONFLICT, 409 STALE_VERSION, 409 REVIEW_OUTDATED, 412 STALE_VERSION, 422 VALIDATION_ERROR, 422 SECOND_CHECK_REQUIRED, 422 LOT_NOT_ELIGIBLE, 422 BUD_EXPIRED, 422 COMPOUND_NOT_RELEASED, 428 VERSION_REQUIRED, 429 RATE_LIMITED, 503 UNAVAILABLE.

Request:
```json
{
  "labelVerification": true,
  "expectedVersion": 1,
  "safetyCheckRefs": []
}
```
Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000003",
    "prescriptionId": "80000000-0000-4000-8000-000000000001",
    "prescriptionRevisionNo": 1,
    "reviewId": "80000000-0000-4000-8000-000000000021",
    "lineId": "80000000-0000-4000-8000-000000000002",
    "lineRevisionNo": 1,
    "preparedQuantity": "4",
    "outputUnitConceptId": "80000000-0000-4000-8000-000000000004",
    "status": "ready",
    "version": 2,
    "allocations": [
      {
        "stockLotId": "80000000-0000-4000-8000-000000000011",
        "drugProductId": "80000000-0000-4000-8000-000000000012",
        "reserveQuantityBase": "4",
        "conversionVersion": 1,
        "reservationId": "80000000-0000-4000-8000-000000000022",
        "allocationStatus": "reserved"
      }
    ]
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

### holistikGetDispenseLabel

`GET /pharmacy/preparations/{id}/label` → 200. Izin: `dispense.prepare`. Snapshot etiket privat dan access audit; tidak mencetak PHI pada example. MIME PDF kandidat, preview bukan bukti handover. Tidak mengubah status.

**Acceptance (belum diuji):** Akses scoped saja; versi label sesuai preparation, tidak ada dispense. Scope tenant dan privilege selalu diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 422 VALIDATION_ERROR, 429 RATE_LIMITED, 503 UNAVAILABLE.

Response: PDF privat kandidat; tidak ada file aktual dalam collection.

### holistikCancelPreparation

`POST /pharmacy/preparations/{id}/cancel` → 200. Izin: `dispense.prepare`. Batalkan yang belum diserahkan, release hanya reservation belum consumed. Bahan racikan yang sudah dikonsumsi tidak di-undo otomatis; disposition/waste/quarantine ditangani inventory dan audit. Tolak bila pembatalan akan menghapus handover.

**Acceptance (belum diuji):** Cancel retry tidak double-release; consumed compound material tetap tercatat; history handover tetap. Scope tenant dan privilege selalu diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 409 IDEMPOTENCY_CONFLICT, 409 STALE_VERSION, 409 PREPARATION_ALREADY_DISPENSED, 412 STALE_VERSION, 422 VALIDATION_ERROR, 428 VERSION_REQUIRED, 429 RATE_LIMITED, 503 UNAVAILABLE.

Request:
```json
{
  "reason": "Demo pembatalan sebelum penyerahan"
}
```
Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000003",
    "prescriptionId": "80000000-0000-4000-8000-000000000001",
    "prescriptionRevisionNo": 1,
    "reviewId": "80000000-0000-4000-8000-000000000021",
    "lineId": "80000000-0000-4000-8000-000000000002",
    "lineRevisionNo": 1,
    "preparedQuantity": "4",
    "outputUnitConceptId": "80000000-0000-4000-8000-000000000004",
    "status": "cancelled",
    "version": 2,
    "allocations": [
      {
        "stockLotId": "80000000-0000-4000-8000-000000000011",
        "drugProductId": "80000000-0000-4000-8000-000000000012",
        "reserveQuantityBase": "4",
        "conversionVersion": 1,
        "reservationId": "80000000-0000-4000-8000-000000000022",
        "allocationStatus": "released"
      }
    ]
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

### holistikCreateCompoundBatch

`POST /pharmacy/preparations/{id}/compound-batches` → 201. Izin: `pharmacy.compound`. Kewenangan peracikan, SOP, exact formula revision, bahan sesuai signed Rx, eligible lot dan conversion pinned. Rencana yield bukan hasil aktual, reserve tanpa konsumsi; hanya satu batch aktif per preparation sebagai kandidat.

**Acceptance (belum diuji):** Tidak berwenang atau formula tidak cocok ditolak; retry tidak membuat batch/reservasi ganda. Scope tenant dan privilege selalu diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 409 IDEMPOTENCY_CONFLICT, 409 STALE_VERSION, 409 INSUFFICIENT_STOCK, 412 STALE_VERSION, 422 VALIDATION_ERROR, 422 PHARMACY_NOT_AUTHORIZED, 422 LOT_NOT_ELIGIBLE, 422 INVALID_UNIT_CONVERSION, 428 VERSION_REQUIRED, 429 RATE_LIMITED, 503 UNAVAILABLE.

Request:
```json
{
  "formulaRevisionRef": "80000000-0000-4000-8000-000000000035",
  "plannedYield": "4",
  "outputUnitConceptId": "80000000-0000-4000-8000-000000000004",
  "ingredients": [
    {
      "prescriptionIngredientId": "80000000-0000-4000-8000-000000000032",
      "actualDrugProductId": "80000000-0000-4000-8000-000000000033",
      "stockLotId": "80000000-0000-4000-8000-000000000034",
      "plannedQuantityBase": "10",
      "conversionVersion": 1
    }
  ]
}
```
Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000031",
    "preparationId": "80000000-0000-4000-8000-000000000003",
    "formulaRevisionRef": "80000000-0000-4000-8000-000000000035",
    "plannedYield": "4",
    "outputUnitConceptId": "80000000-0000-4000-8000-000000000004",
    "status": "planned",
    "version": 1,
    "materialInventoryStatus": "not_posted",
    "ingredients": [
      {
        "id": "80000000-0000-4000-8000-000000000036",
        "actualDrugProductId": "80000000-0000-4000-8000-000000000033",
        "stockLotId": "80000000-0000-4000-8000-000000000034",
        "plannedQuantityBase": "10"
      }
    ]
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

### holistikRecordCompoundProduction

`POST /pharmacy/compound-batches/{id}/record-production` → 200. Izin: `pharmacy.compound`. Catat actual material use, waste, yield dan BUD dengan basis SOP; validasi sum used+waste terhadap reservation/ledger, no fictitious output. Posting konsumsi bahan tepat sekali; no duplicate issue saat dispense output. Actual ratio kandidat dari data tervalidasi, bukan kalkulator dosis. Reject inconsistent quantities atau BUD.

**Acceptance (belum diuji):** Retry tidak konsumsi bahan dua kali; selisih yield/waste dicatat; rollback seluruh transaksi jika ledger gagal. Scope tenant dan privilege selalu diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 409 IDEMPOTENCY_CONFLICT, 409 STALE_VERSION, 409 INSUFFICIENT_STOCK, 412 STALE_VERSION, 422 VALIDATION_ERROR, 422 LOT_NOT_ELIGIBLE, 422 INVALID_UNIT_CONVERSION, 422 BUD_EXPIRED, 422 COMPOUND_QUANTITY_MISMATCH, 428 VERSION_REQUIRED, 429 RATE_LIMITED, 503 UNAVAILABLE.

Request:
```json
{
  "compoundedAt": "2026-11-28T04:00:00Z",
  "actualYield": "4",
  "preparationMethod": "SOP-DEMO",
  "beyondUseAt": "2026-11-28T08:00:00Z",
  "budBasisRef": "80000000-0000-4000-8000-000000000037",
  "ingredients": [
    {
      "id": "80000000-0000-4000-8000-000000000036",
      "usedQuantityBase": "9",
      "wasteQuantityBase": "1"
    }
  ]
}
```
Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000031",
    "preparationId": "80000000-0000-4000-8000-000000000003",
    "formulaRevisionRef": "80000000-0000-4000-8000-000000000035",
    "plannedYield": "4",
    "outputUnitConceptId": "80000000-0000-4000-8000-000000000004",
    "status": "produced",
    "version": 2,
    "materialInventoryStatus": "posted",
    "ingredients": [
      {
        "id": "80000000-0000-4000-8000-000000000036",
        "actualDrugProductId": "80000000-0000-4000-8000-000000000033",
        "stockLotId": "80000000-0000-4000-8000-000000000034",
        "plannedQuantityBase": "10",
        "usedQuantityBase": "9",
        "wasteQuantityBase": "1"
      }
    ],
    "actualYield": "4",
    "beyondUseAt": "2026-11-28T08:00:00Z"
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

### holistikReleaseCompoundBatch

`POST /pharmacy/compound-batches/{id}/release` → 200. Izin: `pharmacy.compound.verify`. Release only actual produced batch, valid BUD, evidence dan independent verifier sesuai policy. Rejected membutuhkan reason; waste/quarantine stage09, tidak ada dispensing. Release bukan handover.

**Acceptance (belum diuji):** Rejected atau expired tidak dapat dipakai; release ganda tidak memposting konsumsi ulang. Scope tenant dan privilege selalu diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 409 IDEMPOTENCY_CONFLICT, 409 STALE_VERSION, 412 STALE_VERSION, 422 VALIDATION_ERROR, 422 BUD_EXPIRED, 422 SECOND_CHECK_REQUIRED, 422 COMPOUND_NOT_RELEASED, 428 VERSION_REQUIRED, 429 RATE_LIMITED, 503 UNAVAILABLE.

Request:
```json
{
  "decision": "ready",
  "evidenceRef": "80000000-0000-4000-8000-000000000038"
}
```
Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000031",
    "preparationId": "80000000-0000-4000-8000-000000000003",
    "formulaRevisionRef": "80000000-0000-4000-8000-000000000035",
    "plannedYield": "4",
    "outputUnitConceptId": "80000000-0000-4000-8000-000000000004",
    "status": "ready",
    "version": 3,
    "materialInventoryStatus": "posted",
    "ingredients": [
      {
        "id": "80000000-0000-4000-8000-000000000036",
        "actualDrugProductId": "80000000-0000-4000-8000-000000000033",
        "stockLotId": "80000000-0000-4000-8000-000000000034",
        "plannedQuantityBase": "10",
        "usedQuantityBase": "9",
        "wasteQuantityBase": "1"
      }
    ],
    "actualYield": "4",
    "beyondUseAt": "2026-11-28T08:00:00Z"
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

### dispensePrescription

`POST /pharmacy/dispenses` → 201. Izin: `pharmacy.dispense`. Fakta handover aktual: verify recipient, exact signed Rx/review/line, fresh check, preparation ready, quantity entitlement, unit/conversion, lot eligibility dan reservation/BUD. Resolve actual SKU/compound/lot server-side; deterministic Rx line/lot locks. Dispense + ledger/reservation consumption + audit + outbox atomik; compound ingredients sudah consumed saat production, jangan issue dua kali. Charge consumer dedup by org/source event/source line key/type. Timeout ulang key/payload sama, physical handover recovery lewat incident, tidak menyerahkan ulang otomatis. External-only dilarang local dispense.

**Acceptance (belum diuji):** Synthetic 4 dari 10 tersisa 6; next handover event berbeda; concurrent final quantity satu berhasil; timeout retry no duplicate; inventory failure rollback; queued bukan ACK; return tidak reopen entitlement. Scope tenant dan privilege selalu diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 409 IDEMPOTENCY_CONFLICT, 409 STALE_VERSION, 409 REVIEW_OUTDATED, 409 INSUFFICIENT_STOCK, 409 OVERDISPENSE, 422 VALIDATION_ERROR, 422 PHARMACY_NOT_AUTHORIZED, 422 SECOND_CHECK_REQUIRED, 422 INVALID_UNIT_CONVERSION, 422 LOT_NOT_ELIGIBLE, 422 BUD_EXPIRED, 422 COMPOUND_NOT_RELEASED, 422 BLOCKING_ALERT, 429 RATE_LIMITED, 503 UNAVAILABLE.

Request:
```json
{
  "prescriptionId": "80000000-0000-4000-8000-000000000001",
  "prescriptionRevisionNo": 1,
  "recipientType": "patient",
  "identityCheckMethod": "two_identifiers_confirmed",
  "handedOverAt": "2026-11-28T04:00:00Z",
  "lines": [
    {
      "prescriptionLineId": "80000000-0000-4000-8000-000000000002",
      "lineRevisionNo": 1,
      "preparationId": "80000000-0000-4000-8000-000000000003",
      "quantity": "4",
      "quantityUnitConceptId": "80000000-0000-4000-8000-000000000004",
      "sourceLineKey": "demo-line-1"
    }
  ]
}
```
Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000005",
    "prescriptionId": "80000000-0000-4000-8000-000000000001",
    "prescriptionRevisionNo": 1,
    "dispenseStatus": "posted",
    "fulfillmentStatus": "partial",
    "handedOverAt": "2026-11-28T04:00:00Z",
    "lines": [
      {
        "id": "80000000-0000-4000-8000-000000000042",
        "prescriptionLineId": "80000000-0000-4000-8000-000000000002",
        "lineRevisionNo": 1,
        "preparationId": "80000000-0000-4000-8000-000000000003",
        "sourceLineKey": "demo-line-1",
        "handedOverQuantity": "4",
        "remainingQuantity": "6",
        "quantityUnitConceptId": "80000000-0000-4000-8000-000000000004",
        "lotAllocations": [
          {
            "stockLotId": "80000000-0000-4000-8000-000000000011",
            "actualDrugProductId": "80000000-0000-4000-8000-000000000012",
            "quantityBase": "4",
            "conversionVersion": 1
          }
        ],
        "ledgerEventRefs": [
          "80000000-0000-4000-8000-000000000043"
        ],
        "actualDrugProductId": "80000000-0000-4000-8000-000000000012"
      }
    ],
    "inventoryStatus": "posted",
    "billingStatus": "queued",
    "integration": {
      "satusehat": "queued"
    }
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

### holistikGetDispense

`GET /pharmacy/dispenses/{id}` → 200. Izin: `pharmacy.dispense.read`. Baca fakta actual, provenance lot/compound, ledger, charge dan remote delivery terpisah. No-store dan audit; tidak infer ACK dari posted.

**Acceptance (belum diuji):** Baca scoped actual; ledger dan integration status terpisah; tidak mengubah state. Scope tenant dan privilege selalu diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 422 VALIDATION_ERROR, 429 RATE_LIMITED, 503 UNAVAILABLE.

Response:
```json
{
  "data": {
    "id": "80000000-0000-4000-8000-000000000005",
    "prescriptionId": "80000000-0000-4000-8000-000000000001",
    "prescriptionRevisionNo": 1,
    "dispenseStatus": "posted",
    "fulfillmentStatus": "partial",
    "handedOverAt": "2026-11-28T04:00:00Z",
    "lines": [
      {
        "id": "80000000-0000-4000-8000-000000000042",
        "prescriptionLineId": "80000000-0000-4000-8000-000000000002",
        "lineRevisionNo": 1,
        "preparationId": "80000000-0000-4000-8000-000000000003",
        "sourceLineKey": "demo-line-1",
        "handedOverQuantity": "4",
        "remainingQuantity": "6",
        "quantityUnitConceptId": "80000000-0000-4000-8000-000000000004",
        "lotAllocations": [
          {
            "stockLotId": "80000000-0000-4000-8000-000000000011",
            "actualDrugProductId": "80000000-0000-4000-8000-000000000012",
            "quantityBase": "4",
            "conversionVersion": 1
          }
        ],
        "ledgerEventRefs": [
          "80000000-0000-4000-8000-000000000043"
        ],
        "actualDrugProductId": "80000000-0000-4000-8000-000000000012"
      }
    ],
    "inventoryStatus": "posted",
    "billingStatus": "queued",
    "integration": {
      "satusehat": "queued"
    }
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

### holistikGetPrescriptionFulfillment

`GET /pharmacy/prescriptions/{id}/fulfillment` → 200. Izin: `pharmacy.dispense.read`. Sisa = prescribed + explicit approved replacement - gross valid handover - cancelled remainder; returned terpisah dan tidak otomatis membuka hak. Unit output konsisten; external tidak dianggap kegagalan internal.

**Acceptance (belum diuji):** 4/10 memberi 6; retur fisik tidak menambah sisa; pembatalan tidak menghapus handover; jangan jumlah lintas unit. Scope tenant dan privilege selalu diverifikasi. Error kandidat: 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 422 VALIDATION_ERROR, 429 RATE_LIMITED, 503 UNAVAILABLE.

Response:
```json
{
  "data": {
    "prescriptionId": "80000000-0000-4000-8000-000000000001",
    "prescriptionRevisionNo": 1,
    "lines": [
      {
        "prescriptionLineId": "80000000-0000-4000-8000-000000000002",
        "quantityUnitConceptId": "80000000-0000-4000-8000-000000000004",
        "prescribedQuantity": "10",
        "grossHandedOverQuantity": "4",
        "cancelledRemainingQuantity": "0",
        "authorizedReplacementQuantity": "0",
        "remainingQuantity": "6",
        "returnedQuantity": "0",
        "fulfillmentMode": "internal"
      }
    ]
  },
  "meta": {
    "traceId": "demo-rx"
  }
}
```

## Field dictionary D12–D14

W = wajib schema, K/O = kondisional/opsional menurut business rules. Response-only bukan input. Decimal string tetap exact; aturan lintas field/ledger tidak sepenuhnya diwakili schema.

### LotOptionView

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `stockLotId` | string | W | Lot yang layak |
| `drugProductId` | string | W | SKU aktual |
| `locationId` | string | W | Lokasi stok |
| `expiryDate` | string | W | Tanggal kedaluwarsa menurut SOP |
| `availableQuantityBase` | string | W | Saldo tersedia advisory |
| `baseUnitConceptId` | string | W | Unit dasar stok |
| `conversionVersion` | integer | W | Versi konversi |
| `fefoRank` | integer | W | Urutan kandidat FEFO |

### ReserveAllocation

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `stockLotId` | string | W | Lot yang diminta |
| `reserveQuantityBase` | string | W | Jumlah dalam unit dasar stok |
| `conversionVersion` | integer | W | Versi konversi |
| `selectionReason` | string | K/O | Alasan bila bukan FEFO default |

### PrepareRequest

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `prescriptionRevisionNo` | integer | W | Revisi resep yang telah signed |
| `reviewId` | string | W | Telaah approved terkini |
| `lineId` | string | W | Item resep |
| `lineRevisionNo` | integer | W | Revisi item |
| `preparedQuantity` | string | W | Jumlah output yang disiapkan |
| `outputUnitConceptId` | string | W | Unit output |
| `locationId` | string | W | Lokasi stok |
| `allocations` | array[] | K/O | Daftar ReserveAllocation |

### PreparationAllocationView

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `stockLotId` | string | W | Lot aktual |
| `drugProductId` | string | W | SKU aktual |
| `reserveQuantityBase` | string | W | Reservasi unit dasar |
| `conversionVersion` | integer | W | Konversi pinned |
| `reservationId` | string | W | Referensi reservasi |
| `allocationStatus` | string | W | Status |

### PreparationView

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `id` | string | W | Penyiapan |
| `prescriptionId` | string | W | Resep |
| `prescriptionRevisionNo` | integer | W | Revisi resep |
| `reviewId` | string | W | Telaah |
| `lineId` | string | W | Item |
| `lineRevisionNo` | integer | W | Revisi item |
| `preparedQuantity` | string | W | Jumlah output |
| `outputUnitConceptId` | string | W | Unit output |
| `status` | string | W | Status penyiapan |
| `version` | integer | W | Versi aggregate |
| `allocations` | array[] | W | Daftar PreparationAllocationView |
| `reservationExpiry` | string | K/O | Kedaluwarsa reservasi kandidat |
| `compoundBatchId` | string | K/O | Batch racikan bila applicable |

### VerifyPreparationRequest

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `labelVerification` | boolean | W | Konfirmasi verifikasi etiket aktual |
| `expectedVersion` | integer | W | Versi penyiapan |
| `safetyCheckRefs` | array[] | W | Struktur kandidat; lihat OpenAPI |

### CancelPreparationRequest

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `reason` | string | W | Alasan pembatalan |

### CompoundIngredientPlan

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `prescriptionIngredientId` | string | W | Bahan dari resep |
| `actualDrugProductId` | string | W | SKU aktual |
| `stockLotId` | string | W | Lot bahan |
| `plannedQuantityBase` | string | W | Jumlah bahan dalam unit dasar |
| `conversionVersion` | integer | W | Versi konversi |

### CompoundCreateRequest

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `formulaRevisionRef` | string | W | Formula/revisi approved |
| `plannedYield` | string | W | Hasil output rencana |
| `outputUnitConceptId` | string | W | Unit output |
| `ingredients` | array[] | W | Daftar CompoundIngredientPlan |

### CompoundActualIngredient

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `id` | string | W | ID item bahan batch |
| `usedQuantityBase` | string | W | Jumlah bahan yang benar-benar dipakai |
| `wasteQuantityBase` | string | W | Jumlah bahan terbuang |
| `actualRatio` | string | K/O | Rasio aktual kandidat; bukan instruksi klinis |

### CompoundProductionRequest

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `compoundedAt` | string | W | Waktu aktual pembuatan |
| `actualYield` | string | W | Output aktual |
| `preparationMethod` | string | W | Referensi metode/SOP, bukan panduan terapi |
| `beyondUseAt` | string | W | BUD dari SOP yang sah |
| `budBasisRef` | string | W | Basis penetapan BUD |
| `ingredients` | array[] | W | Daftar CompoundActualIngredient |

### CompoundReleaseRequest

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `decision` | string | W | Keputusan pemeriksa |
| `reason` | string | K/O | Wajib bila rejected |
| `evidenceRef` | string | W | Bukti pemeriksaan |

### CompoundBatchView

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `id` | string | W | Batch |
| `preparationId` | string | W | Penyiapan |
| `formulaRevisionRef` | string | W | Formula/revisi |
| `plannedYield` | string | W | Hasil rencana |
| `outputUnitConceptId` | string | W | Unit output |
| `status` | string | W | Status kandidat |
| `version` | integer | W | Versi aggregate |
| `actualYield` | string | K/O | Hasil aktual |
| `beyondUseAt` | string | K/O | BUD |
| `materialInventoryStatus` | string | W | Status ledger bahan |
| `ingredients` | array[] | W | Struktur kandidat; lihat OpenAPI |

### DispenseLineRequest

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `prescriptionLineId` | string | W | Item resep |
| `lineRevisionNo` | integer | W | Revisi item |
| `preparationId` | string | W | Penyiapan verified |
| `quantity` | string | W | Jumlah output yang benar-benar diserahkan |
| `quantityUnitConceptId` | string | W | Unit output |
| `sourceLineKey` | string | W | Key stabil item handover |

### DispenseRequest

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `prescriptionId` | string | W | Resep |
| `prescriptionRevisionNo` | integer | W | Revisi signed |
| `recipientType` | string | W | Penerima kandidat |
| `recipientRef` | string | K/O | Referensi penerima bila perwakilan |
| `identityCheckMethod` | string | W | Metode verifikasi sesuai SOP |
| `handedOverAt` | string | W | Waktu penyerahan fisik |
| `lines` | array[] | W | Daftar DispenseLineRequest |

### DispenseLotView

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `stockLotId` | string | W | Lot aktual |
| `actualDrugProductId` | string | W | SKU aktual |
| `quantityBase` | string | W | Jumlah unit dasar yang di-issue atau attributed |
| `conversionVersion` | integer | W | Versi konversi |

### DispenseLineView

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `id` | string | W | Item penyerahan |
| `prescriptionLineId` | string | W | Item resep |
| `lineRevisionNo` | integer | W | Revisi item |
| `preparationId` | string | W | Penyiapan |
| `sourceLineKey` | string | W | Key sumber stabil |
| `handedOverQuantity` | string | W | Jumlah aktual |
| `remainingQuantity` | string | W | Sisa setelah handover |
| `quantityUnitConceptId` | string | W | Unit output |
| `actualDrugProductId` | string | K/O | SKU aktual NC |
| `compoundBatchId` | string | K/O | Batch racikan kondisional |
| `lotAllocations` | array[] | W | Daftar DispenseLotView |
| `ledgerEventRefs` | array[] | W | Struktur kandidat; lihat OpenAPI |

### DispenseView

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `id` | string | W | Penyerahan |
| `prescriptionId` | string | W | Resep |
| `prescriptionRevisionNo` | integer | W | Revisi exact |
| `dispenseStatus` | string | W | Status fakta |
| `fulfillmentStatus` | string | W | Proyeksi pemenuhan |
| `handedOverAt` | string | W | Waktu handover |
| `lines` | array[] | W | Daftar DispenseLineView |
| `inventoryStatus` | string | W | Ledger committed |
| `billingStatus` | string | W | Charge delivery terpisah |
| `integration` | object | W | Struktur kandidat; lihat OpenAPI |

### FulfillmentLineView

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `prescriptionLineId` | string | W | Item logis |
| `quantityUnitConceptId` | string | W | Unit output konsisten |
| `prescribedQuantity` | string | W | Jumlah diotorisasi |
| `grossHandedOverQuantity` | string | W | Gross handover sah |
| `cancelledRemainingQuantity` | string | W | Sisa dibatalkan |
| `authorizedReplacementQuantity` | string | W | Hak pengganti eksplisit |
| `remainingQuantity` | string | W | Sisa hak |
| `returnedQuantity` | string | W | Retur terpisah |
| `fulfillmentMode` | string | W | Mode item |

### FulfillmentView

| Field | Tipe | W/K/O | Makna |
|---|---|---|---|
| `prescriptionId` | string | W | Resep |
| `prescriptionRevisionNo` | integer | W | Revisi aktif |
| `lines` | array[] | W | Daftar FulfillmentLineView |

## Cross-domain event & integration guard

- P19 Reservation dan PreparationReady bukan MedicationDispense. P20 DispensePosted merupakan fakta aktual dengan exact revision, lot/compound provenance dan sourceLineKey; transactional outbox ditulis atomik, tidak panggil remote dalam transaksi.
- MedicationRequest merujuk versi resep yang sah; MedicationDispense menggunakan produk aktual (NC: konsep KFA 93 sesuai mapping approved) dan authorizingPrescription. Racikan mengikuti profil yang berlaku; tidak mengarang kode. Queue/ACK berbeda; mapping gap blok delivery, bukan menghapus fakta lokal. Mapping final tetap menunggu verifikasi profil/adapter.
- Billing consumer dedup (org, sourceEventId, sourceLineKey, chargeType). Charge/refund bukan otoritas klinis. Inventory ledger/physical staging dan correction freeze tahap 09, billing tahap 10, delivery authority tahap enterprise.
- Rekonsiliasi UAT: 10 prescribed − 4 gross handover = 6 remaining; retry P20 identik tidak menambah gross. Retur fisik nanti tidak otomatis reopen entitlement. Tidak ada uji backend.
