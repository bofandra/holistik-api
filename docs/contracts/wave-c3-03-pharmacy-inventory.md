# Wave C3-03 — Pharmacy and inventory contract reconciliation

Design review only: 20 forms, 205 source fields, 17 G + 12 R recommendations. Original classifications retained; no provider wire contracts, OpenAPI baseline edits, code, clinical data, credentials or executed tests.

## Contract invariants

Satu prescription/dispense owner untuk non-JKN, FKTP dan FKRTL. KFA, kode obat BPJS, SKU dan formularium internal berbeda namespace; effective mapping release and verified contract pinned. Benefit eligibility, clinical appropriateness and physical availability independent; coverage denial never rewrites signed prescription. No provider wire path inferred. Actual dispense is not order, preparation, approval or provider ACK; exact quantity, unit, recipient, lot and revision. Stock ledger immutable, reservation/hold separate, FEFO advisory until atomic allocation. Local transaction writes actual dispense and applicable inventory effects/outbox exactly once; integration delivery_item CE-247 sole send authority. Internal DTO candidates only; no additions to closed schemas without explicit version/compatibility review. Session-derived actor/org, expectedVersion and stable business key; idempotency transport separate. No new operationId asserted where absent.

## Field-level recommendations

### D01.04 — Kekuatan

Original R | PROPOSED / OWNER REVIEW

UI kekuatan; decimal + unit; W | DB C pharmacy.drug_ingredient.strength_numerator/numerator_unit_id/strength_denominator/denominator_unit_id; strength_display derived | API [R] holistikCreateDrugProduct /ingredients[] and /strengthDisplay; typed numerator/denominator schema exact gap, derived display not sole source | Guard sumber: Nilai, pembilang, penyebut/satuan tidak ambigu.

DTO / ownership / validation: Reuse holistikCreateDrugProduct ingredients; candidate /ingredients[]/strength {numeratorValue,numeratorUnitId,denominatorValue,denominatorUnitId}. Decimal exact, positive denominator, compatible units, approved conversion; strengthDisplay derived, no silent parsing legacy text.

Acceptance (NOT RUN): Reject zero denominator and incompatible units; different strengths not same SKU.

### D01.06 — Kode KFA

Original R | PROPOSED / OWNER REVIEW

UI kode_kfa; code; K | DB C master.terminology_map target_concept_id → KFA terminology_concept for SKU; no editable duplicate code | API [R] holistikListDrugProducts mapping projection; reuse terminology mapping owner and reviewTerminologyMapping; no editable second KFA code | Guard sumber: Wajib jika item dipakai untuk outbound FHIR obat; jangan paksa saat master lokal baru.

DTO / ownership / validation: Read /externalMappings[] {namespace,targetConceptId,code,releaseId,status,validFrom,validTo?} from terminology owner; KFA distinct from BPJS drug code and internal SKU. reviewTerminologyMapping controls approval.

Acceptance (NOT RUN): Unmapped local SKU permitted under approved local policy; applicable FHIR dispatch blocked, no fabricated KFA.

### D01.08 — Versi/sumber KFA

Original R | PROPOSED / OWNER REVIEW

UI kfa_reference_version; string; K | DB C master.terminology_concept.release_id → terminology_release.release_version/source_uri | API [R] holistikListDrugProducts mapping metadata; source/release version exact response path pending; master terminology source authority | Guard sumber: Wajib jika mapping tervalidasi; jejak API/sumber versi.

DTO / ownership / validation: Read /externalMappings[]/sourceRelease {releaseId,version,sourceRef,verifiedAt}; pin exact approved mapping revision at dispatch, not mutable latest display.

Acceptance (NOT RUN): Old prescription keeps original mapping snapshot; new mapping does not retroactively ACK.

### D01.10 — Produsen

Original G | PROPOSED / OWNER REVIEW

UI produsen; string; O | DB G pharmacy.drug_product.manufacturer_ref or manufacturer_display verified from actual product; reconcile lot manufacturer | API [G] holistikCreateDrugProduct manufacturerRef/display absent; verified manufacturer and lot source review | Guard sumber: Nama produsen jika tersedia; tidak dipakai sebagai SKU.

