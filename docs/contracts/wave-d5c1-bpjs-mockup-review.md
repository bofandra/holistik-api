# HOLISTIK — Wave D5-C1: Inventaris dan audit visual prioritas BPJS
29 November 2026 | DESAIN USULAN / REVIEW OWNER / NOT FROZEN. Tidak ada perubahan kode, API wire, gambar sumber atau scope Sprint 1.

## 1. Sumber dan inventaris
- Folder [Mockup UI UX enterprise](https://drive.google.com/drive/folders/1TLz6IVokkim2DqEgivt7RXupol-fIEf_): 10 subfolder, 86 PNG (00=2, 01=4, 02=14, 03=10, 04=10, 05=10, 06=10, 07=10, 08=10, 09=6).
- Folder [workspace Clinic Ready](https://drive.google.com/drive/folders/1JJRjx7VryL1KjiFTpU5fCOSShyA6Qxz2): 30 PNG dari 36 file, termasuk W01–W24, 2 versi lama W20/W21 dan 4 indeks/dashboard/QA. Jumlah gambar bukan jumlah halaman unik. Kedua folder berbeda, jangan memindahkan workspace asal atau menimpa PNG lama.
- [Frontend Interaction Plan W01–24](https://docs.google.com/document/d/1nex6lbZwvFdBgfhTl1nEa8sQ-TEDxAl8_MKnYmVgMhU/edit), [PRD Amendment](https://docs.google.com/document/d/1FxvFMkckp_-6gdzkM78Qs5QxsSs63l0lwJe3iFmftQ8/edit), [EA Amendment](https://docs.google.com/document/d/14p1e-2KPCn93PiLLBHFqSZqiR0nn-KemI3WWX2VEabU/edit), [D4-B](https://github.com/bofandra/holistik-api/blob/d82e06fb634a2c39d8a2f9c71096e841406012f4/docs/contracts/wave-d4b-bpjs-sprint-agent-consolidation.md), [D5-B2](https://github.com/bofandra/holistik-api/blob/0f45102a8aa4f21dd503d8e158795537beff214c/docs/contracts/wave-d5b2-bpjs-ai-agent-technical-pack.md), Doc41 audit SHA 1fb0dc4bc66e90cb5e531f9fcd6f2b98f25422fa, 1.041/95. Referensi desain kandidat, bukan wire atau kontrak resmi. Wxx bukan CR-Wxx EA; nomor 02B/07B/07F/07J/01D bukan form IDs.
- 6 PNG diperiksa visual penuh (di bawah); 110 lainnya hanya inventaris nama/metadata, belum diaudit piksel. Review juga belum mencakup interaksi HTML/ZIP atau kode frontend.

## 2. Temuan aktual dan desain koreksi
| Ref | Sumber PNG | Temuan visual yang teramati | Disposisi kandidat | Prioritas/sprint |
|---|---|---|---|---|
| MC01 | [W23 v2](https://drive.google.com/file/d/1lMDB8looafRjsb_Uwd5Cs1i5B_W1PfAq/view) | Klinik pratama; tab Cek Eligibility, SEP/Rujukan, Draft Klaim, Riwayat; tombol Buat Draft Klaim; peringatan simulasi dan state independen sudah baik. Eligibility belum dikonfirmasi; SEP dan klaim belum diberi applicability per kontrak. | Reuse W23, tabs/panel conditional per service/contract/date; no default SEP; capitation period vs actual noncapitation case vs FKRTL manifest. Eligibility unknown not ineligible. Preserve independent clinical/invoice/FHIR states; add authorization, adjudication, receipt/settlement, delivery separately. | P0-C S03/S08/S16 |
| MC02 | [07B](https://drive.google.com/file/d/1o7gxMvJAbsHgXAXOG-KTAfy7ma6K0Amc/view) | BPJS row scheme kapitasi & nonkapitasi; mapping PCare Aktif, SATUSEHAT Coverage Aktif; trace explicitly VClaim (klaim FKTP); no FKRTL scheme. | Master penjamin one owner; program/scheme separate from membership and effective service capability; verified contract evidence and mapping status separately; remove generic VClaim claim FKTP and presumed FHIR Coverage publication. Add FKRTL candidate, not assumed active. | P0 S02/S08/S16 |
| MC03 | [07F](https://drive.google.com/file/d/100MeGBWSQBUzLZ6QfTkzt9l23yt1jCNF/view) | FKTP capitation selected, side panel aturan klaim (jika nonkapitasi) says VClaim and SEP. KPI total kontrak 12 vs BPJS 20 inconsistent if BPJS count represents subset (meaning unclear). | Scoped contract version, service/capability, funding regime, effective dates, approval, mapping/version and evidence. Claim rule conditional and independent from provider wire. No default SEP or VClaim for noncapitation. Use coherent filtered metrics; no invented provider details. | P0 S08/S16 |
| MC04 | [07J](https://drive.google.com/file/d/1Zk6-AQl_r7CTElpv9OesqgDC7SU98Eo2/view) | 4 profiles, only JKN capitation/noncapitation; sample BIL-BPJS-NK rule lists SEP/eligibility; state Claim Draft/Submitted/Settled; flow payment then claim. Separation of duties and status separation present. | Add conditional FKRTL profile; independent local charge/responsibility/invoice/payment vs entitlement/case/manifest/adjudication/verified remittance/journal. Actual service/dispense event only; capitation not per-visit AR. No forced self-pay, no linear payment prerequisite to claim. | P0 S08/S16 |
| MC05 | [02B](https://drive.google.com/file/d/1cX_zGwkzTvQibXjWxsptDr8upwYCRbws/view) | A01 information/legal, clinic type and service, separate SATUSEHAT/BPJS mapping cards, BPJS Belum Terverifikasi. No effective per-service capability matrix in displayed tab. | Keep A01 legal fields; mapping & capability within existing Integrasi & Mapping tab for S02+/S16 only; show facility type vs JKN level/contract/service as-of, unverified/disabled reason, separate mapping from activation. No credential in browser. S01 only existing closed org DTO and timezone edit; this picture is future-phase, not S01 scope. | P0 S02/S16 |
| MC06 | [01D](https://drive.google.com/file/d/1jsXOp3rpDvGaQHyrF2lYXtyFZBCbBVUx/view) | KPI Job BPJS Berhasil; total/berhasil/gagal/retry/status; incident and backup/audit/CDS sections; no independent expected obligations, missing or exact ACK. RPO/RTO shown without approval context. | Retain dashboard, derive expected vs actual delivery independently per as-of/scope/target, show missing/blocked/ambiguous/stale/due and verified ACK; N/A zero denominator, UNKNOWN incomplete history. No manual ACK; reconcile action links W18. Mark RPO/RTO target candidate vs measured restore. No raw patient/secret data. | P0 S14/S15/S16/S19 |

## 3. Review queue by actual inventory (metadata only outside six reviewed)
| Workspace | Candidate existing image ID(s) | Revision scope | Priority/sprint |
|---|---|---|---|
| W01 | 1T_7Y7YABQ1S2maQeQerD4H5zyaQucAnq; MC05 | legal profile vs contract capability, active unit/location | P0 S02/S16 |
| W02 | 1asCBpfLVFtHhyl8JtKek4kvHxfXd7-v8; 03C/03D/03H | privilege, local staff and external practitioner mappings | P0 S02 |
| W03 | 1bRXW7Zx_19PJN2YhFWBKAkTtqvEw8oXf; 04B/05I/07C | service/tariff/namespace/version | P0 S02/S08 |
| W04 | 1EDTJzAXlUlWF2CDRlWv93sOxJkPXkZV; 09F | asset readiness, SOP version independent provider | P1 S17/18 |
| W05 | 1pR1433oDjPaaGlXQqMI8HhLCDlecBC3y; 08D | masked local MPI, no remote auto lookup | P0 S02 |
| W06 | 1pPwn3_FROkyGIUgfuKb4F31SX2F7ek7C | booking/queue/coverage/eligibility/authorization separate | P0 S03 |
| W07 | 17_UeKM02_wJYw2NlHe7PB-QYYxrFE1Nf | actual screening, urgent escalation independent | P0 S04/05 |
| W08 | 08_W08_HOLISTIK.png | signed clinical, doctor vs coder, no payer override | P0 S06 |
| W09 | 1foSewGrzm5IeCE6UaEaSDlfRoEDmA-kL | performed vs planned, consent | P0 S07 |
| W10 | 1ghpsvzH3OHT5wZGza-d7J6QCgOI5VtLl; 04G | clinical referral vs provider authorization and delivery | P0 S13 |
| W11 | 1pD9ktAHW5lbGzqmj77EOPrF8U8-SpGsx | exact signed revision and addendum | P0 S06/07 |
| W12 | 1rO2b-6d6zTHgHKtiOZSQe196xMgcU8X5; 06B/06C | SKU/KFA/BPJS namespace mapping only if approved | P0 S09 |
| W13 | 14Z8DkCikI4C2CJ3Ygwzx3_BrX0AVTyBe | clinical review, PRB/Apotek optional | P0 S10 |
| W14 | 1XR1LuZ5Q8JYXVaaxysPEwYeirAucSKNZ | actual partial dispense, stock/charge, return vs correction | P0 S11 |
| W15 | 1UFnmmn93B-p6xAimsFli319_xEwZsbng; MC04 | pricing vs responsibility holds, invoice not claim | P0 S08 |
| W16 | 10dJ07Yc0do8uCBaBodFWl_ggP8JG1O_l | actual verified receipt, refund/allocation, suspense | P0 S08 |
| W17 | 1aQ9zeAD7bWakFU-rICsr94QP1W10fmKV | incident/privacy, CAPA, versioned evidence | P1 S17/18 |
| W18 | 12nXnZa-c-9ir2Fx-zGmGWOWZywYYrRAk; MC06 | delivery monitor, exact ACK, reconciliation and disclosure | P0 S14/15/16 |
| W19 | 1Oontt0Bu7bCEV7umhWlv6FT63Wf29dOb | session context, no inferred capability, S01 scope local | P0 S01 |
| W20 | 1rEsMEm2L-8slQPNS3afm6UUY73tAb-XY | patient timeline, payer/clinical refs distinct | P1 S14 |
| W21 | 1789MjoFd1TJ9JPNoBqgEPfHlhkMFa0-c | allergy safety independent payer | P0 S05/10 |
| W22 | 1tHVQGffHeY1AznyN5IJQYdXiP6ZC0bHc | actual clinical follow-up vs external delivery | P1 S13 |
| W23 | MC01 + MC02–04 | one workspace, common + FKTP/FKRTL conditional panels | P0 S03/08/16 |
| W24 | 1-A0ityRRaTV1fJYBvXs1bl_FGE1TX6AD | synthetic fixtures, blocked/ambiguous and recovery | P0 S20 |

Enterprise grouping queue: 00/01 context and dashboards; 02/03 organization/service and privilege; 04/05 clinical/referral and mapping; 06 pharmacy; 07 finance; 08 identifiers/references; 09 governance. Prioritize 02F/G/J, 03C/D/H, 04B/G/I, 05B/C/I/J, 06B/C/D, 07C–I, 08D/I/J, 09B–F after six visual findings. This is a review plan based on filename only; no observed findings asserted for those files. Avoid creating new routes/form IDs from filenames.

## 4. W23 v3 detailed mockup design brief (first replacement proposal, NOT rendered)
Reuse W23 v2 teal sidebar, top context, patient card and two-column layout. Synthetic patient ref DEMO-RM-001; mask membership. Persistent SIMULASI/OFFLINE banner, no live API. Context from authorized server assignment (demo switch only in scenario runner; no free facility level selector on transaction). Header: clinic, service, contract/version/as-of, capability reason, no credential. Common coverage panel local payer, membership mapping provenance, verified eligibility state and timestamp, authorized referral/authorization panel only where applicable, independent state cards (clinical, eligibility, authorization, charge/invoice, claim/adjudication, receipt, external delivery). No manual ACK or fake external identifiers.
- Non-JKN: local payer and billing only; no BPJS dispatch/SEP/claim action; explicit N/A reason. SATUSEHAT independent.
- FKTP applicable: PCare/queue/referral tabs by approved capability; capitation period view links finance worklist, no per-visit claim or debtor AR; noncapitation case draft action only for verified actual entitlement, evidence and exclusive reservation. No default SEP. Show optional PRB/Apotek only with approved service/contract.
- FKRTL applicable: eligibility distinct from SEP/authorization; referral/control as applicable; case and exact signed manifest, authorized coder and approved scheme/grouper version, adjudication history separate from actual verified remittance/allocation. No national grouper assumed or duplicated publisher. Disable actions with explicit prerequisites; no invented API or status enum.
- Unverified/expired/unknown: show reason, last verified timestamp/expiry if known, no external action; safe local care continues. Urgent escalation per SOP. For ambiguous mutation, show reconcile task and readback evidence before permitted retry; no blind resend. Stale result historical, no promotion to current.
- Wire semantics: FE actions subject to approved DTO/permission, version, stable intent idempotency; BE scope and safety authority. Use semantic labels as UX concepts, not wire enum. No patient PHI in logs/export; redacted refs and exact evidence permissions.
- Visual versions recommended: W23 v3 common unverified, W23 v3 FKTP, W23 v3 FKRTL, W23 v3 non-JKN as states of one page, not 4 new routes. Use master 07B/07F/07J and W15/W16 existing owners. Retain v2 as history. Create one full-page image per state, readable and coherent synthetic totals. Actual image generation and visual verification are D5-C2, not this deliverable.

## 5. Shared acceptance design (all NOT_RUN; reuse source fixture IDs)
| Case | Expected visual/interaction evidence |
|---|---|
| Non-JKN or unverified contract | JKN external actions disabled/N/A or blocked with reason, local registration/clinical/billing allowed per SOP. |
| FKTP capitation | period evidence only, no default per-visit claim, no SEP required by default, no duplicate entitlement. |
| FKTP noncapitation | actual eligibility/entitlement verification, exclusive reservation, no default external route or automatic patient liability. |
| FKRTL | approved contract/version, SEP where applicable, exact signed revision, separate claim/adjudication and cash. |
| Context switch and stale | no cache/patient/authorization leak, historical proof cannot update current revision. |
| Ambiguous remote outcome | blocked resend, reconcile authorized readback; operator cannot create ACK. |
| Dashboard | expected independently derived, missing visible, exact semantic ACK, coherent totals, incomplete UNKNOWN/zero N/A. |
| Disclosure and role | masked data, authorized access only, no secret/real PHI, independent clinical safety. |
| Accessibility | keyboard focus/labels, text status not color-only, stable error/retry/conflict/readonly states. |

DGAP-11 OPEN: inventory complete for listed folders; six visual reviews complete, 110 PNG not visually reviewed, all revisions and QA pending. No official field/EP/FHIR/provider/DTO approval, not technical freeze. D5-C2 start W23 four conditional states then MC02–06; preserve same route/owner and scope. S01 no new UI or DTO; 16 candidate operations only. No code or main changes.


Verified Drive handoff: https://drive.google.com/file/d/1AQTfuvftlPGv8e6f0rKPvs3JzGNE86x8/view . Original PNG assets retained; no revised image yet.
