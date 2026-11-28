# Sprint 01 — draft kontrak

Periode 29 Nov–5 Des 2026. Target demo internal walk-in self-pay. Tidak ada implementasi server. Dokumen teknis 03/06/09/12 v0.1 dan Sprint Planning v5 menjadi referensi; nomor dokumen dipakai tanpa membocorkan tautan internal. K01–K12 belum disetujui.

## Matriks operasi

| Endpoint | Operation ID | Dokumen | Task | Status |
|---|---|---|---|---|
| GET /me/contexts | holistikListContexts | 03 | FE-03 / BE-02 | Draft |
| POST /session/context | holistikSwitchContext | 03 | FE-03 / BE-02 | Draft |
| GET /organizations/current | holistikGetOrganization | 03 | FE-03 / BE-02 | Draft |
| GET /service-units | holistikListUnits | 03 | FE-04 / BE-02 | Draft |
| GET /practitioners | holistikListPractitioners | 03 | FE-04 / BE-02 | Draft |
| GET /service-catalog | holistikListServiceCatalog | 06 | FE-04 / BE-02 | Draft |
| GET /payers | holistikListPayers | 06 | FE-04 / BE-02 | Draft |
| GET /patients | searchPatients | 09 | FE-05 / BE-03 | Draft |
| POST /patients | createPatient | 09 | FE-06 / BE-04 | Draft |
| POST /registrations | createRegistration | 12 | FE-07 / BE-06 | Draft |
| GET /encounters/{id} | holistikGetEncounter | 12 | FE-08 / BE-07 | Draft |
| GET /queue-tickets | holistikListQueueTickets | 12 | FE-08 / BE-07 | Draft |

## Keputusan sebelum freeze

- K03: login dev, token/context response, role dan izin lookup (termasuk billing.read), filter practitioner.
- K05/K09: dok.09 memakai demographicSource self_report; slide memakai self_reported. Draft memilih self_report. Enum birthPrecision dan struktur identifier/address/contact masih kandidat; aturan presisi parsial, masking, review token, cursor dan format field errors perlu disetujui. Tidak mengarang NIK.
- K06/K07/K09: dok.12 memberi visitType outpatient dan response flat; slide memakai placeholder walk-in dan nested bundle. Draft memilih bentuk dok.12 (tanpa integration summary karena sprint tidak mengirim ke mitra). Tentukan response final dan enum walk-in, coverage, nomor antrean, status awal, lokasi dan dokter wajib kondisional. Jika berubah, revisi spec dan collection bersamaan.
- K10: scope idempotency (org, actor, operation, key), payload hash, audit tanpa PII, transactional outbox. Replay identik mengembalikan hasil awal; key sama payload berbeda 409. P03 rollback seluruh lima record. Event minimum belum freeze; tidak ada pengiriman partner.
- K11/K12: uji dua organisasi, no-NIK, duplicate, retry bersamaan, rollback, nomor antrean unik, access denial. Belum dijalankan terhadap backend. Saved 422/409 examples hanya ilustrasi; test Postman saat ini happy path, bukan test negative/retry.

## Traceability kandidat

| Operasi | PRD/FR | FHIR SATUSEHAT | BPJS | Akreditasi kandidat | EA |
|---|---|---|---|---|---|
| P01 | FR-004 / US-CORE-08 | Patient lookup lokal; bukan otomatis kirim | Tidak default | PKP3#01, PMKP2#01 | MPI/IAM |
| P02 | FR-004/067 | Patient mapping kelak; IHS bukan PK | Nomor peserta terpisah | PKP3#01, PMKP2#01 | MPI/MDM |
| P03 | FR-006/067/068, WF-01 | Encounter mapping kandidat; tidak dikirim | PCare jika kontrak aktif; di luar sprint | PKP3#01–02, PMKP2#01 | Encounter/MPI |
| Lookup dan queue | Dok.03/06/12; rekonsiliasi FR belum lengkap | Tidak default | Self-pay saja | Bukti dan EP belum diverifikasi | Master/IAM/visit |

Semua evidence GAP; bukan klaim kepatuhan. Data model utama: organization, service_unit, service_catalog, practitioner, user_account, role_assignment, payer, patient, patient_identifier, registration, encounter, unit_visit, queue_ticket, registration_coverage. Canonical model Dok.38 perlu review field-level sebelum freeze.

## Pendetailan v0.1.1

Lihat [API reference](api-reference.md) dan [konvensi](contract-conventions.md). Error codes tambahan adalah kandidat untuk review K09, bukan keputusan final. 43 acceptance scenarios belum dijalankan. Mock API dikeluarkan dari roadmap.
