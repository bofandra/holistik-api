# PCare — Candidate API Contract FKTP v0.1

## Scope and sources

Status: DRAFT / DISCOVERED. Relative paths are historical public candidates, not confirmed production contracts. W = required by proposed HOLISTIK command when applicable, K = conditional, A = server-derived; provider cardinality, version, case, nullability, header and error code must be confirmed from authorized TrustMark. All examples synthetic and partial. No credentials, actual patient data, live calls, mock implementation or new public internal routes.
Source P1: Dinkes Batang historical PCare v3.0 dev reference https://dinkes.batangkab.go.id/pcare/index.php?p=dokumentasi (versioned historical route prefix /pcare-rest-v3.0; do not hardcode). P2: operational cross-check https://jaksimpus.jakarta.go.id/panduan-penggunaan/tautan-kunjungan-pcare. P3: https://github.com/bastomiadi/bpjs_webservice_catalog. Current authorized version pending.

## Operation register (relative to approved PCare service base)

PC-01a GET /poli/fktp/{start}/{limit}: reference codes; P1. PC-01b GET /provider/{start}/{limit}: facility list; P1. PC-01c GET /tindakan/{start}/{limit}: procedure catalogue; P1. PC-01d GET /obat/dpho/{keyword}/{start}/{limit}: drug catalogue; P1. Doctor/diagnosis/consciousness references: exact path pending.
PC-02 GET /peserta/{keyword}; alternate /peserta/{jnsKartu}/{keyword} (nik/noka): participant check; P1. PC-03a GET /pendaftaran/noUrut/{noUrut}/tglDaftar/{tglDaftar}; PC-03b GET /pendaftaran/{tanggal}/{start}/{limit}: registration lookup; P1, example date route differs, confirm syntax. PC-04a POST /pendaftaran; PC-04b DELETE /pendaftaran/peserta/{noKartu}/tglDaftar/{tglDaftar}/noUrut/{noUrut}; P1.
PC-05a POST /kunjungan; PC-05b PUT /kunjungan; PC-05c GET /kunjungan/peserta/{nokartu}; deletion path pending. PC-05d POST /tindakan; PUT /tindakan; DELETE /tindakan/{kdTindakanSK}/kunjungan/{noKunjungan}; GET /tindakan/kunjungan/{noKunjungan}; P1. PC-06 POST /obat/kunjungan; GET /obat/kunjungan/{noKunjungan}; DELETE drug path pending version validation. PC-07 referral through visit payload, target reference /spesialis/rujuk/subspesialis/{kdSubSpesialis}/sarana/{kdSarana}; referral document lookup path pending. PC-08 reconciliation uses actual registration/visit lookups. No default RI/MCU/Prolanis program scope.

## Field mapping — eligibility and registration

noKartu ← CE-043 scoped member reference (W for JKN, string, preserve leading zeros); kdProviderPeserta ← verified eligibility/contract (A, don't substitute own facility blindly); tglDaftar ← local registration service date, historical dd-MM-yyyy (A); kdPoli ← approved unit→PCare mapping (A); kunjSakit ← explicit visit type (W); keluhan ← actual complaint (K, do not fabricate); sistole/diastole, beratBadan/tinggiBadan, respRate/heartRate ← measured observations (K; distinguish not taken from zero). rujukBalik ← verified applicable PRB status (K); rawatInap ← actual service type (A; false in Phase 1 outpatient). Return response.field/message historical noUrut; retain exact external key org+connection+date+participant+queue as appropriate, not MRN.

## Field mapping — visit and referral

noKunjungan (A, existing remote ID for edit); noKartu, tglDaftar, kdPoli (A from registration snapshot); kdDokter (A from authorized practitioner mapping); kdSadar (K measured assessment); kdDiag1 (W for applicable completed visit), kdDiag2/3 (K from actual diagnoses; overflow policy pending); terapi (K actual signed care), kdStatusPulang and tglPulang (A from discharge decision), kdPoliRujukInternal (K), rujukLanjut.kdppk / subSpesialis / khusus (K, mutually exclusive if official contract), kdTacc and alasanTacc (K, clinician-supported only). Medication and procedure child items depend on exact visit ID; never invent cost or clinical values. Provider success historical response.field=noKunjungan, message=remote ID; metaData.code may be 201 on create, verify per version. Local clinical sign separate from send status.

## Synthetic request and response (partial)

POST /pendaftaran — illustrative input: {"noKartu":"SYNTHETIC_MEMBER","tglDaftar":"29-11-2026","kdPoli":"SYNTH_POLI","kunjSakit":true}. Not provider-valid fixture; fill required fields using official schema and actual facts. Historical receipt shape: {"response":{"field":"noUrut","message":"SYNTH_QUEUE"},"metaData":{"code":201,"message":"CREATED"}}. Normalize to internal receipt {"deliveryState":"ACKNOWLEDGED","externalReference":"restricted-ref","sourceRevision":1}; ACK only after validating envelope, business status, required ID and exact source revision.

## Sequence and failure handling

Registrar → coverage owner (holistikRequestEligibility) → PCare lookup → eligibility snapshot. Registrar → createRegistration → local transaction + outbox → CE-247 worker → PCare registration → external ref. Clinician → signed Encounter revision → outbox → visit delivery dependent on verified required registration → PCare receipt → child procedure/drug/referral delivery. Timeout after POST: AMBIGUOUS → scoped remote lookup, compare date/member/unit and actual evidence → link only when unambiguous, otherwise manual reconcile; never retry blind. Clinical closure remains separate.

## Acceptance and traceability

PC-U01 active vs inactive vs timeout, no auto self-pay. U02 same command replay no duplicate registration. U03 missing code map blocks delivery not clinical save. U04 no fabricated zero vitals. U05 sign revision exact ACK; amendment updates through approved contract. U06 referral target/condition validation; no ACK=clinical acceptance. U07 duplicate or existing remote visit reconciliation. U08 wrong tenant and wrong provider denied. Trace A01/B06/B09/C01–C12/C18/D medication forms; FR-001/003/006/027/032/064/067/074/079; Doc38 CE-043/166/167/239/247/241/242; Doc39 VIS-06/BIL-03; Doc40 createRegistration/holistikRequestEligibility/createReferral. FHIR Patient/Coverage/Encounter/Observation/Condition/Procedure/MedicationRequest/ServiceRequest as applicable; EP candidate PKP3/4/5/11/15 and TKK, official EP and evidence pending.
