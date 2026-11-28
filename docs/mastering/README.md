# Mastering, IAM dan Jadwal — HOLISTIK API

Draft v0.2.0. 69 operasi Doc03/06: 62 tambahan, 7 reuse Sprint 01. Tidak menambah scope implementasi Sprint 01. Acuan data model Doc01/04; rekonsiliasi Doc38 belum final. Base /api/v1, bearer token, scope dari sesi server; tidak menerima actor/organization dari body. Tidak ada mock API.

## Cara membaca

CREATE menghasilkan draft/requested/pending sesuai domain; approval, activation dan publish adalah tindakan terpisah. Mutasi + audit + outbox atomik bila relevan. GET read-only; POST terminology/validate juga read-only. If-Match/ETag, 412/428 masih kandidat, baseline 409 belum diganti. Idempotency scope (org,actor,operation,key), replay identik, payload beda 409; global steward scope tersendiri belum final. Semua tanggal jadwal lokal, timestamp efektif UTC dan akhir interval eksklusif. PATCH allowlist adalah kandidat; absent/null belum freeze. Bukti privat tidak dipublikasikan. Semua kode EP # adalah indeks internal; evidence GAP. 

## Cakupan

| Kelompok | TR | Operasi | PRD |
|---|---|---:|---|
| Organisasi dan izin | TR-00-01 | 4 | FR-001/003; US-CORE-01/03 |
| Lokasi dan poli | TR-00-02 | 6 | FR-003/069; US-CORE-05 |
| Akun dan role | TR-00-03 | 6 | FR-002/069/074; US-CORE-02 |
| SDM dan kewenangan | TR-00-04 | 6 | FR-002/069/074; US-CORE-04 |
| Jadwal dan kalender | TR-00-05 | 6 | FR-005/069; US-CORE-10 |
| Monitoring integrasi | TR-00-06 | 2 | FR-031/032/042/067/072/078/079 |
| Katalog layanan | TR-01M-01 | 5 | FR-003/016/025/074; US-CORE-06 |
| Definisi observasi | TR-01M-02 | 3 | FR-003/032; US-CORE-07 |
| Terminologi | TR-01M-02 | 8 | FR-003/032; US-CORE-07 |
| Impor | TR-01M-07 | 5 | FR-031/032/042/078/079/082 |
| Produk obat | TR-01M-03 | 5 | FR-003/037/020/032 |
| Formularium | TR-01M-04 | 4 | FR-020/038/074 |
| Penjamin | TR-01M-06 | 5 | FR-027/064/067/079 |
| Tarif | TR-01M-05 | 4 | FR-025/026/065/077 |

## Batas dan gap freeze

- 61 response DTO baru belum diketahui; schema UnfrozenObject sengaja terbuka. Tidak boleh dipakai sebagai DTO produksi.
- 14 command body belum ditentukan. OpenAPI tidak mengasumsikan command bodyless.
- Nested ingredients dan unitConversions merupakan kandidat dari Doc04, belum final; enum registry, role names dan response field dictionary perlu persetujuan.
- Login provisioning, profile history/detail, credential/schedule edit, approval privilege/exception, edit/deactivate payer/contract/observation, account suspension dan import upload belum dirinci sumber. Jangan mengarang operation ID; rekonsiliasi PRD 268 operasi.
- Monitoring delivery legacy diblokir freeze sampai Doc36/38/39 direkonsiliasi: delivery_item otoritas tunggal, exact revision ACK, fenced lease, ambiguous response. Tidak ada otoritas pengiriman kedua.
- Tujuh reuse tetap kanonik di Sprint 01; perubahan filter/DTO admin perlu keputusan terpisah. Tidak ada perubahan kontrak sprint.
- Acceptance adalah skenario, belum diuji. BPJS/FHIR mapping kandidat, bukan kepatuhan atau kontrak eksternal final.

OpenAPI: [mastering-extension.json](../../openapi/mastering-extension.json). Registry: [mastering-catalog.json](../../openapi/mastering-catalog.json).

## Organisasi dan izin — TR-00-01

**Traceability:** FR-001/003; US-CORE-01/03 · FHIR Organization.id/name/identifier/partOf · BPJS Kode faskes kondisional · Akreditasi TKK1#02/TKK3#01 · EA MDM/IAM.

**Data model kandidat:** master.organization, facility_profile, facility_license. **Event terkait:** OrganizationChanged, LicenseChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

### GET `/organizations/current`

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

### PATCH `/organizations/current`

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

### POST `/organizations/current/profile-versions/{id}/approve`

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

### POST `/facility-licenses`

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


## Lokasi dan poli — TR-00-02

**Traceability:** FR-003/069; US-CORE-05 · FHIR Location.identifier/name/status/partOf/managingOrganization · BPJS Kode poli kandidat · Akreditasi TKK1#02/PKP3 · EA MDM.

**Data model kandidat:** master.location, service_unit. **Event terkait:** LocationChanged, ServiceUnitChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

### GET `/locations`

Operation ID: `holistikListLocations` · Dokumen 03 · **Kandidat tambahan**

**Permission:** master.read.

