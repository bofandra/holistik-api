# Phase 1 dual-clinic baseline amendment — design review

One codebase for outpatient primary and specialist clinics, JKN or non-JKN. No internal lab/radiology or full inpatient/ED/hospital workflows. Facility type is independent of JKN level and contract. Backend derives effective capabilities from approved license, facility, service, contract, environment, mapping and UAT. Default off. Preserve the 21 product modules and stable requirement IDs.

## Requirements delta

FR-001/002/003/004/005/006: scoped organization, shared patient/booking/registration/queue/Encounter, distinct identifier namespaces, versioned mapping. FR-027/040/041/062/064 and US-FIN-05/06/07: conditional P0 for applicable Phase1 contracts, otherwise disabled; FKTP PCare/Antrean, FKRTL VClaim/SEP/Antrean, E-Klaim only if applicable. FR-025/065: invoice, actual charges, reimbursement and remittance separate; no automatic self-pay on unknown eligibility. FR-032/042/067/068/069/074/079/080/082/083/084: exact signed revisions, scoped security, owner state machine, safe retry and actual release evidence. Reuse existing routes; no new operationId or schema frozen by this amendment.

## Sprint 1 guard

Keep current S01 pilot scope, including session cookie+CSRF, /api/v1, current approved DTOs, timezone-only profile edit, draft poli and practitioner. Seed two synthetic clinic types via existing approved facility profile, or record design blocker if physical mapping is not agreed. No BPJS live call, payer/contract editor, patient workflow or new credential fields. FE same master workflow both orgs; BE enforce scope, repeatable seed and audit. Do not silently add facilityType/capability fields to current organization DTO. Resolve baseline JWT versus pilot session policy before future expansion. No change to estimated effort without review.

## Roadmap

S02 master/patient and mapping readiness; S03 shared registration/queue and conditional authorization design; S08 funding regime; S13 referral; S15 delivery and SATUSEHAT; S16 FKTP/FKRTL/E-Klaim tracks conditional on contract; S20 dual-clinic pilot. 20-sprint schedule remains indicative; reestimate S16. No production readiness without official contract and passed UAT. Docs-only, not implementation.
