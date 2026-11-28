# P03 — Check-in rawat jalan

**POST /api/v1/registrations** · `createRegistration` · DRAFT · Dokumen 12 · FE-07 / BE-06

**Tujuan:** Membuat satu episode kunjungan walk-in dan nomor antrean dalam satu transaksi.

**Alur:** Pilih pasien → pilih poli, layanan, dokter (kondisional), penjamin → konfirmasi dua identitas → POST → tampil nomor antrean → refresh GET queue.

**Izin:** registration.create; cek pasien, unit, layanan, praktisi dan payer dalam organisasi serta scope efektif.

**Business rules (draft):**
- Tidak menerima organizationId, actor, nomor antrean, status atau ID buatan client.
- Validasi pasien aktif/canonical, unit/layanan aktif dan cocok, dokter bila wajib dan privilege sah, payer self_pay.
- Cegah Encounter aktif ganda sesuai definisi K07; jangan hanya mengandalkan pengecekan FE.
- Satu transaksi: registration, encounter, unit_visit, queue_ticket, registration_coverage serta audit/outbox minimum K10.
- Nomor antrean atomik unik per organisasi/poli/tanggal lokal; retry identik tidak menambah nomor.
- Status awal draft: registration/encounter arrived, unit/queue waiting, coverage not_required. Tidak ada billing atau remote partner call.
- Response flat dari Dok.12 dipertahankan sementara; slide v5 nested. visitType outpatient sementara.

**Data model:**
- visit.registration: patient_id, unit_id, service_id, planned_practitioner_id, visit_type, identity_check_method, registration_number, status
- visit.encounter: registration_id, patient_id, encounter_class, clinical_status, arrived_at
- visit.unit_visit: encounter_id, unit_id, location_id, practitioner_id, sequence_no
- visit.queue_ticket: encounter_id, unit_visit_id, unit_id, service_date, queue_number, status, issued_at
- billing.registration_coverage: registration_id, payer_id, status, selected_at
- Semua FK tenant-safe; version registration tidak dianggap version encounter/queue.

**Error spesifik (kode kandidat):**
- 409 `ACTIVE_ENCOUNTER_EXISTS`: Pasien memiliki kunjungan aktif. FE: Tampilkan konflik; jangan buat kunjungan kedua.
- 409 `IDEMPOTENCY_CONFLICT`: Key sudah dipakai dengan payload berbeda. FE: Konfirmasi tindakan baru; jangan retry otomatis.
- 422 `INVALID_PATIENT_CONTEXT`: Pasien/ref layanan/payer tidak valid dalam konteks. FE: Refresh lookup dan koreksi form; jangan bocorkan referensi lintas tenant.

**Acceptance (belum dieksekusi):**
- AC-01: Valid walk-in self-pay → 201 dengan lima record dan nomor antrean.
- AC-02: Gagal insert record keempat → seluruh transaksi rollback; nomor tidak terduplikasi.
- AC-03: Concurrent dua loket pada pasien sama → maksimal satu episode aktif.
- AC-04: Concurrent pasien berbeda pada poli/tanggal sama → nomor unik.
- AC-05: Retry setelah timeout → bundle sama; key sama body beda → 409.
- AC-06: Referensi org lain/layanan inactive/payer non self-pay → ditolak tanpa partial commit.

**Traceability:** 12/TR-04-02, B06/M01/M02, FR-006/067/068, US-CORE-09, WF-01, P03; EA encounter/MPI; FHIR Encounter.identifier/subject/class/serviceProvider/location/participant/period/statusHistory kandidat; PCare kondisional di luar sprint; PKP3#01–02, PMKP2#01 kandidat; evidence GAP.

**Open decisions:** K06/K07/K09/K10: flat vs nested, enum walk-in, lokasi, dokter kondisional, definisi aktif ganda, queue allocator, audit/outbox.

## Header dan parameter

Authorization: Bearer token; Content-Type application/json pada request JSON. Scope organisasi dari sesi server. Lihat [aturan bersama](../contract-conventions.md).

| Nama | Lokasi | Wajib | Tipe | Penjelasan |
|---|---|---|---|---|
| `Idempotency-Key` | header | Ya | string | Key unik per tindakan; retry payload identik memakai key yang sama. |

## Request body

| Field | Tipe | Kehadiran | Penjelasan |
|---|---|---|---|
| `patientId` | string (uuid) | Wajib | UUID pasien aktif/kanonik dari scope server. |
| `unitId` | string (uuid) | Wajib | UUID poli/unit dalam lingkup organisasi. |
| `serviceId` | string (uuid) | Wajib | UUID layanan aktif yang cocok dengan unit. |
| `plannedPractitionerId` | string (uuid) | Opsional/kondisional | UUID praktisi rencana; wajib bersyarat sesuai layanan. |
| `visitType` | string [outpatient] | Wajib | Jenis kunjungan; outpatient draft, kode walk-in perlu freeze. |
| `payerId` | string (uuid) | Wajib | UUID penjamin aktif self_pay. |
| `identityCheckMethod` | string [two_identifiers_confirmed] | Wajib | Metode verifikasi identitas; two_identifiers_confirmed draft. |