**Aturan dan alur:** Hierarki lokasi berbeda dari hierarki poli; filter scoped.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `parentId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |
| `search` | string | Opsional/kondisional | Field kandidat search; lihat aturan operasi. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Hierarki lokasi berbeda dari hierarki poli; filter scoped.

---

### POST `/locations`

Operation ID: `holistikCreateLocation` · Dokumen 03 · **Kandidat tambahan**

**Permission:** master.manage.

**Aturan dan alur:** Code unik/org; no cycle, parent scoped; draft.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `code` | string | Ya | Kode stabil; string menjaga leading zero. |
| `name` | string | Ya | Field kandidat name; lihat aturan operasi. |
| `physicalType` | string | Ya | Field kandidat physicalType; lihat aturan operasi. |
| `parentLocationId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `addressLine` | string | Opsional/kondisional | Field kandidat addressLine; lihat aturan operasi. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Code unik/org; no cycle, parent scoped; draft.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

### PATCH `/locations/{id}`

Operation ID: `holistikPatchLocation` · Dokumen 03 · **Kandidat tambahan**

**Permission:** master.manage.

**Aturan dan alur:** Allowlist kandidat; code immutable; validasi transisi/no cycle; null semantics belum freeze.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `name` | string | Opsional/kondisional | Field kandidat name; lihat aturan operasi. |
| `physicalType` | string | Opsional/kondisional | Field kandidat physicalType; lihat aturan operasi. |
| `parentLocationId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `addressLine` | string | Opsional/kondisional | Field kandidat addressLine; lihat aturan operasi. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |

Path/header: `id`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Allowlist kandidat; code immutable; validasi transisi/no cycle; null semantics belum freeze.
- AC-4: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

### GET `/service-units`

Operation ID: `holistikListUnits` · Dokumen 03 · **REUSE Sprint 01** ([kontrak](../endpoints/holistikListUnits.md))

**Permission:** master.read.

**Aturan dan alur:** Reuse; admin lifecycle filter belum freeze.

**Query**

Tidak ada field tambahan pada sumber.

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** Reuse response Sprint 01, perluasan admin masih gap.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Reuse; admin lifecycle filter belum freeze.

---

### POST `/service-units`

Operation ID: `holistikCreateUnit` · Dokumen 03 · **Kandidat tambahan**

**Permission:** master.manage.

**Aturan dan alur:** Draft; code unik/org; parent/location scoped; no cycle.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `code` | string | Ya | Kode stabil; string menjaga leading zero. |
| `name` | string | Ya | Field kandidat name; lihat aturan operasi. |
| `serviceType` | string | Ya | Field kandidat serviceType; lihat aturan operasi. |
| `locationId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `parentUnitId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Draft; code unik/org; parent/location scoped; no cycle.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

### PATCH `/service-units/{id}`

Operation ID: `holistikPatchUnit` · Dokumen 03 · **Kandidat tambahan**

**Permission:** master.manage.

**Aturan dan alur:** Allowlist kandidat; active butuh izin/lokasi; inactive tidak menghapus histori.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `name` | string | Opsional/kondisional | Field kandidat name; lihat aturan operasi. |
| `serviceType` | string | Opsional/kondisional | Field kandidat serviceType; lihat aturan operasi. |
| `locationId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `parentUnitId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |

Path/header: `id`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Allowlist kandidat; active butuh izin/lokasi; inactive tidak menghapus histori.
- AC-4: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.


## Akun dan role — TR-00-03

**Traceability:** FR-002/069/074; US-CORE-02 · FHIR Internal · BPJS Internal · Akreditasi TKK1#03/TKK2#02/PKP12 · EA IAM/audit.

**Data model kandidat:** iam.user_account, role_assignment. **Event terkait:** RoleAssignmentChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

### GET `/me/contexts`

Operation ID: `holistikListContexts` · Dokumen 03 · **REUSE Sprint 01** ([kontrak](../endpoints/holistikListContexts.md))

**Permission:** token valid.

**Aturan dan alur:** Penugasan efektif milik user.

**Query**

Tidak ada field tambahan pada sumber.

Path/header: Bearer token

**Respons:** Reuse response Sprint 01, perluasan admin masih gap.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Penugasan efektif milik user.

---

### POST `/session/context`

Operation ID: `holistikSwitchContext` · Dokumen 03 · **REUSE Sprint 01** ([kontrak](../endpoints/holistikSwitchContext.md))

**Permission:** token valid.

**Aturan dan alur:** Cek ulang membership; token terikat assignment.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `assignmentId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |

Path/header: Bearer token

**Respons:** Reuse response Sprint 01, perluasan admin masih gap.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Cek ulang membership; token terikat assignment.

---

### POST `/users`

Operation ID: `holistikCreateUser` · Dokumen 03 · **Kandidat tambahan**

**Permission:** iam.manage.

**Aturan dan alur:** Provisioning tepercaya; bukan password; status server-owned.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `username` | string | Ya | Field kandidat username; lihat aturan operasi. |
| `authSubject` | string | Ya | Subject hasil provisioning tepercaya, bukan password. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Provisioning tepercaya; bukan password; status server-owned.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

### POST `/role-assignments`

Operation ID: `holistikAssignRole` · Dokumen 03 · **Kandidat tambahan**

**Permission:** iam.assign.

**Aturan dan alur:** Cek delegasi; requested; role klinis memerlukan practitioner sesuai kebijakan; interval eksklusif.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `userId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `roleId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `unitId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `practitionerId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `effectiveFrom` | string (date-time) | Ya | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional/kondisional | Akhir eksklusif; sesudah awal. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Cek delegasi; requested; role klinis memerlukan practitioner sesuai kebijakan; interval eksklusif.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

### POST `/role-assignments/{id}/approve`

Operation ID: `holistikApproveRole` · Dokumen 03 · **Kandidat tambahan**

**Permission:** iam.approve.

