# Pasien dan MPI — v0.3.0-draft

25 operasi Doc09: 23 extension + 2 reuse P01/P02. Acuan Doc07/08/38, B01–B04, B09/B11 dependency. DTO/enum/error code kandidat, contoh sintetis independen, bukan fixture end-to-end. Tidak ada mock/backend/UAT/panggilan partner.

[OpenAPI](../../openapi/patient-extension.json) · [Postman](../../postman/patient-extension.postman_collection.json) · [Registry](../../openapi/patient-catalog.json) · [Konvensi](../contract-conventions.md).

| Kelompok | TR | Operasi | Dokumen |
|---|---|---:|---|
| search | TR-03-01 | 2 | [Baca](search.md) |
| identity | TR-03-02 | 5 | [Baca](identity.md) |
| merge | TR-03-03 | 6 | [Baca](merge.md) |
| guardian | TR-03-04 | 7 | [Baca](guardian.md) |
| resolution | TR-03-05 | 3 | [Baca](resolution.md) |
| payer | TR-03-06 | 2 | [Baca](payer.md) |

## Invariant dan freeze blockers

- [P01](../endpoints/searchPatients.md) dan [P02](../endpoints/createPatient.md) tetap kanonik. Secure search POST read-only; GET baseline tidak diganti. Minimum criteria, overflow/cursor, phone search dan masking belum freeze.
- ID lokal ≠ MRN ≠ NIK ≠ IHS ≠ nomor peserta. MRN unik seumur hidup per org; NIK opsional, non-unique token untuk konflik, keyed HMAC/key rotation dan enkripsi. No-store termasuk error. P02 distinct review token TTL/hash/single-use/org/actor binding dan response extension belum freeze; no boolean bypass.
- Review → decide → approve → apply alias. Depth-one kandidat, deterministic locks/version, evidence wajib saat merge apply (Doc38), open encounter/clinical conflict blokir. No signed rewrite; MRN lama resolve; unmerge belum ada.
- Kontak bukan wali; verified bukan blanket consent; P11 terpisah. Guardian rejection/activation/effective revocation belum freeze. Eligibility registrasi terpisah; no invented PCare.
- Resolution 202 bukan verified; environment server, actual candidate ref, patient version guard; no invented IHS. National create separate approval belum ada; no-NIK lokal valid.
- Doc38: contact value_token/key_version hanya authorized phone search, kontrak belum ada. Form alamat wajib vs physical optional: SOP exception/kode wilayah perlu freeze. Match change_kind merge/distinct; demographic correction terpisah. Nama root org masih review.
- ETL-P03/P04: patient_key acak stabil privat, warehouse pseudonim, no NIK/MRN/IHS/nama/DOB lengkap. Alias read model, original fact key tidak rewrite; late/duplicate version guard, ACK setelah commit dan fenced lease; rekonsiliasi Doc39. No domain mutation from warehouse.
- Open decisions: partial DOB patch/clear, temporary identity SOP, token review, alias reversal, guardian SOP, IHS uniqueness/env, DPO retention/KMS, BPJS contract, PRD operation IDs, 412/428. 115 butir acceptance belum diuji; evidence GAP.