### Contoh sintetis

```json
{
  "patientId": "40000000-0000-4000-8000-000000000001",
  "unitId": "40000000-0000-4000-8000-000000000002",
  "serviceId": "40000000-0000-4000-8000-000000000003",
  "plannedPractitionerId": "40000000-0000-4000-8000-000000000004",
  "visitType": "outpatient",
  "payerId": "40000000-0000-4000-8000-000000000005",
  "identityCheckMethod": "two_identifiers_confirmed"
}
```

## Response 201

| Field | Tipe | Kehadiran | Penjelasan |
|---|---|---|---|
| `data` | RegistrationBundle | Wajib | Lihat aturan endpoint. |
| `data.registrationId` | string (uuid) | Wajib | UUID registrasi yang dibuat server. |
| `data.registrationNumber` | string | Wajib | Nomor registrasi server-generated. |
| `data.registrationStatus` | string | Wajib | Status administrasi registrasi, awal arrived (draft). |
| `data.encounterId` | string (uuid) | Wajib | UUID episode klinis, terpisah dari registrasi. |
| `data.clinicalStatus` | string | Wajib | Status klinis Encounter, awal arrived (draft). |
| `data.unitVisitId` | string (uuid) | Wajib | UUID kunjungan pada unit layanan. |
| `data.queue` | object | Wajib | Objek tiket antrean yang dibuat atomik. |
| `data.queue.ticketId` | string (uuid) | Wajib | UUID tiket antrean server. |
| `data.queue.number` | integer | Wajib | Nomor antrean positif dalam scope poli/tanggal. |
| `data.queue.status` | string | Wajib | Status entitas; daftar enum final menunggu freeze. |
| `data.coverage` | object | Wajib | Objek pemilihan penjamin, bukan hasil verifikasi eligibility. |
| `data.coverage.status` | string | Wajib | Status entitas; daftar enum final menunggu freeze. |
| `data.version` | integer | Wajib | Versi aggregate terkait, bukan versi seluruh aggregate lain. |
| `meta` | Meta | Wajib | Lihat aturan endpoint. |
| `meta.traceId` | string | Wajib | ID korelasi yang dibuat/diterima server; gunakan saat dukungan tanpa PHI. |
| `meta.nextCursor` | string / null | Opsional/kondisional | Cursor opaque halaman berikutnya; null berarti habis; tidak dipakai lintas filter/scope. |

Kehadiran field nested dinilai relatif terhadap parent; kondisi bisnis tetap harus divalidasi server.

```json
{
  "data": {
    "registrationId": "40000000-0000-4000-8000-000000000006",
    "registrationNumber": "REG-DEMO-001",
    "registrationStatus": "arrived",
    "encounterId": "40000000-0000-4000-8000-000000000007",
    "clinicalStatus": "arrived",
    "unitVisitId": "40000000-0000-4000-8000-000000000008",
    "queue": {
      "ticketId": "40000000-0000-4000-8000-000000000009",
      "number": 1,
      "status": "waiting"
    },
    "coverage": {
      "status": "not_required"
    },
    "version": 1
  },
  "meta": {
    "traceId": "demo-trace"
  }
}
```

## Error response

| HTTP | Code kandidat | Penyebab | Tindakan FE |
|---|---|---|---|
| 409 | ACTIVE_ENCOUNTER_EXISTS | Pasien memiliki kunjungan aktif | Tampilkan konflik; jangan buat kunjungan kedua. |
| 409 | IDEMPOTENCY_CONFLICT | Key sudah dipakai dengan payload berbeda | Konfirmasi tindakan baru; jangan retry otomatis. |
| 422 | INVALID_PATIENT_CONTEXT | Pasien/ref layanan/payer tidak valid dalam konteks | Refresh lookup dan koreksi form; jangan bocorkan referensi lintas tenant. |

Status generik lainnya: 401, 403, 404, 429, 503. Lihat [aturan bersama](../contract-conventions.md). Contoh error spesifik:

```json
{
  "code": "ACTIVE_ENCOUNTER_EXISTS",
  "message": "Pasien memiliki kunjungan aktif",
  "field_errors": [],
  "trace_id": "demo-active_encounter_exists"
}
```

## Batasan

Tidak ada API live atau hasil test backend. Kode error spesifik baru adalah kandidat, tidak mengganti baseline sebelum persetujuan. Contoh seluruhnya sintetis. Lihat [keputusan sprint](../sprint-01.md).