**Aturan dan alur:** Cek version dan separation of duties untuk akses sensitif; jangan self-escalate.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Cek version dan separation of duties untuk akses sensitif; jangan self-escalate.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

### POST `/role-assignments/{id}/revoke`

Operation ID: `holistikRevokeRole` · Dokumen 03 · **Kandidat tambahan**

**Permission:** iam.revoke.

**Aturan dan alur:** Audit alasan; invalidasi sesi/policy cache; histori tetap.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `reason` | string | Ya | Alasan tindakan, tanpa PHI. |

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Audit alasan; invalidasi sesi/policy cache; histori tetap.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.


## SDM dan kewenangan — TR-00-04

**Traceability:** FR-002/069/074; US-CORE-04 · FHIR Practitioner lookup, PractitionerRole kondisional · BPJS Kode dokter kandidat · Akreditasi TKK2#01–02 · EA MDM/privilege.

**Data model kandidat:** iam.practitioner, staff_member, practitioner_credential, clinical_privilege. **Event terkait:** PractitionerChanged, CredentialVerified. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

### GET `/practitioners`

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

### POST `/practitioners`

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

### POST `/staff-members`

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

### POST `/practitioners/{id}/credentials`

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

### POST `/credentials/{id}/verify`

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

### POST `/clinical-privileges`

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


## Jadwal dan kalender — TR-00-05

**Traceability:** FR-005/069; US-CORE-10 · FHIR Schedule/Slot bukan default · BPJS Mobile JKN/PCare kondisional · Akreditasi PKP3/TKK2#01 · EA Scheduling.

**Data model kandidat:** master.operating_hours, calendar_exception, practitioner_schedule, schedule_exception. **Event terkait:** ScheduleChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

### GET `/schedules`

Operation ID: `holistikListSchedules` · Dokumen 03 · **Kandidat tambahan**

**Permission:** schedule.read.

**Aturan dan alur:** Filter effective window; kalender lokal klinik.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `practitionerId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `unitId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `from` | string (date) | Opsional/kondisional | Field kandidat from; lihat aturan operasi. |
| `to` | string (date) | Opsional/kondisional | Field kandidat to; lihat aturan operasi. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Filter effective window; kalender lokal klinik.

---

### POST `/operating-hours`

Operation ID: `holistikCreateOperatingHours` · Dokumen 03 · **Kandidat tambahan**

**Permission:** schedule.manage.

**Aturan dan alur:** ISO weekday 1–7; jam lokal; lintas tengah malam eksplisit; status draft.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `unitId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `weekday` | integer | Ya | ISO 1–7. |
| `openTime` | string | Ya | Field kandidat openTime; lihat aturan operasi. |
| `closeTime` | string | Ya | Field kandidat closeTime; lihat aturan operasi. |
| `spansMidnight` | boolean | Ya | Field kandidat spansMidnight; lihat aturan operasi. |
| `effectiveFrom` | string (date) | Ya | Awal interval efektif. |
| `effectiveTo` | string (date) | Opsional/kondisional | Akhir eksklusif; sesudah awal. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: ISO weekday 1–7; jam lokal; lintas tengah malam eksplisit; status draft.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

### POST `/calendar-exceptions`

Operation ID: `holistikCreateCalendarException` · Dokumen 03 · **Kandidat tambahan**

**Permission:** schedule.manage.

**Aturan dan alur:** closed/override; jam wajib jika override; penutupan klinik mengalahkan override unit kecuali kebijakan eksplisit.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `unitId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `localDate` | string (date) | Ya | Field kandidat localDate; lihat aturan operasi. |
| `kind` | string [closed, override] | Ya | Field kandidat kind; lihat aturan operasi. |
| `openTime` | string | Opsional/kondisional | Field kandidat openTime; lihat aturan operasi. |
| `closeTime` | string | Opsional/kondisional | Field kandidat closeTime; lihat aturan operasi. |
| `reason` | string | Ya | Alasan tindakan, tanpa PHI. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: closed/override; jam wajib jika override; penutupan klinik mengalahkan override unit kecuali kebijakan eksplisit.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

### POST `/practitioner-schedules`

Operation ID: `holistikCreateSchedule` · Dokumen 03 · **Kandidat tambahan**

**Permission:** schedule.manage.

