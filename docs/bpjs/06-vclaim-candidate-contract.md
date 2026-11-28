# 06 — VClaim — Candidate API Contract FKRTL v0.1

## Scope and sources

Status: DRAFT / DISCOVERED. Relative paths are historical public candidates, not confirmed production contracts. W = required by proposed HOLISTIK command when applicable, K = conditional, A = server-derived; provider cardinality, version, case, nullability, header and error code must be confirmed from authorized TrustMark. All examples synthetic and partial. No credentials, actual patient data, live calls, mock implementation or new public internal routes.
V1 historical secondary reference https://github.com/faritech-id/simgos-2.5.4-extracted/blob/main/BPJS_VClaim_API_Reference.md ; V2 https://github.com/bastomiadi/bpjs_webservice_catalog/blob/main/docs/vclaim.txt (search index only, full page unavailable); V3 https://id.scribd.com/document/597368703/Mekanisme-Pengembangan-Bridging-VClaim-2-0. Exact version, rules for first/follow-up/internal referral and exceptions pending.

## Operation register

VC-01 reference poli/dokter/diagnosis/facility: paths and code versions pending. VC-02 participant lookup: historical GET /Peserta/nokartu/{noKartu}/tglSEP/{tglSEP} and NIK variant (verify exact capitalization/path/date). VC-03 search referral from FKTP or FKRTL by referral number/card, separate variant; exact path pending validation. VC-04 POST /SEP/2.0/insert; VC-05a GET /SEP/{noSEP}; VC-05b PUT /SEP/2.0/update; VC-05c DELETE /SEP/2.0/delete with body (all V1). VC-06 surat kontrol/PRB and outbound referral: routes pending. VC-07 reconciliation by verified lookup/monitoring; no blanket repeat POST. No inpatient/upgrade/accident/COB default; applicable conditional blocks must be explicitly reviewed.

## Field-level candidate mapping — SEP creation

request.t_sep.noKartu ← CE-043 approved member reference (W); tglSep ← intended authorized service date (W); ppkPelayanan ← approved facility code (A); jnsPelayanan ← mapping from actual service type (A; outpatient Phase 1); noMR ← scoped MRN (A); rujukan.asalRujukan, tglRujukan, noRujukan, ppkRujukan ← verified referral evidence (K by visit purpose); diagAwal ← actual clinician/authorized source diagnosis, not administrative guess (K per contract); poli.tujuan ← active specialty map (A); poli.eksekutif ← authorized service flag (K); klsRawat block ← verified entitlement if applicable, no hardcoded old class assumptions; skdp.noSurat/kodeDPJP, dpjpLayan ← approved control/doctor reference (K); noTelp ← verified patient contact if needed (K); user ← audited actor mapping (A). Other blocks (accident, COB, cataract, visit purpose, procedure, assessment) remain conditional and exact schema pending; do not default values without rule.

## Synthetic partial payload and response

POST /SEP/2.0/insert illustrative shape only: {"request":{"t_sep":{"noKartu":"SYNTH_MEMBER","tglSep":"2026-11-29","ppkPelayanan":"SYNTH_PPK","noMR":"SYNTH_MRN","poli":{"tujuan":"SYNTH_POLI"},"rujukan":{"noRujukan":"SYNTH_REF"}}}}. Not provider-valid or full request. Candidate receipt {"response":{"sep":{"noSep":"SYNTH_SEP"}},"metadata":{"code":200,"message":"Sukses"}}; check business code and ID, not HTTP alone. Update/delete use exact existing noSep, explicit reason/permission in internal audit and provider-supported state.

## Authorization state and sequence

Proposed local states NOT_REQUIRED/PENDING/ISSUED/REJECTED/UNKNOWN/CANCELLED, not provider enums. Registrar → eligibility owner → VClaim participant/referral check → local coverage snapshot → authorization command owner (route pending) → atomic outbox + CE-247 → insert SEP → exact receipt → restricted reference. Readback after ambiguity; no second SEP unless rule/evidence authorizes. Clinician can document independently; SEP is administrative authorization, not proof of treatment or claim payment. Cancellation must consider existing downstream claim/state; no deleting signed RME. Control/PRB rules need official confirmation.

## Acceptance and traceability

VC-U01 FKTP cannot issue SEP, FKRTL contract inactive blocked. U02 wrong patient/referral/poli/date or expired mapping blocked. U03 first visit/control exceptions validated against approved rule. U04 same command replay no duplicate SEP; timeout UNKNOWN until reconciliation. U05 update exact revision, cancel with audit and dependencies. U06 invoice/claim/Encounter states independent. U07 business error under HTTP success rejected. U08 wrong org denied. Trace B09/B06/C18/E03, FR-027/032/064/067/079; CE-043/161/162/166/167/170/171 + authorization candidate, CE-247 and remote reference. Doc39 VIS-06/BIL-03 extension; Doc40 eligibility and registration reuse, no new path frozen. FHIR Coverage/Encounter and eligibility resources only per approved playbook; E-Klaim separate. PKP3/TKK candidate, actual evidence pending.