# Baca detail Encounter

**GET /api/v1/encounters/{id}** · `holistikGetEncounter` · DRAFT · Dokumen 12 · FE-08 / BE-07

**Tujuan:** Menampilkan episode kunjungan yang baru dibuat tanpa mengubah status klinis.

**Alur:** Ambil encounterId hasil P03 → GET detail → header kunjungan dan unit visit.

**Izin:** encounter.read; object-level scope dan tujuan akses.

**Business rules (draft):**
- 404 bagi record tidak ditemukan atau di luar scope jika conceal policy berlaku.
- Clinical status terpisah dari queue, coverage, billing dan integrasi; jangan menyimpulkan selesai dari pembayaran.
- Endpoint read-only; tidak menjalankan start/complete.
- DTO minimum sprint belum memuat seluruh summary pada Dok.12.

**Data model:**
- visit.encounter.id/patient_id/clinical_status/encounter_class
- visit.unit_visit.encounter_id/id/status

**Error spesifik (kode kandidat):**
- 404 `NOT_FOUND`: Encounter tidak ada atau di luar scope. FE: Tampilkan tidak tersedia tanpa membocorkan keberadaan.
- 403 `FORBIDDEN`: Tidak punya encounter.read. FE: Tolak akses halaman.

**Acceptance (belum dieksekusi):**
- AC-01: Encounter hasil P03 memiliki patientId dan status arrived.
- AC-02: ID tenant lain → 404 sesuai conceal.
- AC-03: Tidak ada mutasi atau perubahan status ketika GET.

**Traceability:** 12/TR-04-02, dependency P03; EA encounter/IAM; FHIR Encounter mapping kandidat, tidak outbound; BPJS tidak default; FR/EP detail read belum direkonsiliasi.

**Open decisions:** K03/K09: conceal policy, detail DTO dan apakah queue/coverage summary dibutuhkan sprint.

## Header dan parameter

Authorization: Bearer token; Content-Type application/json pada request JSON. Scope organisasi dari sesi server. Lihat [aturan bersama](../contract-conventions.md).

| Nama | Lokasi | Wajib | Tipe | Penjelasan |
|---|---|---|---|---|
| `id` | path | Ya | string (uuid) | UUID Encounter yang berasal dari P03; scope diverifikasi backend. |

## Request body

Tidak ada request body.

## Response 200

| Field | Tipe | Kehadiran | Penjelasan |
|---|---|---|---|
| `data` | Encounter | Wajib | Lihat aturan endpoint. |
| `data.id` | string (uuid) | Wajib | UUID internal yang diberikan server; bukan NIK/IHS. |
| `data.patientId` | string (uuid) | Wajib | UUID pasien aktif/kanonik dari scope server. |
| `data.clinicalStatus` | string | Wajib | Status klinis Encounter, awal arrived (draft). |
| `data.encounterClass` | string | Wajib | Kelas Encounter, AMB untuk rawat jalan. |
| `data.unitVisits` | array<object> | Wajib | Daftar kunjungan unit yang terkait Encounter. |
| `data.unitVisits[].id` | string (uuid) | Wajib | UUID internal yang diberikan server; bukan NIK/IHS. |
| `data.unitVisits[].status` | string | Wajib | Status entitas; daftar enum final menunggu freeze. |
| `meta` | Meta | Wajib | Lihat aturan endpoint. |
| `meta.traceId` | string | Wajib | ID korelasi yang dibuat/diterima server; gunakan saat dukungan tanpa PHI. |
| `meta.nextCursor` | string / null | Opsional/kondisional | Cursor opaque halaman berikutnya; null berarti habis; tidak dipakai lintas filter/scope. |

Kehadiran field nested dinilai relatif terhadap parent; kondisi bisnis tetap harus divalidasi server.

```json
{
  "data": {
    "id": "40000000-0000-4000-8000-000000000007",
    "patientId": "40000000-0000-4000-8000-000000000001",
    "clinicalStatus": "arrived",
    "encounterClass": "AMB",
    "unitVisits": [
      {
        "id": "40000000-0000-4000-8000-000000000008",
        "status": "waiting"
      }
    ]
  },
  "meta": {
    "traceId": "demo-trace"
  }
}
```

## Error response

| HTTP | Code kandidat | Penyebab | Tindakan FE |
|---|---|---|---|
| 404 | NOT_FOUND | Encounter tidak ada atau di luar scope | Tampilkan tidak tersedia tanpa membocorkan keberadaan. |
| 403 | FORBIDDEN | Tidak punya encounter.read | Tolak akses halaman. |

Status generik lainnya: 401, 422, 429, 503. Lihat [aturan bersama](../contract-conventions.md). Contoh error spesifik:

```json
{
  "code": "FORBIDDEN",
  "message": "Tidak punya encounter.read",
  "field_errors": [],
  "trace_id": "demo-forbidden"
}
```

## Batasan

Tidak ada API live atau hasil test backend. Kode error spesifik baru adalah kandidat, tidak mengganti baseline sebelum persetujuan. Contoh seluruhnya sintetis. Lihat [keputusan sprint](../sprint-01.md).
