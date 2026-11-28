# Antrean FKTP — Bidirectional Candidate API Contract v0.1

## Scope and sources

Status: DRAFT / DISCOVERED. Relative paths are historical public candidates, not confirmed production contracts. W = required by proposed HOLISTIK command when applicable, K = conditional, A = server-derived; provider cardinality, version, case, nullability, header and error code must be confirmed from authorized TrustMark. All examples synthetic and partial. No credentials, actual patient data, live calls, mock implementation or new public internal routes.
Historical FKTP v2 UAT and guidance: https://id.scribd.com/document/744847952/Pedoman-Antrean-FKTP-BRIDGING-Versi-2-0 ; https://id.scribd.com/document/877062836/Form-UAT-Antrean-FKTP-V2 ; https://github.com/bastomiadi/bpjs_webservice_catalog. Secondary sources, not production approval. Exact inbound path names are assigned/agreed per facility, not inferred from FKRTL.

## Inbound operations — BPJS calls HOLISTIK

AF-I01 token authentication (method/path pending); returns short-lived scoped token per approved contract. AF-I02 status queue by date and poli (path pending); return capacity/served/remaining from one local queue projection. AF-I03 take queue (historical POST, exact route pending); request member identifier, visit date, poli, clinician/jam praktik if applicable; atomic slot reservation and queue ticket, response booking/number and estimate per official schema. AF-I04 remaining queue (path pending); authorize identity and booking scope, return remaining count and current serving position. AF-I05 cancel queue (historical POST, exact path pending); verify booking/identity, reason, legal transition; idempotent receipt. Reference poli/dokter inbound applicability pending.

## Outbound operations — HOLISTIK calls BPJS

AF-O01 add queue, historical POST /antrean/add (FKTP UAT source); AF-O02 call or attendance/status update, method/path and status enum pending; AF-O03 cancellation service, exact method/path pending; AF-O04 reference poli/dokter and schedule, direction/path pending; AF-O05 reconciliation, compare local booking and remote data only through permitted lookup. No copying FKRTL taskid 1–7 into FKTP unless official contract explicitly requires it.

## Field-level canonical mapping (candidate semantic fields)

memberRef string W for JKN → CE-043; bookingRef string A → shared appointment/queue, external reference per connection; visitDate date W → schedule date in facility timezone; serviceUnitRef UUID W → effective BPJS poli mapping; practitionerRef UUID K → active privilege/schedule + BPJS doctor map; practiceWindow K → published schedule; quota/remaining integer A → transactionally calculated; queueNumber string A → ticket; callStatus A → authoritative queue event; eventTime A → actual event with timezone; cancelReason K → approved reason, not free-form clinical disclosure. Exact provider JSON keys/mandatory/types and dates for FKTP remain pending except candidate path above.

## State, sequence and consistency

Local states candidate BOOKED → CHECKED_IN → CALLED → SERVING → COMPLETED; CANCELLED/NO_SHOW terminal when policy permits. Inbound Mobile JKN → gateway auth → CE-253 dedupe → booking transaction (lock or equivalent concurrency control, validate slot/contract) → commit ticket + audit/outbox → contract response → optional outbound report if required. Walk-in/local app uses same allocation owner. PCare registration later links to same visit; booking is not PCare registration. Inbound retry returns prior committed receipt when same logical key/hash; differing hash is conflict or authorized revision. Do not echo remote-origin event back unless contract requires.

## Synthetic internal example

Illustrative normalized command {"memberRef":"synthetic-member-ref","visitDate":"2026-11-29","serviceUnitRef":"synthetic-unit","source":"MOBILE_JKN","externalEventRef":"synthetic-event"}. Response {"bookingRef":"synthetic-booking","queueNumber":"A-01","state":"BOOKED"}. This is not a BPJS wire DTO or a new API route. Validate mapping and quota before allocation; no secret/client-supplied org authority.

## Acceptance and traceability

AF-U01 2 channels concurrently request last slot → at most 1 allocation. U02 same inbound event replay → same receipt. U03 expired/invalid token denied. U04 different payload for same event → conflict. U05 cancellation cannot silently remove an already served ticket. U06 non-JKN local queue remains available. U07 outbound timeout → reconcile, not duplicate. U08 wrong tenant/identity cannot reveal queue details. Forms B05/B06/B09, A02/A05, TR-04-01/02; FR-005/006/067/069/079; Doc39 VIS-06, Doc40 createRegistration and queue owner; FHIR Appointment/Slot only if approved profile; Encounter distinct. EP PKP3/TKK candidate, evidence pending.