DTO / ownership / validation: Candidate /manufacturer {referenceId} or verified display with provenance; optional, not SKU key; lot receipt may record different verified source without replacing master.

Acceptance (NOT RUN): Missing manufacturer stays unknown; unverified name not identity merge.

### D02.01 — Nama daftar formularium

Original G | PROPOSED / OWNER REVIEW

UI nama_daftar_formularium; string(150); W | DB G pharmacy.formulary_definition.name; stable formulary_code parent; no copy across revisions | API [G] holistikCreateFormulary /formularyCode present, name absent; stable definition vs revision owner | Guard sumber: Unik per organisasi/versi.

DTO / ownership / validation: Candidate /name max150 on stable definition, formularyCode retained; uniqueness scoped per organization and approved version policy; no copied editable names per line. Rename as reviewed revision if historical display needs pinning.

Acceptance (NOT RUN): Duplicate scoped code rejected; publication retains prior revision.

### D02.09 — Jenis layanan yang berlaku

Original G | PROPOSED / OWNER REVIEW

UI applicable_service_ids; unit_ref[]; K | DB G pharmacy.formulary_scope rows for unit/service scope; distinguish unit_id from service_id, one exact scope | API [G] formulary scope by unit/service not explicit in DTO; no implicit organization-wide applicability | Guard sumber: Jika formularium berbeda antar pelayanan.

DTO / ownership / validation: Candidate /scopes[] typed oneOf {unitId} or {serviceId}; explicit org-wide scope only by approved policy; effective intervals, contract/benefit separate from local formulary.

Acceptance (NOT RUN): Wrong-org service denied; local formulary membership never implies BPJS coverage.

### D04.01 — Obat/SKU

Original R | PROPOSED / OWNER REVIEW

UI obat_sku; drug_sku_ref; W | DB C inventory.stock_lot.drug_product_id; selector not separate mutable SKU | API [R] listStockBalances SKU selector/read projection; exact filter/response property review | Guard sumber: Referensi master dan kategori barang.

DTO / ownership / validation: Read /drugProductId in balance rows and candidate same-name scoped filter; preserve existing response wrapper and selector; SKU master owner only.

Acceptance (NOT RUN): Unknown SKU returns safe empty/not found per scope; no edit through balance endpoint.

### D04.02 — Lokasi stok

Original R | PROPOSED / OWNER REVIEW

UI lokasi_stok; location_ref; W | DB C inventory.stock_balance.stock_location_id → stock_location.location_id | API [R] listStockBalances stockLocationId scoped filter/read; location mapping owner | Guard sumber: Warehouse/depo scope tenant.

DTO / ownership / validation: Read /stockLocationId and actual locationRef; server checks assigned warehouse/depo; use explicit location mapping not unit alias.

Acceptance (NOT RUN): Cross-tenant location rejected; no aggregation across unauthorized locations.

### D04.03 — Nomor batch/lot

Original R | PROPOSED / OWNER REVIEW

UI nomor_batch_lot; string; W | DB C inventory.stock_lot.lot_number; lot_id exact disambiguation | API [R] listStockBalances lotNumber/lotId projection; exact disambiguation and response shape | Guard sumber: Lot dari penerimaan tervalidasi.

DTO / ownership / validation: Read /lotId and /lotNumber separately; lot ID exact stock grain with product/location; batch number not globally unique.

Acceptance (NOT RUN): Same lot number on distinct products remains distinct; no automatic merge.

### D04.07 — Jumlah ditahan

Original R | PROPOSED / OWNER REVIEW

UI jumlah_ditahan; decimal; A | DB D quarantine/damaged/hold affected balances; distinguish reserved from held, prevent double subtraction | API [R] listStockBalances held/quarantine/damaged qty exact bucket projection absent; avoid double subtraction | Guard sumber: Reserved/hold terpisah dari jumlah available.

DTO / ownership / validation: Read /quantities {onHandBase,reservedBase,heldBase,availableBase,baseUnitId,asOfAt}; disjoint buckets or explicit overlap-aware rule, derive only from authoritative ledger/reservations/holds. Unknown if snapshot incomplete.