**Aturan dan alur:** Draft; slot/capacity positif, end>start; referensi tenant-safe.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `practitionerId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `unitId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `locationId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `weekday` | integer | Ya | ISO 1–7. |
| `startTime` | string | Ya | Field kandidat startTime; lihat aturan operasi. |
| `endTime` | string | Ya | Field kandidat endTime; lihat aturan operasi. |
| `slotMinutes` | integer | Ya | Field kandidat slotMinutes; lihat aturan operasi. |
| `capacity` | integer | Ya | Field kandidat capacity; lihat aturan operasi. |
| `effectiveFrom` | string (date) | Ya | Awal interval efektif. |
| `effectiveTo` | string (date) | Opsional/kondisional | Akhir eksklusif; sesudah awal. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Draft; slot/capacity positif, end>start; referensi tenant-safe.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

### POST `/practitioner-schedules/{id}/publish`

Operation ID: `holistikPublishSchedule` · Dokumen 03 · **Kandidat tambahan**

**Permission:** schedule.approve.

**Aturan dan alur:** Cek overlap dokter/lokasi lintas unit, izin, credential, privilege, jam efektif secara atomik; 409 SCHEDULE_CONFLICT.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Cek overlap dokter/lokasi lintas unit, izin, credential, privilege, jam efektif secara atomik; 409 SCHEDULE_CONFLICT.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

### POST `/schedule-exceptions`

Operation ID: `holistikCreateException` · Dokumen 03 · **Kandidat tambahan**

**Permission:** schedule.manage.

**Aturan dan alur:** substitute memerlukan praktisi pengganti berprivilege; booking terdampak tidak dibatalkan diam-diam.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `scheduleId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `localDate` | string (date) | Ya | Field kandidat localDate; lihat aturan operasi. |
| `kind` | string [leave, cancel, substitute] | Ya | Field kandidat kind; lihat aturan operasi. |
| `substitutePractitionerId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `reason` | string | Ya | Alasan tindakan, tanpa PHI. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: substitute memerlukan praktisi pengganti berprivilege; booking terdampak tidak dibatalkan diam-diam.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.


## Monitoring integrasi — TR-00-06

**Traceability:** FR-031/032/042/067/072/078/079 · FHIR Outbound/ACK · BPJS Bersyarat · Akreditasi PKP12/PMKP1 · EA Integration/DWH.

**Data model kandidat:** delivery_item otoritatif; Doc36/38/39 belum direkonsiliasi. **Event terkait:** Retry delivery, bukan event domain baru. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

### GET `/integration/deliveries`

Operation ID: `holistikListDelivery` · Dokumen 03 · **Kandidat tambahan**

**Permission:** integration.read.

**Aturan dan alur:** Tanpa raw PHI; filter tanggal kandidat; legacy identity belum freeze; delivery_item otoritas tunggal Doc38/39.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `consumer` | string | Opsional/kondisional | Field kandidat consumer; lihat aturan operasi. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |
| `aggregateId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `from` | string (date) | Opsional/kondisional | Field kandidat from; lihat aturan operasi. |
| `to` | string (date) | Opsional/kondisional | Field kandidat to; lihat aturan operasi. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Tanpa raw PHI; filter tanggal kandidat; legacy identity belum freeze; delivery_item otoritas tunggal Doc38/39.

---

### POST `/integration/deliveries/{eventId}/retry`

Operation ID: `holistikRetryDelivery` · Dokumen 03 · **Kandidat tambahan**

**Permission:** integration.retry.

**Aturan dan alur:** 202 accepted bukan ACK; failed/dead_letter setelah review, tidak saat active lease; ambiguous outcome rekonsiliasi; eventId/consumer legacy harus direkonsiliasi Doc36/38/39.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `consumer` | string | Ya | Field kandidat consumer; lihat aturan operasi. |
| `reason` | string | Ya | Alasan tindakan, tanpa PHI. |

Path/header: `eventId`, `Idempotency-Key`

**Respons:** 202 accepted, belum selesai. Identitas job dan status belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 202; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: 202 accepted bukan ACK; failed/dead_letter setelah review, tidak saat active lease; ambiguous outcome rekonsiliasi; eventId/consumer legacy harus direkonsiliasi Doc36/38/39.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.


## Katalog layanan — TR-01M-01

**Traceability:** FR-003/016/025/074; US-CORE-06 · FHIR Procedure.code / ServiceRequest.code kondisional · BPJS Kode layanan kondisional · Akreditasi TKK1/PKP5 · EA MDM/clinical.

**Data model kandidat:** master.service_catalog. **Event terkait:** ServiceCatalogChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

### GET `/service-catalog`

Operation ID: `holistikListServiceCatalog` · Dokumen 06 · **REUSE Sprint 01** ([kontrak](../endpoints/holistikListServiceCatalog.md))

**Permission:** master.read.

**Aturan dan alur:** Reuse; filter tambahan admin kandidat.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `unitId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `serviceType` | string | Opsional/kondisional | Field kandidat serviceType; lihat aturan operasi. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |
| `search` | string | Opsional/kondisional | Field kandidat search; lihat aturan operasi. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** Reuse response Sprint 01, perluasan admin masih gap.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Reuse; filter tambahan admin kandidat.

---

### POST `/service-catalog`

Operation ID: `holistikCreateService` · Dokumen 06 · **Kandidat tambahan**

**Permission:** master.manage.

**Aturan dan alur:** Draft; unit/izin scoped; billable bukan trigger charge.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `code` | string | Ya | Kode stabil; string menjaga leading zero. |
| `name` | string | Ya | Field kandidat name; lihat aturan operasi. |
| `serviceType` | string | Ya | Field kandidat serviceType; lihat aturan operasi. |
| `unitId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `licenseId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `requiresConsent` | boolean | Ya | Field kandidat requiresConsent; lihat aturan operasi. |
| `requiresPrivilege` | boolean | Ya | Field kandidat requiresPrivilege; lihat aturan operasi. |
| `billable` | boolean | Ya | Field kandidat billable; lihat aturan operasi. |
| `clinicalConceptId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Draft; unit/izin scoped; billable bukan trigger charge.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

### PATCH `/service-catalog/{id}`

Operation ID: `holistikPatchService` · Dokumen 06 · **Kandidat tambahan**

**Permission:** master.manage.

