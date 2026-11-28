# Daftar penugasan pengguna

**GET /api/v1/me/contexts** · `holistikListContexts` · DRAFT · Dokumen 03 · FE-03 / BE-02

**Tujuan:** Setelah autentikasi awal, tampilkan hanya penugasan efektif yang boleh dipilih pengguna. Belum perlu organisasi aktif.

**Alur:** Login awal → GET contexts → pengguna memilih assignmentId → POST session/context.

**Izin:** Token identitas awal yang valid; cek user aktif dan penugasan efektif.

**Business rules (draft):**
- Gunakan waktu server untuk effective_from/to; jangan tampilkan assignment requested, revoked atau expired.
- Jangan membangun role dari pilihan bebas pengguna.
- Respons kosong adalah 200; FE menampilkan belum memiliki akses, bukan otomatis memilih organisasi lain.

**Data model:**
- iam.user_account → role_assignment.user_id
- iam.role_assignment.id → assignmentId; organization_id → organizationId; unit_id → unitId; role_id → roleCode melalui master role (nama tabel final perlu verifikasi).

**Error spesifik (kode kandidat):**
- 403 `USER_ACCESS_DENIED`: Akun tidak berhak atau nonaktif. FE: Tampilkan akses ditolak; jangan lanjut memilih context.
- 401 `UNAUTHENTICATED`: Token awal tidak valid. FE: Kembali ke login.

**Acceptance (belum dieksekusi):**
- AC-01: Dua assignment aktif dari dua organisasi → hanya keduanya tampil.
- AC-02: Assignment kedaluwarsa atau revoked tidak muncul.
- AC-03: Token invalid → 401; tidak ada data.

**Traceability:** 03/TR-00-03, A03/A04; FR/US exact belum direkonsiliasi. EA IAM; tidak ada FHIR/BPJS; bukti pengelolaan akses kandidat, EP belum diverifikasi.

**Open decisions:** K03/K09: jenis token awal, skema daftar context, cara revocation dan roleCode.

## Header dan parameter

Authorization: Bearer token; Content-Type application/json pada request JSON. Scope organisasi dari sesi server. Lihat [aturan bersama](../contract-conventions.md).

Tidak ada parameter tambahan.

## Request body

Tidak ada request body.

## Response 200

| Field | Tipe | Kehadiran | Penjelasan |
|---|---|---|---|
| `data` | array<Context> | Wajib | Lihat aturan endpoint. |
| `data[].assignmentId` | string (uuid) | Wajib | UUID penugasan yang berasal dari daftar konteks sah. |
| `data[].organizationId` | string (uuid) | Wajib | UUID organisasi yang diverifikasi server; output, bukan input bebas. |
| `data[].unitId` | string (uuid) / null | Opsional/kondisional | UUID poli/unit dalam lingkup organisasi. |
| `data[].roleCode` | string | Wajib | Kode role efektif dari penugasan; bukan role bebas. |
| `meta` | Meta | Wajib | Lihat aturan endpoint. |
| `meta.traceId` | string | Wajib | ID korelasi yang dibuat/diterima server; gunakan saat dukungan tanpa PHI. |
| `meta.nextCursor` | string / null | Opsional/kondisional | Cursor opaque halaman berikutnya; null berarti habis; tidak dipakai lintas filter/scope. |

Kehadiran field nested dinilai relatif terhadap parent; kondisi bisnis tetap harus divalidasi server.

```json
{
  "data": [
    {
      "assignmentId": "40000000-0000-4000-8000-000000000020",
      "organizationId": "40000000-0000-4000-8000-000000000021",
      "unitId": "40000000-0000-4000-8000-000000000002",
      "roleCode": "registration"
    }
  ],
  "meta": {
    "traceId": "demo-trace"
  }
}
```

## Error response

| HTTP | Code kandidat | Penyebab | Tindakan FE |
|---|---|---|---|
| 403 | USER_ACCESS_DENIED | Akun tidak berhak atau nonaktif | Tampilkan akses ditolak; jangan lanjut memilih context. |
| 401 | UNAUTHENTICATED | Token awal tidak valid | Kembali ke login. |

Status generik lainnya: 404, 422, 429, 503. Lihat [aturan bersama](../contract-conventions.md). Contoh error spesifik:

```json
{
  "code": "UNAUTHENTICATED",
  "message": "Token awal tidak valid",
  "field_errors": [],
  "trace_id": "demo-unauthenticated"
}
```

## Batasan

Tidak ada API live atau hasil test backend. Kode error spesifik baru adalah kandidat, tidak mengganti baseline sebelum persetujuan. Contoh seluruhnya sintetis. Lihat [keputusan sprint](../sprint-01.md).
