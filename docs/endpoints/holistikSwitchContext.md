# Pilih konteks kerja

**POST /api/v1/session/context** · `holistikSwitchContext` · DRAFT · Dokumen 03 · FE-03 / BE-02

**Tujuan:** Mengaktifkan satu penugasan sah untuk akses selanjutnya, bukan mengubah hak pengguna.

**Alur:** Pilih assignmentId dari daftar → server cek ulang membership → respons token/context → FE reset state organisasi lama.

**Izin:** Token identitas awal atau sesi yang sah sesuai K03; assignment milik user aktif.

**Business rules (draft):**
- Verifikasi penugasan masih efektif pada saat request, bukan hanya saat daftar ditampilkan.
- Tidak menerima organizationId, roleCode, actor atau scope dari body.
- Context token harus terikat assignment dan organisasi; kebijakan sesi sebelumnya dan expiry belum disetujui.
- FE membuang cache pasien dan pilihan poli dari konteks lama; jangan simpan token di log.

**Data model:**
- iam.user_account.id dan iam.role_assignment.id/effective_from/effective_to
- Context/session persistence dan revocation model belum dikunci.

**Error spesifik (kode kandidat):**
- 403 `CONTEXT_NOT_ALLOWED`: Assignment bukan milik user atau tidak efektif. FE: Muat ulang daftar konteks; jangan gunakan token baru.
- 422 `VALIDATION_ERROR`: assignmentId bukan UUID. FE: Tandai input tidak valid.

**Acceptance (belum dieksekusi):**
- AC-01: Assignment aktif sendiri → 200 context cocok.
- AC-02: Assignment pengguna lain / revoked → 403 tanpa perubahan sesi.
- AC-03: Switch dari A ke B → data A tidak muncul pada request ber-context B.

**Traceability:** 03/TR-00-03; EA IAM tenant boundary; tidak ada mapping partner; FR/EP belum diverifikasi.

**Open decisions:** K03/K09: token issuance, TTL, revocation, status 403/404, idempotency untuk switch belum ditetapkan.

## Header dan parameter

Authorization: Bearer token; Content-Type application/json pada request JSON. Scope organisasi dari sesi server. Lihat [aturan bersama](../contract-conventions.md).

Tidak ada parameter tambahan.

## Request body

| Field | Tipe | Kehadiran | Penjelasan |
|---|---|---|---|
| `assignmentId` | string (uuid) | Wajib | UUID penugasan yang berasal dari daftar konteks sah. |

### Contoh sintetis

```json
{
  "assignmentId": "40000000-0000-4000-8000-000000000020"
}
```

## Response 200

| Field | Tipe | Kehadiran | Penjelasan |
|---|---|---|---|
| `data` | ContextSession | Wajib | Lihat aturan endpoint. |
| `data.accessToken` | string | Wajib | Token sesi hasil switch; contoh sintetis tidak valid. TTL dan mekanisme menunggu K03. |
| `data.context` | Context | Wajib | Konteks efektif yang dikembalikan server. |
| `data.context.assignmentId` | string (uuid) | Wajib | UUID penugasan yang berasal dari daftar konteks sah. |
| `data.context.organizationId` | string (uuid) | Wajib | UUID organisasi yang diverifikasi server; output, bukan input bebas. |
| `data.context.unitId` | string (uuid) / null | Opsional/kondisional | UUID poli/unit dalam lingkup organisasi. |
| `data.context.roleCode` | string | Wajib | Kode role efektif dari penugasan; bukan role bebas. |
| `meta` | Meta | Wajib | Lihat aturan endpoint. |
| `meta.traceId` | string | Wajib | ID korelasi yang dibuat/diterima server; gunakan saat dukungan tanpa PHI. |
| `meta.nextCursor` | string / null | Opsional/kondisional | Cursor opaque halaman berikutnya; null berarti habis; tidak dipakai lintas filter/scope. |

Kehadiran field nested dinilai relatif terhadap parent; kondisi bisnis tetap harus divalidasi server.

```json
{
  "data": {
    "accessToken": "SYNTHETIC_NOT_VALID",
    "context": {
      "assignmentId": "40000000-0000-4000-8000-000000000020",
      "organizationId": "40000000-0000-4000-8000-000000000021",
      "unitId": "40000000-0000-4000-8000-000000000002",
      "roleCode": "registration"
    }
  },
  "meta": {
    "traceId": "demo-trace"
  }
}
```

## Error response

| HTTP | Code kandidat | Penyebab | Tindakan FE |
|---|---|---|---|
| 403 | CONTEXT_NOT_ALLOWED | Assignment bukan milik user atau tidak efektif | Muat ulang daftar konteks; jangan gunakan token baru. |
| 422 | VALIDATION_ERROR | assignmentId bukan UUID | Tandai input tidak valid. |

Status generik lainnya: 401, 404, 429, 503. Lihat [aturan bersama](../contract-conventions.md). Contoh error spesifik:

```json
{
  "code": "CONTEXT_NOT_ALLOWED",
  "message": "Assignment bukan milik user atau tidak efektif",
  "field_errors": [],
  "trace_id": "demo-context_not_allowed"
}
```

## Batasan

Tidak ada API live atau hasil test backend. Kode error spesifik baru adalah kandidat, tidak mengganti baseline sebelum persetujuan. Contoh seluruhnya sintetis. Lihat [keputusan sprint](../sprint-01.md).