**Aturan dan alur:** Allowlist kandidat; immutable code; active change melalui revisi/audit.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `name` | string | Opsional/kondisional | Field kandidat name; lihat aturan operasi. |
| `serviceType` | string | Opsional/kondisional | Field kandidat serviceType; lihat aturan operasi. |
| `unitId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `licenseId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `requiresConsent` | boolean | Opsional/kondisional | Field kandidat requiresConsent; lihat aturan operasi. |
| `requiresPrivilege` | boolean | Opsional/kondisional | Field kandidat requiresPrivilege; lihat aturan operasi. |
| `billable` | boolean | Opsional/kondisional | Field kandidat billable; lihat aturan operasi. |
| `clinicalConceptId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |

Path/header: `id`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Allowlist kandidat; immutable code; active change melalui revisi/audit.
- AC-4: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

### POST `/service-catalog/{id}/activate`

Operation ID: `holistikActivateService` · Dokumen 06 · **Kandidat tambahan**

**Permission:** master.approve.

**Aturan dan alur:** Cek izin, unit aktif, privilege policy dan tarif jika billable.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Cek izin, unit aktif, privilege policy dan tarif jika billable.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

### POST `/service-catalog/{id}/deactivate`

Operation ID: `holistikDeactivateService` · Dokumen 06 · **Kandidat tambahan**

**Permission:** master.approve.

**Aturan dan alur:** Cek konsumen aktif; retain history, blokir pemilihan baru.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `reason` | string | Ya | Alasan tindakan, tanpa PHI. |

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Cek konsumen aktif; retain history, blokir pemilihan baru.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.


## Definisi observasi — TR-01M-02

**Traceability:** FR-003/032; US-CORE-07 · FHIR Observation.code/valueQuantity · BPJS Mapping terpisah · Akreditasi PKP4/PKP12 · EA Terminology.

**Data model kandidat:** master.observation_type, terminology_concept. **Event terkait:** ObservationTypeChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

### GET `/observation-types`

Operation ID: `holistikListObservationTypes` · Dokumen 06 · **Kandidat tambahan**

**Permission:** master.read.

**Aturan dan alur:** Definisi bukan hasil pasien; filter kategori.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |
| `category` | string | Opsional/kondisional | Field kandidat category; lihat aturan operasi. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Definisi bukan hasil pasien; filter kategori.

---

### POST `/observation-types`

Operation ID: `holistikCreateObservationType` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.manage.

**Aturan dan alur:** quantity butuh UCUM; konsep approved; BP sistolik/diastolik terpisah.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `code` | string | Ya | Kode stabil; string menjaga leading zero. |
| `name` | string | Ya | Field kandidat name; lihat aturan operasi. |
| `valueType` | string [quantity, coded, text, boolean] | Ya | Field kandidat valueType; lihat aturan operasi. |
| `conceptId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `unitConceptId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `categoryCode` | string | Opsional/kondisional | Field kandidat categoryCode; lihat aturan operasi. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: quantity butuh UCUM; konsep approved; BP sistolik/diastolik terpisah.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

### POST `/observation-types/{id}/activate`

Operation ID: `holistikActivateObservationType` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.approve.

**Aturan dan alur:** Validasi unit, type, profil dan binding.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Validasi unit, type, profil dan binding.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.


## Terminologi — TR-01M-02

**Traceability:** FR-003/032; US-CORE-07 · FHIR Condition.code, Procedure.code, Observation.code · BPJS Mapping terpisah · Akreditasi PKP4/PKP12 · EA Terminology/integration.

**Data model kandidat:** master.terminology_release, terminology_concept, terminology_map. **Event terkait:** TerminologyReleasePublished, TerminologyMapChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

### GET `/terminology/releases`

Operation ID: `holistikListTerminologyReleases` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.read.

**Aturan dan alur:** Global read-only bagi tenant; rilis dan provenance dipertahankan.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `systemUri` | string | Opsional/kondisional | Field kandidat systemUri; lihat aturan operasi. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Global read-only bagi tenant; rilis dan provenance dipertahankan.

---

### GET `/terminology/concepts`

Operation ID: `holistikSearchConcepts` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.read.

**Aturan dan alur:** Published default; code string leading zero; retired bukan pilihan baru.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `systemUri` | string | Opsional/kondisional | Field kandidat systemUri; lihat aturan operasi. |
| `releaseId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `query` | string | Opsional/kondisional | Field kandidat query; lihat aturan operasi. |
| `code` | string | Opsional/kondisional | Kode stabil; string menjaga leading zero. |
| `active` | boolean | Opsional/kondisional | Field kandidat active; lihat aturan operasi. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Published default; code string leading zero; retired bukan pilihan baru.

---

### POST `/terminology/validate`

Operation ID: `holistikValidateConcept` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.read.

**Aturan dan alur:** Read-only POST; validasi binding/status rilis, bukan publish.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `conceptId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `useCase` | string | Ya | Field kandidat useCase; lihat aturan operasi. |
| `targetPath` | string | Ya | Field kandidat targetPath; lihat aturan operasi. |

Path/header: Bearer token

**Respons:** 200 {valid,reasons,releaseVersion}; tipe reasons kandidat.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Read-only POST; validasi binding/status rilis, bukan publish.

---

### GET `/terminology/mappings`

Operation ID: `holistikListMappings` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.read.

**Aturan dan alur:** Tenant scoped; histori periode tetap.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `sourceKind` | string | Opsional/kondisional | Field kandidat sourceKind; lihat aturan operasi. |
| `localCode` | string | Opsional/kondisional | Field kandidat localCode; lihat aturan operasi. |
| `targetSystem` | string | Opsional/kondisional | Field kandidat targetSystem; lihat aturan operasi. |
| `useCase` | string | Opsional/kondisional | Field kandidat useCase; lihat aturan operasi. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Tenant scoped; histori periode tetap.

---

### POST `/terminology/mappings`

Operation ID: `holistikCreateMapping` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.manage.

**Aturan dan alur:** Draft; target global sah; unmatched tanpa target melalui exception, bukan concept palsu.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `sourceKind` | string | Ya | Field kandidat sourceKind; lihat aturan operasi. |
| `localCode` | string | Ya | Field kandidat localCode; lihat aturan operasi. |
| `targetConceptId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `targetSystem` | string | Ya | Field kandidat targetSystem; lihat aturan operasi. |
| `useCase` | string | Ya | Field kandidat useCase; lihat aturan operasi. |
| `targetPath` | string | Ya | Field kandidat targetPath; lihat aturan operasi. |
| `equivalence` | string [equivalent, broader, narrower, unmatched] | Ya | Field kandidat equivalence; lihat aturan operasi. |
| `effectiveFrom` | string (date-time) | Ya | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional/kondisional | Akhir eksklusif; sesudah awal. |
| `rationale` | string | Ya | Field kandidat rationale; lihat aturan operasi. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Draft; target global sah; unmatched tanpa target melalui exception, bukan concept palsu.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