Acceptance (NOT RUN): Hold and reserve overlap never subtracted twice; held lot not eligible FEFO.

### D06.02 — Periode opname

Original G | PROPOSED / OWNER REVIEW

UI periode_opname; date_range; W | DB G inventory.stock_count.period_start/end date or timestamp; cutoff_at distinct from count window | API [G] holistikStartStockCount /mode scoped_freeze but count periodStart/End absent; separate cutoffAt and window | Guard sumber: Periode count unik per lokasi/sesi.

DTO / ownership / validation: Candidate /countWindow {startAt,endAt} timezone-aware, /cutoffAt independent immutable ledger snapshot; session mode and uniqueness scope unchanged; prevent overlapping active freeze per policy.

Acceptance (NOT RUN): Overlapping freeze conflict; count window end after start, late movement reconciled not silently ignored.

### D07.10 — Nomor berita acara

Original G | PROPOSED / OWNER REVIEW

UI destruction_report_no; string; K | DB G inventory.lot_disposition.destruction_report_no; unique scoped where applicable | API [G] destructionReportNo absent from create disposition DTO; unique scoped evidence number review | Guard sumber: Wajib jika pemusnahan dilakukan.

DTO / ownership / validation: Candidate /destructionReportNo nonblank when actual destruction completed, scoped uniqueness with verified private evidence; draft proposal may omit. Disposal approval distinct from physical execution.

Acceptance (NOT RUN): Approved disposal alone does not decrement stock; replay actual destruction once.

### D10.01 — Resep

Original R | PROPOSED / OWNER REVIEW

UI resep; prescription_ref; W | DB C pharmacy.medication_alert.prescription_id + exact revision | API [R] holistikListMedicationAlerts scoped prescription/version read; exact relation shape | Guard sumber: Hanya pada order yang relevan.

DTO / ownership / validation: Read /prescriptionRef {prescriptionId,revision} on alert; scope same episode, no arbitrary alert attach; clinical rule version pinned.

Acceptance (NOT RUN): Stale alert cannot release changed prescription without reevaluation.

### D10.03 — Substansi terkait

Original G | PROPOSED / OWNER REVIEW

UI substansi_terkait; drug_ref[]; W | DB G pharmacy.medication_alert_subject typed links to line/ingredient/product/allergy exact versions, no arbitrary drug array | API [G] typed alert subject links to exact ingredient/line/allergy revision not explicit; no arbitrary drug array | Guard sumber: Daftar obat atau alergen bermakna.

DTO / ownership / validation: Candidate /subjects[] typed exact prescriptionLineRef, ingredientConceptRef, allergyRevisionRef as applicable; generated by CDS rule/evidence, no free client drug array.

Acceptance (NOT RUN): Same ingredient in two products traced by exact lines; unrelated allergy ref rejected.

### D12.05 — Batas penggunaan/BUD

Original G | PROPOSED / OWNER REVIEW

UI batas_penggunaan_bud; datetime; K | DB G pharmacy.compound_batch.beyond_use_at for compound; propose preparation.beyond_use_at + bud_basis_ref for noncompound applicable | API [G] noncompound beyondUseAt/budBasisRef absent in prepareRx; compound handled separately; no fabricated expiry | Guard sumber: Wajib untuk racikan atau produk yang memerlukannya.

DTO / ownership / validation: Candidate noncompound /beyondUseAt and /budBasisRef only where approved product/preparation policy applies; compound own batch BUD, effective use cannot exceed applicable limit. No default shelf life.

Acceptance (NOT RUN): Expired/BUD-exceeded preparation cannot dispense; missing basis held for review.

### D12.06 — Instruksi etiket

Original R | PROPOSED / OWNER REVIEW

UI instruksi_etiket; text; W | DB C pharmacy.preparation.label_snapshot + label_file_id; frozen version, private | API [R] holistikGetDispenseLabel generated private snapshot; instruction derived exact Rx and prep, no editable final label | Guard sumber: Tidak menghilangkan dosis, rute, interval, peringatan.

DTO / ownership / validation: Read private immutable /labelSnapshotRef, /labelRevision and authorized document link; render exact approved Rx/preparation dose, route, interval, warnings; correction reissue label not overwrite.

