# 17 — Aplicares — Bed Availability Contract & Future Scope v0.1

## Status dan applicability

DRAFT 29 November 2026. Aplicares dipersiapkan untuk fasilitas dengan layanan tempat tidur yang berizin dan kontrak yang mengharuskan pelaporan. Klinik rawat jalan tanpa bed: NOT_APPLICABLE, tidak menjadi blocker Phase 1. Jangan mengaktifkan rawat inap, modul bed atau mock bed hanya agar adapter berjalan. Rujukan eksternal dapat membaca kapasitas resmi hanya bila akses disetujui; tidak menjamin penerimaan pasien.

## Source register dan kandidat operasi

Referensi implementasi SIMGos V2 https://docs.simgos2.simpel.web.id/docs/integrasi/bpjs/aplicares/ ; katalog historis https://pdfcoffee.com/katalog-webservice-integrasi-ketersediaan-ver11-5-pdf-free.html ; contoh komunitas https://gist.github.com/catwhocode/26d5382af6287d851b155db15a53ce2e . Kontrak TrustMark terkini belum diperoleh; seluruh path berikut relatif terhadap approved Aplicares service base, bukan URL produksi. AP-01 GET /ref/kelas (candidate; exact path verify); AP-02 GET /bed/read/{kodeppk}/{start}/{limit} (historical lookup, pagination); AP-03 POST /bed/create/{kodeppk} (historical registration, verify); AP-04 POST /bed/update/{kodeppk} (historical update); AP-05 delete/deactivate room (operation semantic only; path and method pending); AP-06 reconciliation and reference code version. Confirm method, casing, authentication, status codes, pagination and whether authoritative remote read is available.

## Field mapping candidate

kodeppk ← verified own facility PPK, from scoped connection, A; kodekelas ← effective external class code map, W applicable; koderuang ← stable local room code mapped per target, W; namaruang ← approved room display name, W; kapasitas ← authorized active bed capacity, integer >=0; tersedia ← derived available beds, integer 0..kapasitas; tersedia male/female/mixed fields historically available, exact names and semantics pending (do not force additive equality when categories overlap or not required). Snapshot actual as_of, source_version, mapping_release and room identity retained internally. Historical candidate body {"kodekelas":"SYNTH_CLASS","koderuang":"SYNTH_ROOM","namaruang":"Ruang Sintetis","kapasitas":10,"tersedia":3}. Partial example, not verified provider fixture. Response HTTP and business success and expected identity verified; no assumed metadata code.

## Future bed-domain source of truth

Future canonical extension only after review of hospital PRD and Doc38. Room/bed master and actual occupancy/hold/block/infection-control/maintenance events owned by admission/bed management, not adapter. Proposed bed available if active, unoccupied, not reserved or blocked and appropriate for service under approved policy; no inference from total minus occupancy without other constraints. Aggregate room/class as_of actual event revision, validate counts and no overlapping assignments; publish only aggregate, no patient IDs. If source unknown or stale, hold update and display unknown; do not send fabricated zero or capacity. Changes to bed class or room use approved remapping and reconciliation; no destructive reuse of old code.

## Integration sequence and ETL

Bed owner commits actual state + audit/outbox → compute exact approved room-class aggregate snapshot → CE-247 delivery_item (variant room/class and revision) → CE-248 mapping/dependency → CE-249 payload → authenticated Aplicares create/update → verify receipt CE-241/242 → periodic approved readback and CE-252 reconciliation. Coalescing obsolete unsent snapshots only under explicit policy; never overwrite in-flight payload; stale ACK cannot mark latest revision. Timeout after mutation ambiguous; compare actual remote room/class/capacity before retry. ETL candidate BED-01 master mapping, BED-02 occupancy aggregate, BED-03 delivery exact revision, BED-04 reconcile remote snapshot as-of; grain org/facility/room/class/revision, zero beds valid only actual verified zero. No clinical FHIR resource asserted from aggregate; Location status or bed availability representation only if authorized profile independently validated.

## Acceptance and traceability

AP-U01 outpatient clinic no bed capability = N/A, no outbound; 02 wrong PPK/room/class rejected; 03 active capacity and available count bounds; 04 occupied+held+blocked considered without double subtraction; 05 stale snapshot no invented availability; 06 concurrent changes preserve revisions; 07 ambiguous create/update readback; 08 obsolete ACK not current; 09 deactivation reviewed; 10 no patient identity disclosure; 11 tenant/env isolation; 12 no acceptance inferred from available bed. FR-003/032/067/078/079/082 candidate, hospital bed FR exact IDs to reconcile when full PRD scope available. CE-002/014/243–253; Doc39 MST/ENT, future bed-specific grain not approved; Doc40 integration owner reuse, no new route. EP hospital-specific applicability pending; no hospital accreditation claim. All tests unexecuted.