### POST `/terminology/mappings/{id}/validate`

Operation ID: `holistikValidateMapping` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.review.

**Aturan dan alur:** Review semantik dan target binding; payload reason kandidat.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `reason` | string | Ya | Alasan tindakan, tanpa PHI. |

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Review semantik dan target binding; payload reason kandidat.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

### POST `/terminology/mappings/{id}/activate`

Operation ID: `holistikActivateMapping` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.approve.

**Aturan dan alur:** Tidak overlap per mapping key; non-equivalent tidak otomatis outbound.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Tidak overlap per mapping key; non-equivalent tidak otomatis outbound.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

### POST `/terminology/mappings/{id}/retire`

Operation ID: `holistikRetireMapping` · Dokumen 06 · **Kandidat tambahan**

**Permission:** terminology.approve.

**Aturan dan alur:** Histori tetap resolve; blokir penggunaan baru.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `reason` | string | Ya | Alasan tindakan, tanpa PHI. |

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Histori tetap resolve; blokir penggunaan baru.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.


## Impor — TR-01M-07

**Traceability:** FR-031/032/042/078/079/082 · FHIR Validator/provenance · BPJS Mapping per environment · Akreditasi PKP12/PMKP1 · EA ETL/outbox.

**Data model kandidat:** master.import_batch, import_row. **Event terkait:** MasterImportPublished. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

### POST `/master-imports`

Operation ID: `holistikCreateMasterImport` · Dokumen 06 · **Kandidat tambahan**

**Permission:** master.import / global steward.

