# Wave D5-C3C — 07F v1.1 Master Kontrak & Aturan Pembiayaan Penjamin
29 November 2026 | FULL-PAGE VISUAL DRAFT / OWNER REVIEW / NOT APPROVED
Predecessors: D5-C1 MC03, D5-C3A 02B, D5-C3B 07B (efe1a87792afc230c34c6aa0a01264548e2b4955).
## Artifact
New full-page synthetic PNG 07F v1.1 verified in the existing finance master folder: https://drive.google.com/file/d/1-HbEmbfarhpH-Ct3IFgny78fV26lPkUU/view. Original 07F v1.0 retained. Same master, no new workspace or route.
## Design decisions
- One contract/rule workspace with organization, facility, payer, profile, service, environment, agreement version and effective period. One JKN payer with separate applicability of FKTP capitation, noncapitation and FKRTL claim; non-JKN may use approved agreement or explicit local responsibility policy.
- 07B owns payer catalogue, 07F owns agreement/rule versions, 02B owns facility mapping/capability configuration. W23 consumes effective contract and eligibility; invoice/payment remain independently governed. SATUSEHAT independently gated.
- Capitation is period funding, not per-visit claim or receivable. Noncapitation requires approved eligible service, verified entitlement, actual execution evidence, and exclusive reservation where required by approved design. No default conversion to self-pay. FKRTL uses applicable authorization/SEP and separately approved scheme/manifest and E-Klaim submission; VClaim is not the claims adjudicator.
- Separate contract lifecycle, applicability, configuration readiness, activation and patient eligibility. Save draft and submit verification are local actions; activation disabled until effective verified scope, authorized maker/checker, mapping, credentials and environment-specific test evidence. No fake ACK, no remote action from mockup.
## Visual review and corrections required
The image contains 4 illustrative rows, draft selected and disabled activation, version/date/scope, maker-checker, evidence and reference mapping. The 2025 date range and active badges lack as-of date: use clearly labeled simulation date and distinguish historical ACTIVE from currently effective; expired rows never activate. Replace generic 'kunjungan sakit' as a noncapitation example with approved service category only; do not imply all visits qualify. 'Produksi' is a synthetic target environment, not real access. Evidence filename alone not proof: require verifier, timestamp, revision/hash, source and approval history; no secrets in UI. Show exact service-level mapping status and validity, environment-specific test result, authorized role, segregation of duties, suspension/revocation and supersession reasons. Do not require a contract for every self-pay encounter. Reservation rule remains internal candidate subject to approved contract and design. Do not infer entitlement from active membership.
## Acceptance design (all NOT_RUN)
| ID | Scenario | Expected |
|---|---|---|
| MC03-01 | Draft with missing verification or test | Activation disabled, reason displayed |
| MC03-02 | Expired or future agreement | Not effective for service date; no dispatch |
| MC03-03 | Different facility/service/environment | Reject cross-scope activation |
| MC03-04 | Maker attempts own approval | Reject; auditable |
| MC03-05 | Capitation encounter | No per-visit JKN claim/AR |
| MC03-06 | Noncapitation eligibility unknown or missing reservation | Block claim action; clinical work continues |
| MC03-07 | FKRTL SEP present, claim scheme unapproved | No submit; authorization not adjudication |
| MC03-08 | Non-JKN / self-pay | Explicit responsibility; no BPJS delivery obligation |
| MC03-09 | BPJS inactive, SATUSEHAT independently applicable | Do not suppress SATUSEHAT |
| MC03-10 | Rule amendment after encounter | Preserve effective version snapshot and audit; no silent rewrite |
IDs are local visual acceptance aliases, not new source fixture IDs. D5-C3 3/3 visual drafts available; DGAP-11 OPEN, owner review, corrections and functional QA pending. No approved provider wire or new S01 route, DTO, DDL, code, deployment or main merge. Next 07J/01D review and revision.