Acceptance (NOT RUN): Changed Rx invalidates stale label; wrong patient denied.

### D12.09 — Barcode pemilihan lot

Original G | PROPOSED / OWNER REVIEW

UI lot_scan_code; string; K | DB G proposed pharmacy.preparation_scan evidence referencing allocation, scanned_at, actor, matched barcode; no raw scan in broad logs | API [G] barcode scan evidence command/typed outcome not explicit; verify against exact lot, no raw scan logs | Guard sumber: Wajib bila scan diaktifkan dalam SOP.

DTO / ownership / validation: Candidate scan evidence command (operationId unconfirmed) with /allocationRef, barcode input protected, server match result/time/actor; store minimal token/evidence not raw broad log; authorized override with reason only per SOP.

Acceptance (NOT RUN): Wrong lot scan blocks applicable preparation; repeated scan does not post stock.

### D13.01 — Resep racikan

Original R | PROPOSED / OWNER REVIEW

UI resep_racikan; prescription_ref; W | DB C pharmacy.compound_batch.preparation_id → pharmacy.preparation.prescription_id + revision | API [R] holistikCreateCompoundBatch preparation context resolves prescription and revision; precise parent path to confirm | Guard sumber: Diresepkan untuk racikan, jenis formula sah.

DTO / ownership / validation: Resolve compound batch from scoped /preparationId and signed prescription revision, server verifies authorized compound line and formula version; no separate client-selected prescription authority.

Acceptance (NOT RUN): Noncompound or stale preparation rejected; cross-org denied.

### D13.04 — Satuan

Original G | PROPOSED / OWNER REVIEW

UI satuan; code[]; W | DB G pharmacy.compound_ingredient.conversion_version + master units; original entered quantity/unit snapshot needed if differs from base | API [G] conversionVersion available; original entered qty/unit snapshot absent if differs from base; do not infer conversion | Guard sumber: Per komponen jelas konversi.

DTO / ownership / validation: Candidate per ingredient /enteredQuantity decimal, /enteredUnitId, /baseQuantity derived, /conversionVersion pinned; validate dimensional consistency and rounding; no implicit conversion.

Acceptance (NOT RUN): Invalid unit or version rejected; same batch replay consumes materials once.

### D14.09 — Alasan partial fill

Original G | PROPOSED / OWNER REVIEW

UI alasan_partial_fill; text; K | DB G proposed pharmacy.dispense_line.partial_reason; distinguish clinical authorized remaining cancellation | API [G] partialReason absent from dispense line; no automatic cancellation of unfilled remainder | Guard sumber: Wajib bila qty kurang dari remaining.

DTO / ownership / validation: Candidate /lines[]/partialReason when actual quantity below remaining authorized amount; preserve unfilled remainder; explicit cancellation/amendment separate; concurrent remaining locked.

Acceptance (NOT RUN): Prescribe 30, dispense 20 then 10; duplicate 20 replay no decrement; no automatic cancellation.

### D14.11 — Tanda terima pasien

Original G | PROPOSED / OWNER REVIEW

UI receipt_ack_ref; uuid; K | DB G proposed pharmacy.dispense.receipt_ack_ref private proof; signature_id not necessarily receipt | API [G] receiptAckRef/evidence of recipient acknowledgement not explicit; separate signature and private evidence | Guard sumber: Saat SOP mensyaratkan bukti serah.

DTO / ownership / validation: Candidate /receiptAckRef scoped private evidence and actual recipient/time; signature may attest dispensing but not necessarily recipient acknowledgement. Required only per approved SOP.

Acceptance (NOT RUN): Missing applicable receipt blocks acknowledgement completion, not invention of signature; no public proof link.

### D15.09 — Bahasa/alat bantu komunikasi

Original R | PROPOSED / OWNER REVIEW

UI communication_support; enum/text; K | DB G reuse education_event_id; communication_support typed in shared clinical education or proposed field after owner review | API [R] /educationEventId reuse C16 language/accommodation; exact linkage and communication_support shape pending | Guard sumber: Wajib jika pasien butuh akomodasi.