**Aturan dan alur:** Hash server; file authorized; provenance bukan URL fetch arbitrer; global steward bukan tenant palsu.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `sourceFileId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `scopeKind` | string | Ya | Field kandidat scopeKind; lihat aturan operasi. |
| `importKind` | string | Ya | Field kandidat importKind; lihat aturan operasi. |
| `sourceUri` | string | Ya | Provenance, bukan instruksi fetch. |
| `releaseVersion` | string | Opsional/kondisional | Field kandidat releaseVersion; lihat aturan operasi. |

Path/header: `Idempotency-Key`

**Respons:** 202 accepted, belum selesai. Identitas job dan status belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 202; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Hash server; file authorized; provenance bukan URL fetch arbitrer; global steward bukan tenant palsu.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

### GET `/master-imports/{id}`

Operation ID: `holistikGetMasterImport` · Dokumen 06 · **Kandidat tambahan**

**Permission:** authorized owner.

**Aturan dan alur:** Status, count, ringkasan error; queued bukan publish.

**Query**

Tidak ada field tambahan pada sumber.

Path/header: `id`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Status, count, ringkasan error; queued bukan publish.

---

### GET `/master-imports/{id}/rows`

Operation ID: `holistikListImportRows` · Dokumen 06 · **Kandidat tambahan**

**Permission:** authorized owner.

**Aturan dan alur:** Filter rejected; raw payload dibatasi, retensi dan masking perlu freeze.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |

Path/header: `id`; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Filter rejected; raw payload dibatasi, retensi dan masking perlu freeze.

---

### POST `/master-imports/{id}/validate`

Operation ID: `holistikValidateImport` · Dokumen 06 · **Kandidat tambahan**

**Permission:** import.review.

**Aturan dan alur:** Dry-run tanpa mutasi katalog; 202 accepted.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 202 accepted, belum selesai. Identitas job dan status belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 202; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Dry-run tanpa mutasi katalog; 202 accepted.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

### POST `/master-imports/{id}/publish`

Operation ID: `holistikPublishImport` · Dokumen 06 · **Kandidat tambahan**

**Permission:** import.approve.

**Aturan dan alur:** Validated dan approved, maker-checker, durable audit; job terpisah; 202 accepted.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 202 accepted, belum selesai. Identitas job dan status belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 202; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Validated dan approved, maker-checker, durable audit; job terpisah; 202 accepted.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.


## Produk obat — TR-01M-03

**Traceability:** FR-003/037/020/032 · FHIR Medication.code.coding, MedicationRequest.medicationReference · BPJS Referensi kondisional · Akreditasi PKP15#01/FARM kondisional · EA MDM/pharmacy.

**Data model kandidat:** pharmacy.drug_product, drug_ingredient, drug_unit_conversion. **Event terkait:** DrugCatalogChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

### GET `/drug-products`

Operation ID: `holistikListDrugProducts` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.read.

**Aturan dan alur:** SKU lokal berbeda dari KFA; local active ≠ FHIR ready.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `search` | string | Opsional/kondisional | Field kandidat search; lihat aturan operasi. |
| `sku` | string | Opsional/kondisional | Field kandidat sku; lihat aturan operasi. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |
| `mappingStatus` | string | Opsional/kondisional | Field kandidat mappingStatus; lihat aturan operasi. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: SKU lokal berbeda dari KFA; local active ≠ FHIR ready.

---

### POST `/drug-products`

Operation ID: `holistikCreateDrugProduct` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.manage.

**Aturan dan alur:** Draft; SKU unik, konversi positif, konsep sah; mapping KFA terpisah.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `skuCode` | string | Ya | Field kandidat skuCode; lihat aturan operasi. |
| `name` | string | Ya | Field kandidat name; lihat aturan operasi. |
| `genericName` | string | Opsional/kondisional | Field kandidat genericName; lihat aturan operasi. |
| `doseFormConceptId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `baseUnitConceptId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `strengthDisplay` | string | Opsional/kondisional | Field kandidat strengthDisplay; lihat aturan operasi. |
| `highAlert` | boolean | Ya | Field kandidat highAlert; lihat aturan operasi. |
| `lasa` | boolean | Ya | Field kandidat lasa; lihat aturan operasi. |
| `controlledClass` | string | Opsional/kondisional | Field kandidat controlledClass; lihat aturan operasi. |
| `ingredients` | array of object | Ya | Struktur kandidat dari Dok04, aturan kondisional belum final. |
| `unitConversions` | array of object | Ya | Struktur kandidat dari Dok04; faktor harus positif. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Draft; SKU unik, konversi positif, konsep sah; mapping KFA terpisah.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

### PATCH `/drug-products/{id}`

Operation ID: `holistikPatchDrugProduct` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.manage.

**Aturan dan alur:** Allowlist kandidat; SKU immutable; histori dose/strength dan ledger tidak ditimpa.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `name` | string | Opsional/kondisional | Field kandidat name; lihat aturan operasi. |
| `genericName` | string | Opsional/kondisional | Field kandidat genericName; lihat aturan operasi. |
| `doseFormConceptId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `baseUnitConceptId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `strengthDisplay` | string | Opsional/kondisional | Field kandidat strengthDisplay; lihat aturan operasi. |
| `highAlert` | boolean | Opsional/kondisional | Field kandidat highAlert; lihat aturan operasi. |
| `lasa` | boolean | Opsional/kondisional | Field kandidat lasa; lihat aturan operasi. |
| `controlledClass` | string | Opsional/kondisional | Field kandidat controlledClass; lihat aturan operasi. |
| `ingredients` | array of object | Opsional/kondisional | Struktur kandidat dari Dok04, aturan kondisional belum final. |
| `unitConversions` | array of object | Opsional/kondisional | Struktur kandidat dari Dok04; faktor harus positif. |

Path/header: `id`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Allowlist kandidat; SKU immutable; histori dose/strength dan ledger tidak ditimpa.
- AC-4: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

### POST `/drug-products/{id}/activate`

Operation ID: `holistikActivateDrugProduct` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.approve.

**Aturan dan alur:** Aktif lokal tidak sama dengan FHIR ready; unmapped outbound ditahan; bukan aktivasi dispensing.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Aktif lokal tidak sama dengan FHIR ready; unmapped outbound ditahan; bukan aktivasi dispensing.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

### POST `/drug-products/{id}/deactivate`

Operation ID: `holistikDeactivateDrugProduct` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.approve.

**Aturan dan alur:** Cek resep pending; retain history, no delete.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `reason` | string | Ya | Alasan tindakan, tanpa PHI. |

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Cek resep pending; retain history, no delete.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.


## Formularium — TR-01M-04

**Traceability:** FR-020/038/074 · FHIR Tidak default · BPJS Formularium JKN terpisah · Akreditasi PKP15#02/#09 kondisional · EA Pharmacy/CDS.

**Data model kandidat:** pharmacy.formulary_version, formulary_item. **Event terkait:** FormularyPublished. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

### GET `/formularies`

Operation ID: `holistikListFormularies` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.read.

**Aturan dan alur:** Versi efektif dan histori.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `date` | string (date) | Opsional/kondisional | Field kandidat date; lihat aturan operasi. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Versi efektif dan histori.

---

### POST `/formularies`

Operation ID: `holistikCreateFormulary` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.manage.

**Aturan dan alur:** Versi unik per kode; item drug unik/scoped; draft.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `formularyCode` | string | Ya | Field kandidat formularyCode; lihat aturan operasi. |
| `revisionNo` | integer | Ya | Field kandidat revisionNo; lihat aturan operasi. |
| `effectiveFrom` | string (date-time) | Ya | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional/kondisional | Akhir eksklusif; sesudah awal. |
| `evidenceFileId` | string (uuid) | Opsional/kondisional | Referensi metadata berkas privat. |
| `items` | array of object | Ya | Produk unik dalam versi formularium. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Versi unik per kode; item drug unik/scoped; draft.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

### POST `/formularies/{id}/approve`

Operation ID: `holistikApproveFormulary` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.approve.

**Aturan dan alur:** Cek item aktif dan bukti; versi approved tidak diubah.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Cek item aktif dan bukti; versi approved tidak diubah.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

### POST `/formularies/{id}/publish`

Operation ID: `holistikPublishFormulary` · Dokumen 06 · **Kandidat tambahan**

**Permission:** pharmacy.approve.

**Aturan dan alur:** Approved prerequisite; non-overlap per code; supersede interval eksplisit.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Approved prerequisite; non-overlap per code; supersede interval eksplisit.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.


## Penjamin — TR-01M-06

**Traceability:** FR-027/064/067/079 · FHIR Coverage kondisional · BPJS FKTP kondisional · Akreditasi PKP1/PKP3/TKK4 · EA Billing/adapter.

**Data model kandidat:** billing.payer, payer_contract. **Event terkait:** PayerChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

### GET `/payers`

Operation ID: `holistikListPayers` · Dokumen 06 · **REUSE Sprint 01** ([kontrak](../endpoints/holistikListPayers.md))

**Permission:** billing.read.

**Aturan dan alur:** Reuse; self-pay sprint, admin DTO belum freeze; bukan eligibility.

**Query**

Tidak ada field tambahan pada sumber.

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** Reuse response Sprint 01, perluasan admin masih gap.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Reuse; self-pay sprint, admin DTO belum freeze; bukan eligibility.

---

### POST `/payers`

Operation ID: `holistikCreatePayer` · Dokumen 06 · **Kandidat tambahan**

**Permission:** billing.manage.

**Aturan dan alur:** Code unik/org; status draft; bukan eligibility pasien.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `code` | string | Ya | Kode stabil; string menjaga leading zero. |
| `name` | string | Ya | Field kandidat name; lihat aturan operasi. |
| `payerType` | string [self_pay, BPJS, insurance, other] | Ya | Field kandidat payerType; lihat aturan operasi. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Code unik/org; status draft; bukan eligibility pasien.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

### POST `/payers/{id}/activate`

Operation ID: `holistikActivatePayer` · Dokumen 06 · **Kandidat tambahan**

**Permission:** billing.approve.

**Aturan dan alur:** Kontrak efektif jika applicable; tidak memanggil eligibility.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Kontrak efektif jika applicable; tidak memanggil eligibility.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

### POST `/payer-contracts`

Operation ID: `holistikCreatePayerContract` · Dokumen 06 · **Kandidat tambahan**

**Permission:** billing.manage.

**Aturan dan alur:** FK payer, interval, bukti privat; draft.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `payerId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `contractNo` | string | Ya | Field kandidat contractNo; lihat aturan operasi. |
| `paymentModel` | string [self_pay, capitation, non_capitation, contractual] | Ya | Field kandidat paymentModel; lihat aturan operasi. |
| `effectiveFrom` | string (date-time) | Ya | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional/kondisional | Akhir eksklusif; sesudah awal. |
| `evidenceFileId` | string (uuid) | Opsional/kondisional | Referensi metadata berkas privat. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: FK payer, interval, bukti privat; draft.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

