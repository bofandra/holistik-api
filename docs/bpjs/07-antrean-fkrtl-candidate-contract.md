# 07 — Antrean FKRTL — Bidirectional Candidate API Contract v0.1

## Scope and sources

Status: DRAFT / DISCOVERED. Relative paths are historical public candidates, not confirmed production contracts. W = required by proposed HOLISTIK command when applicable, K = conditional, A = server-derived; provider cardinality, version, case, nullability, header and error code must be confirmed from authorized TrustMark. All examples synthetic and partial. No credentials, actual patient data, live calls, mock implementation or new public internal routes.
Historical catalogue https://github.com/bastomiadi/bpjs_webservice_catalog/blob/main/docs/antreanrs.txt (indexed extract; full page unavailable); https://id.scribd.com/document/686372489/Update-Kebutuhan-WS-Antrean-FKRTL ; https://pdfcoffee.com/update-kebutuhan-ws-antrean-fkrtl-pdf-free.html. These are secondary historical sources. Clinical outpatient clinic main scope; pharmacy conditional, no internal lab.

## Inbound operations

AR-I01 token auth; AR-I02 queue status by date/poli; AR-I03 take booking with participant/referral/poli/date/practitioner; AR-I04 remaining queue; AR-I05 cancel; AR-I06 check-in; AR-I07 new patient data / MRN linking if approved. Exact callback paths, methods and DTO versions must follow assigned facility contract, never inferred from FKTP. Auth → validate scope → dedupe → same queue owner → commit → response.

## Outbound operations

AR-O01 POST /antrean/add (historical); AR-O02 POST /antrean/updatewaktu (historical); AR-O03 cancel queue (method/path pending); AR-O04 task history retrieval (path pending); AR-O05 schedule/poli/dokter reference and updates (path pending); AR-O06 POST /antrean/farmasi/add (historical, only when internal pharmacy applies); AR-O07 reconciliation by approved booking/task lookup. Never send task timestamps as arbitrary current time.

## Field mapping — add booking (selected fields)

kodebooking ← stable local booking reference (A, unique per approved scope); jenispasien ← JKN/NON JKN mapping (A, non-JKN reporting only if contract authorizes); nomorkartu ← member identifier (K for JKN); nik/nohp ← verified identity/contact (K per legal purpose); kodepoli/namapoli ← approved specialty mapping (A); pasienbaru ← local MRN linkage decision (A); norm ← scoped MRN (A); tanggalperiksa ← scheduled date (A); kodedokter/namadokter/jampraktek ← approved practitioner schedule (A); jeniskunjungan ← approved referral/control type (K; historic 1 primary referral, 2 internal, 3 control, 4 inter-facility); nomorreferensi ← verified referral/control reference (K); nomorantrean/angkaantrean ← local allocation (A); estimasidilayani ← computed estimated service epoch milliseconds (A); quota and remaining JKN/non-JKN fields ← authoritative capacity (A); keterangan ← patient-facing safe message (K). Exact cardinality/version pending.

## Task milestone mapping

Historical task IDs: 1 admission wait start; 2 admission service start; 3 admission complete / clinic wait starts; 4 clinician service begins; 5 clinician service completes / pharmacy wait if applicable; 6 pharmacy work begins; 7 pharmacy work finishes; 99 cancellation/no-show. Confirm actual version, new vs returning sequence, pharmacy handover semantics and required optional tasks. Store actual milestone immutable event with timezone and epoch conversion per contract; never fabricate skipped events. Dependency DAG per booking and valid sequence; exact ACK per milestone revision; late events reviewed/reconciled. Cancellation is explicit terminal event, not task 7.

## Synthetic partial request and sequence

POST /antrean/updatewaktu illustrative {"kodebooking":"SYNTH_BOOKING","taskid":4,"waktu":1795920000000}. Verify timestamp field/type and actual event time; numeric value only synthetic. Local queue → booking event → outbox → CE-247 add queue → remote ACK → actual task events in order → dependent sends; inbound check-in or booking uses CE-253 and same local owner. If send times out after commit, read task history when available and compare before retry. No fabricated pharmacy milestones on no-pharmacy clinic.

## Acceptance and traceability

AR-U01 concurrent bookings last quota; U02 inbound replay and conflicting hash; U03 wrong patient, poli, referral or tenant; U04 actual timestamp and ordered tasks, late/out-of-order reconciliation; U05 no-pharmacy skip rules; U06 cancellation/no-show vs served; U07 timeout readback prevents duplicate booking or task; U08 non-JKN reporting only if authorized. Trace A02/A05/B05/B06/B09/D pharmacy, FR-005/006/067/069/079; Doc39 VIS-06/ENT and CE-247/248/249/250/253; Doc40 existing registration/queue and integration owners. FHIR Appointment/Encounter and MedicationDispense according to verified use case, not every task as a FHIR resource. EP candidate PKP3/PKP15/TKK, evidence pending.