# SDM dan kewenangan — TR-00-04

[Mastering API Reference](README.md) · DRAFT · Base /api/v1 · Tanpa mock/backend.

**Traceability:** FR-002/069/074; US-CORE-04 · FHIR Practitioner lookup, PractitionerRole kondisional · BPJS Kode dokter kandidat · Akreditasi TKK2#01–02 · EA MDM/privilege.

**Data model kandidat:** iam.practitioner, staff_member, practitioner_credential, clinical_privilege. **Event terkait:** PractitionerChanged, CredentialVerified. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

## GET `/practitioners`

Operation ID: `holistikListPractitioners` · Dokumen 03 · **REUSE Sprint 01** ([kontrak](../endpoints/holistikListPractitioners.md))

**Permission:** staff.read.

**Aturan dan alur:** Reuse; daftar bukan jaminan privilege.

**Query**

Tidak ada field tambahan pada sumber.

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** Reuse response Sprint 01, perluasan admin masih gap.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Reuse; daftar bukan jaminan privilege.

---

## POST `/practitioners`

Operation ID: `holistikCreatePractitioner` · Dokumen 03 · **Kandidat tambahan**

**Permission:** staff.manage.

**Aturan dan alur:** Draft, ID lokal bukan IHS; activation terpisah belum dirinci.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `fullName` | string | Ya | Field kandidat fullName; lihat aturan operasi. |
| `professionCode` | string | Ya | Field kandidat professionCode; lihat aturan operasi. |
| `specialtyCode` | string | Opsional/kondisional | Field kandidat specialtyCode; lihat aturan operasi. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Draft, ID lokal bukan IHS; activation terpisah belum dirinci.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

## POST `/staff-members`

Operation ID: `holistikCreateStaffMember` · Dokumen 03 · **Kandidat tambahan**

**Permission:** staff.manage.

**Aturan dan alur:** StaffNo unik/org; tenaga nonklinis boleh tanpa practitioner.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `staffNo` | string | Ya | Field kandidat staffNo; lihat aturan operasi. |
| `fullName` | string | Ya | Field kandidat fullName; lihat aturan operasi. |
| `employmentStatus` | string | Ya | Field kandidat employmentStatus; lihat aturan operasi. |
| `unitId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `practitionerId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: StaffNo unik/org; tenaga nonklinis boleh tanpa practitioner.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

## POST `/practitioners/{id}/credentials`

Operation ID: `holistikCreateCredential` · Dokumen 03 · **Kandidat tambahan**

**Permission:** credential.manage.

**Aturan dan alur:** Pending; nomor bukan PK; bukti privat; tidak memaksa akhir STR seumur hidup.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `type` | string | Ya | Field kandidat type; lihat aturan operasi. |
| `number` | string | Ya | Nomor kredensial sensitif, bukan PK. |
| `validFrom` | string (date) | Ya | Awal masa berlaku. |
| `validTo` | string (date) | Opsional/kondisional | Akhir masa berlaku sesuai tipe dokumen. |
| `evidenceFileId` | string (uuid) | Opsional/kondisional | Referensi metadata berkas privat. |

Path/header: `id`, `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Pending; nomor bukan PK; bukti privat; tidak memaksa akhir STR seumur hidup.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

## POST `/credentials/{id}/verify`

Operation ID: `holistikVerifyCredential` · Dokumen 03 · **Kandidat tambahan**

**Permission:** credential.verify.

**Aturan dan alur:** Cek evidence/periode; reviewer dari sesi; kredensial tidak otomatis memberi privilege.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `decision` | string | Ya | Field kandidat decision; lihat aturan operasi. |
| `reason` | string | Ya | Alasan tindakan, tanpa PHI. |

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Cek evidence/periode; reviewer dari sesi; kredensial tidak otomatis memberi privilege.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

## POST `/clinical-privileges`

Operation ID: `holistikCreatePrivilege` · Dokumen 03 · **Kandidat tambahan**

**Permission:** privilege.manage.

**Aturan dan alur:** Requested; cek referensi dan periode; approval terpisah belum didefinisikan.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `practitionerId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `unitId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `serviceCode` | string | Ya | Field kandidat serviceCode; lihat aturan operasi. |
| `effectiveFrom` | string (date-time) | Ya | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional/kondisional | Akhir eksklusif; sesudah awal. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Requested; cek referensi dan periode; approval terpisah belum didefinisikan.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.


