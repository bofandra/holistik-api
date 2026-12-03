# Wave D5-C2D — W23 v3D Non-JKN
29 November 2026 | FULL-PAGE VISUAL DRAFT / OWNER REVIEW / NOT APPROVED.
Sources D5-C1 d057b893167d214024a9a984687c66c988fcc921, D5-C2C d757ac1f744479f5fe933d2538ef59646122e38f.
## Verified four-state inventory (same W23 workspace, not four routes)
- v3A unverified contract: https://drive.google.com/file/d/16Oj3IaUT-UV3jR5z95Jeb9zttS7ZdP-S/view
- v3B FKTP: https://drive.google.com/file/d/1y3Af3_9Q27_MP12aH0XYOEr_4iDIYsCg/view
- v3C FKRTL: https://drive.google.com/file/d/1aRKlrw9dqYa0R-l3vxPaH2_gnJiGNfMY/view
- v3D Non-JKN: https://drive.google.com/file/d/1yW4sJvnUtMbNBRk_TXI8HiW07HNQJNfu/view
All four PNGs verified in existing UI/UX folder. Original v2 and four-state concept retained.
## v3D visual review
Persistent simulation banner, masked synthetic patient, demo contract DEMO-ASR v1, as-of 29 Nov 2026, private insurance scenario; self-pay and corporate payer alternatives. Local coverage verified in simulation, benefit authorization not assessed, clinical completed locally; BPJS eligibility, SEP, claims and PCare/queue not applicable for this encounter; no BPJS delivery obligation. Actual documented charge Rp350000 synthetic, responsibility pending benefit verification, invoice draft, issue disabled, actual payment evidence absent, allocation absent, reconciliation not performed. Private insurer claim conditional on contract; SATUSEHAT independent. Evidence/contract and local billing links role-scoped.
## Required corrections and interaction annotations
Text "Pasien bukan peserta JKN" is incorrect inference: payer choice for an encounter does not establish JKN membership; change to "Kunjungan menggunakan penjamin non-JKN". Do not conflate VClaim (authorization/administrative functions) with E-Klaim; remove parenthetical under BPJS claim. Radio payer selection is illustrative only; approved coverage revision, effective benefit/contract and authorized change with audit and billing/claim impact review required, not unrestricted switch after issuance. Self-pay can be explicit approved responsibility, never inferred from unknown eligibility or denied insurer benefit. Clinical, charge, responsibility, invoice, receipt, allocation and private claim are independent; private claim action conditional on reviewed contract, not a new assumed provider adapter. No requirement to perform JKN verification on non-JKN encounter; SATUSEHAT assessed independently. No provider call, fake ACK, production data or assumed wire enum. No new scope S01.
## Status
D5-C2 four full-page drafts 4/4 available; not approval or functional QA. Remaining corrections from A/B/C/D retained; nine scenario groups NOT_RUN, DGAP-11 OPEN. Next D5-C3 master organization and payer/contract mockups 02B,07B,07F, then D5-C4 finance 07J/W15/W16. No application code, OpenAPI, DDL, main merge or deployment.
