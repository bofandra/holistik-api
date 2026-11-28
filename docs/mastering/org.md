# Organisasi dan izin — TR-00-01

[Mastering API Reference](README.md) · DRAFT · Base /api/v1 · Tanpa mock/backend.

**Traceability:** FR-001/003; US-CORE-01/03 · FHIR Organization.id/name/identifier/partOf · BPJS Kode faskes kondisional · Akreditasi TKK1#02/TKK3#01 · EA MDM/IAM.

**Data model kandidat:** master.organization, facility_profile, facility_license. **Event terkait:** OrganizationChanged, LicenseChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

## GET `/organizations/current`

Operation ID: `holistikGetOrganization` · Dokumen 03 · **REUSE Sprint 01** ([kontrak](../endpoints/holistikGetOrganization.md))

**Permission:** org.read.

**Aturan dan alur:** Profil minimum Sprint 01; admin perlu detail izin/versi.

**Query**

Tidak ada field tambahan pada sumber.

Path/header: Bearer token

**Respons:** Reuse response Sprint 01, perluasan admin masih gap.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Profil minimum Sprint 01; admin perlu detail izin/versi.

---

## PATCH `/organizations/current`

Operation ID: `holistikPatchOrganization` · Dokumen 03 · **Kandidat tambahan**

**Permission:** org.manage.

**Aturan dan alur:** Legal change → draft profile; code immutable; timezone IANA; address DTO belum freeze.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `name` | string | Opsional/kondisional | Field kandidat name; lihat aturan operasi. |
| `timezone` | string | Opsional/kondisional | Field kandidat timezone; lihat aturan operasi. |
| `legalName` | string | Opsional/kondisional | Field kandidat legalName; lihat aturan operasi. |
| `registrationCode` | string | Opsional/kondisional | Field kandidat registrationCode; lihat aturan operasi. |
| `address` | object | Opsional/kondisional | Struktur alamat belum ditetapkan. |

Path/header: `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Legal change → draft profile; code immutable; timezone IANA; address DTO belum freeze.
- AC-4: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

## POST `/organizations/current/profile-versions/{id}/approve`

Operation ID: `holistikApproveProfile` · Dokumen 03 · **Kandidat tambahan**

**Permission:** org.approve.

**Aturan dan alur:** Cek bukti, version, maker-checker jika disetujui; histori tidak ditimpa.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Cek bukti, version, maker-checker jika disetujui; histori tidak ditimpa.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

## POST `/facility-licenses`

Operation ID: `holistikCreateLicense` · Dokumen 03 · **Kandidat tambahan**

**Permission:** org.manage.

**Aturan dan alur:** FK profile scoped; izin pending; periode sesuai tipe, bukti privat.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `profileId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `licenseType` | string | Ya | Field kandidat licenseType; lihat aturan operasi. |
| `licenseNumber` | string | Ya | Field kandidat licenseNumber; lihat aturan operasi. |
| `validFrom` | string (date) | Ya | Awal masa berlaku. |
| `validTo` | string (date) | Opsional/kondisional | Akhir masa berlaku sesuai tipe dokumen. |
| `evidenceFileId` | string (uuid) | Opsional/kondisional | Referensi metadata berkas privat. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: FK profile scoped; izin pending; periode sesuai tipe, bukti privat.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.