DTO / ownership / validation: Reuse shared /educationEventId with exact revision and actual communication accommodation; C16 owner; candidate /communicationSupportCode/note on shared event only.

Acceptance (NOT RUN): Interpreter/accommodation recorded once; no duplicate pharmacy education event.

### D15.10 — Metode teach-back

Original G | PROPOSED / OWNER REVIEW

UI teach_back_method; enum; O | DB G shared education event teach-back method/version, no duplicate counseling record | API [G] teach-back method and version not explicit in shared education contract; reuse C16 gap, no duplicated counseling record | Guard sumber: Dapat dicatat sesuai SOP.

DTO / ownership / validation: Reuse C16 candidate /comprehensionMethodCode and policy/version; record actual teach-back outcome independently, link education event to dispense.

Acceptance (NOT RUN): Material printed without teach-back not marked successful.

### D16.02 — Jenis koreksi

Original G | PROPOSED / OWNER REVIEW

UI jenis_koreksi; enum; W | DB G proposed correction_kind; actual physical return vs erroneous-record correction/void separate commands | API [G] correctionKind absent; physical return vs void/error distinct commands; no fake physical return to fix entry | Guard sumber: return/void/correction; proses berbeda.

DTO / ownership / validation: Candidate correctionKind PHYSICAL_RETURN/RECORD_VOID/RECORD_CORRECTION with distinct authorized commands and original event references; physical return inspection/quarantine policy, accounting/claim compensation separate; no new operationId asserted.

Acceptance (NOT RUN): Record correction cannot invent returned stock; actual return does not auto-release sellable stock or refund.

### D17.08 — Rujukan laporan

Original G | PROPOSED / OWNER REVIEW

UI rujukan_laporan; string/ref; O | DB G proposed external report reference via integration.external_reference or private reporting register; official channel only | API [G] official external report receipt/ref not explicit; use approved channel/external reference after owner review | Guard sumber: Nomor pelaporan resmi bila dibuat.

DTO / ownership / validation: Candidate verified /externalReportRef via approved reporting register or external_reference, namespace and exact incident/revision; no invented provider reporting route.

Acceptance (NOT RUN): Draft MESO report not externally submitted; unknown remote response remains unknown.

### D18.02 — Tahap proses obat

Original G | PROPOSED / OWNER REVIEW

UI tahap_proses_obat; enum; W | DB G proposed typed medication process stage in quality.incident_source_link metadata/extension; owner quality | API [G] medication process stage typed metadata absent; do not infer from free-text description | Guard sumber: prescribing/preparing/dispensing/administering/monitoring.

DTO / ownership / validation: Candidate /medicationProcessStage code in quality incident source linkage (PRESCRIBING/PREPARING/DISPENSING/ADMINISTERING/MONITORING), owner quality, protected evidence; stage not inferred from free text.

Acceptance (NOT RUN): Incident report does not alter clinical or stock event; restricted access.

### D19.01 — Lokasi kit emergensi

Original R | PROPOSED / OWNER REVIEW

UI lokasi_kit_emergensi; location_ref; W | DB C inventory.emergency_kit.stock_location_id + unit_id; resolve exact kit ID | API [R] holistikListEmergencyKits kit/location/unit projection; exact kit path and scope | Guard sumber: Kit aktif dan tertaut organisasi.

DTO / ownership / validation: Read /kitId,/stockLocationId,/unitId from active authorized kit; one explicit kit context, no free location reassignment.

Acceptance (NOT RUN): Two kits in one location remain distinct; expired item triggers shortage/refill workflow.

### D20.02 — Obat/lot

Original G | PROPOSED / OWNER REVIEW

UI obat_lot; sku_lot_ref; W | DB G inventory.storage_condition_log.location_id + inventory.storage_excursion affected lot links; exact occupancy/lot snapshot contract; controlled access lot_id direct | API [G] holistikRecordStorageCondition /locationId and assessStorageExcursion /affectedLotIds; exact occupancy-at-time/lot snapshot and controlled access lot link pending | Guard sumber: Item yang diatur penyimpanan/aksesnya.

