# Akun dan role — TR-00-03

[Mastering API Reference](README.md) · DRAFT · Base /api/v1 · Tanpa mock/backend.

**Traceability:** FR-002/069/074; US-CORE-02 · FHIR Internal · BPJS Internal · Akreditasi TKK1#03/TKK2#02/PKP12 · EA IAM/audit.

**Data model kandidat:** iam.user_account, role_assignment. **Event terkait:** RoleAssignmentChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

## GET `/me/contexts`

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

## POST `/session/context`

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

## POST `/users`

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

## POST `/role-assignments`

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

## POST `/role-assignments/{id}/approve`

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

## POST `/role-assignments/{id}/revoke`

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