### POST `/payer-contracts/{id}/publish`

Operation ID: `holistikPublishPayerContract` · Dokumen 06 · **Kandidat tambahan**

**Permission:** billing.approve.

**Aturan dan alur:** Approval/interval checks; tidak mengubah histori claim.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Approval/interval checks; tidak mengubah histori claim.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.


## Tarif — TR-01M-05

**Traceability:** FR-025/026/065/077 · FHIR Tidak default · BPJS Tarif lokal bukan kapitasi · Akreditasi TKK1/PKP1 · EA Billing/MDM.

**Data model kandidat:** billing.tariff_version. **Event terkait:** TariffPublished. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

### GET `/tariff-versions`

Operation ID: `holistikListTariffs` · Dokumen 06 · **Kandidat tambahan**

**Permission:** billing.read.

**Aturan dan alur:** Filter versi efektif; histori tetap.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `serviceId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `payerId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `asOf` | string (date-time) | Opsional/kondisional | Field kandidat asOf; lihat aturan operasi. |
| `status` | string | Opsional/kondisional | Filter/transisi sesuai policy; enum belum freeze. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Filter versi efektif; histori tetap.

---

### POST `/tariff-versions`

Operation ID: `holistikCreateTariff` · Dokumen 06 · **Kandidat tambahan**

**Permission:** billing.manage.

**Aturan dan alur:** Decimal string ≥0, IDR baseline; KPTL bukan harga; FK scoped.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `serviceId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `payerId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `amount` | string | Ya | Decimal string nonnegatif; bukan float. |
| `currency` | string [IDR] | Ya | Field kandidat currency; lihat aturan operasi. |
| `financingConceptId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `effectiveFrom` | string (date-time) | Ya | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional/kondisional | Akhir eksklusif; sesudah awal. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Decimal string ≥0, IDR baseline; KPTL bukan harga; FK scoped.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

### POST `/tariff-versions/{id}/publish`

Operation ID: `holistikPublishTariff` · Dokumen 06 · **Kandidat tambahan**

**Permission:** billing.approve.

**Aturan dan alur:** No overlap org/service/payer/currency; tutup versi sebelumnya eksplisit; 409 TARIFF_OVERLAP.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: No overlap org/service/payer/currency; tutup versi sebelumnya eksplisit; 409 TARIFF_OVERLAP.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

### GET `/tariffs/resolve`

Operation ID: `holistikResolveTariff` · Dokumen 06 · **Kandidat tambahan**

**Permission:** billing.read.

**Aturan dan alur:** Read-only candidate snapshot; 422 no applicable tariff, 409 ambiguous; tidak membuat charge.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `serviceId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `payerId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `asOf` | string (date-time) | Ya | Field kandidat asOf; lihat aturan operasi. |
| `currency` | string [IDR] | Ya | Field kandidat currency; lihat aturan operasi. |

Path/header: Bearer token

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Read-only candidate snapshot; 422 no applicable tariff, 409 ambiguous; tidak membuat charge.