DTO / ownership / validation: Reuse storage /locationId and affectedLotIds for assessed excursion; candidate /occupancySnapshotRef pinned at observation time; controlled access references exact lot. Confirm affected set under policy, not all current inventory.

Acceptance (NOT RUN): Later moved lot still traceable in original snapshot; wrong-location lot denied without evidence.

### D20.08 — Rekonsiliasi akses

Original G | PROPOSED / OWNER REVIEW

UI rekonsiliasi_akses; text; K | DB G inventory.controlled_drug_access movement_ref/outcome/evidence_ref; propose count reconciliation record keyed to ledger and SOP | API [G] controlled drug access and ledger reconciliation command/typed evidence not explicit in retrieved contract; authorized policy review | Guard sumber: Wajib pada obat terkendali dan pengecekan sesuai SOP.

DTO / ownership / validation: Candidate controlled access reconciliation command (operationId unconfirmed): /accessEventRef, /ledgerSnapshotRef, /observedQtyBase, /varianceReason, /evidenceRef, authorized reviewer and expectedVersion; adjustment separate approved ledger command.

Acceptance (NOT RUN): Discrepancy opens investigation; no direct balance overwrite or automatic release.

## BPJS, FHIR, ETL and sprint alignment

S09 master drug/formulary/warehouse: D01–D04; S10 prescription, review and CDS: D08–D11; S11 prep/compound/dispense/education: D12–D15; S12 receipts, movement, count, recall, return and storage: D03–D07, D16, D19–D20; D17–D18 medication safety with S17 quality. S08 billing design consumes actual chargeable event, not ordered quantity or per-lot fanout. S15 FHIR Medication/MedicationRequest/MedicationDispense subject to verified active profile and mapping; S16 conditional PCare, PRB, Apotek Online and payer-specific funding. BPJS Doc16: AO-01–09, PRB-01–05 are semantic candidates only. Contracted FKRTL referral-back, FKTP actual follow-up and contracted pharmacy dispensing independent; verify document validity, member/authorization and pharmacy capability. Noncontracted pharmacy: external prescription route, no local stock decrement, external actual dispense only if verified evidence. PRB entitlement, drug price and quantity limit based on approved current contract, not hardcoded. Deduplicate payer reimbursement across PCare/E-Klaim/Apotek using approved funding attribution, not one claim per integration response. Doc39 RX-01–06 and INV-01–10, G31–41, BIL-02/06/10 and JKN candidate families: actual dispense/return event + line; stock effect source event/line/leg/lot/location/bucket/base unit/conversion version; charge grain independent; exact source revision/target variant and dependency. CE-120 prescription and existing pharmacy/inventory owners, CE-145/146 immutable ledger, CE-241/242 refs, CE-247 delivery. Ambiguous POST readback, stale ACK not latest revision, no blind resend or second inventory effect. FR-014/020/021/022/025/027/032/035/037/038/064/067/074/079 from linked domains, EP PKP15/PKP11/PMKP candidate only. Exact form-specific FR, profile, physical staging and official EP remain C4 review.

## Synthetic acceptance

Synthetic scenario set NOT RUN: D-Q01 independent KFA/BPJS maps; D-Q02 scoped formulary and noncontracted external pharmacy; D-Q03 concurrent FEFO reservation, expiry/hold; D-Q04 partial fill 30→20→10 and duplicate retry; D-Q05 compound conversion and BUD; D-Q06 physical return vs erroneous-record correction; D-Q07 reconciliation of count/ledger and controlled access; D-Q08 PRB verified referral/eligibility and actual follow-up; D-Q09 Apotek ambiguous remote response and exact revision ACK; D-Q10 no duplicate charge/reimbursement across channels; D-Q11 wrong-tenant access and confidential education/MESO; D-Q12 KFA missing blocks applicable delivery only. All local care and finance facts independent from provider acknowledgment. No live request, mock, code, migration, lint, test or owner approval.

## Remaining work

87/123 G and 38/58 R reviewed. Remaining 36 G and 20 R (E 9/9, F 27/11). Next billing and financing E01–E11, then enterprise and integration. Technical freeze OPEN; official provider contract, current PRB benefits, actual profile/EP and sandbox UAT remain unverified.