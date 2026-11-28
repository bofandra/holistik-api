# Booking dan antrean — extension v0.4.0-draft

10 operasi tambahan (6 booking, 4 command antrean) dari Doc12/TR-04-01 dan TR-04-04. Bukan scope sprint yang sudah disetujui. [OpenAPI](../../openapi/visit-extension.json) | [Postman](../../postman/visit-extension.postman_collection.json) | [Registry](../../openapi/visit-catalog.json) | [Konvensi](../contract-conventions.md).

## Alur FE/BE

1. B05: cari slot, pilih pasien aktif, konfirmasi booking; tampilkan hasil commit, bukan kapasitas advisory. Reschedule/cancel/no-show mengirim command, bukan PATCH status.
2. B06: check-in walk-in menggunakan [P03](../endpoints/createRegistration.md). Appointment check-in belum tersedia pada DTO baseline; jangan kirim appointmentId ke P03 sebelum freeze extension.
3. B08: [GET queue](../endpoints/holistikListQueueTickets.md) lalu call/delay/recall/no-show. Serving/served hanya melalui alur klinis (belum dicakup batch ini). No-show tidak menutup Encounter.

## Operasi

| Method | Path | operationId | Izin |
|---|---|---|---|
| GET | `/appointment-slots` | `holistikListAppointmentSlots` | appointment.read |
| POST | `/appointments` | `holistikCreateAppointment` | appointment.create |
| GET | `/appointments/{id}` | `holistikGetAppointment` | appointment.read |
| POST | `/appointments/{id}/reschedule` | `holistikRescheduleAppointment` | appointment.update |
| POST | `/appointments/{id}/cancel` | `holistikCancelAppointment` | appointment.cancel |
| POST | `/appointments/{id}/no-show` | `holistikMarkAppointmentNoShow` | appointment.update |
| POST | `/queue-tickets/{id}/call` | `holistikCallQueue` | queue.manage |
| POST | `/queue-tickets/{id}/delay` | `holistikDelayQueue` | queue.manage |
| POST | `/queue-tickets/{id}/recall` | `holistikRecallQueue` | queue.manage |
| POST | `/queue-tickets/{id}/no-show` | `holistikMarkQueueNoShow` | queue.manage |

### holistikListAppointmentSlots

Izin: appointment.read. Kapasitas advisory; filter scope aktif; validasi from <= to; bukan reservasi.

Scope organisasi server-side, audit actor/version/trace. Read-only; no-store. 

Trace: Doc12/TR-04-01; Doc10/11/38/39. B05/M01; FR-005/069; EA scheduling; FHIR Appointment/Slot bukan kiriman default; Mobile JKN kondisional; PKP3#01 kandidat; UAT-V01.

Acceptance belum diuji: valid scope; cross-tenant ditolak; hasil kosong atau detail scoped benar. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: tidak ada body. Response: `Slot` array; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikCreateAppointment

Izin: appointment.create. Pasien canonical aktif; verifikasi jadwal, hari libur, privilege, kecocokan layanan dan kapasitas dengan lock. Slot terakhir hanya dapat dipesan sekali sesuai kapasitas.

Scope organisasi server-side, audit actor/version/trace. Idempotency-Key wajib; audit/outbox dalam transaksi sesuai kebijakan. 

Trace: Doc12/TR-04-01; Doc10/11/38/39. B05/M01; FR-005/069; EA scheduling; FHIR Appointment/Slot bukan kiriman default; Mobile JKN kondisional; PKP3#01 kandidat; UAT-V01.

Acceptance belum diuji: valid scope; cross-tenant ditolak; replay tidak menggandakan efek, konflik versi/state ditolak, rollback atomik. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: `patientId` (uuid; wajib), `slotId` (uuid; wajib), `serviceId` (uuid; wajib), `bookingChannel` (string; wajib). Response: `Appointment`; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikGetAppointment

Izin: appointment.read. Hanya booking dalam scope yang diizinkan; tidak mengembalikan PII tak diperlukan.

Scope organisasi server-side, audit actor/version/trace. Read-only; no-store. 

Trace: Doc12/TR-04-01; Doc10/11/38/39. B05/M01; FR-005/069; EA scheduling; FHIR Appointment/Slot bukan kiriman default; Mobile JKN kondisional; PKP3#01 kandidat; UAT-V01.

Acceptance belum diuji: valid scope; cross-tenant ditolak; hasil kosong atau detail scoped benar. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: tidak ada body. Response: `Appointment`; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikRescheduleAppointment

Izin: appointment.update. Booking confirmed; kunci slot lama/baru dengan urutan konsisten. Reservasi pengganti dan pelepasan lama dalam satu transaksi; gagal berarti booking lama tetap utuh.

Scope organisasi server-side, audit actor/version/trace. Idempotency-Key wajib; audit/outbox dalam transaksi sesuai kebijakan. If-Match wajib sebagai kandidat; baseline konflik 409; 412/428 belum disetujui.

Trace: Doc12/TR-04-01; Doc10/11/38/39. B05/M01; FR-005/069; EA scheduling; FHIR Appointment/Slot bukan kiriman default; Mobile JKN kondisional; PKP3#01 kandidat; UAT-V01.

Acceptance belum diuji: valid scope; cross-tenant ditolak; replay tidak menggandakan efek, konflik versi/state ditolak, rollback atomik. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: `newSlotId` (uuid; wajib), `reason` (string; wajib). Response: `Appointment`; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikCancelAppointment

Izin: appointment.cancel. Hanya sebelum check-in; lepas kapasitas tepat sekali, histori tetap ada.

Scope organisasi server-side, audit actor/version/trace. Idempotency-Key wajib; audit/outbox dalam transaksi sesuai kebijakan. If-Match wajib sebagai kandidat; baseline konflik 409; 412/428 belum disetujui.

Trace: Doc12/TR-04-01; Doc10/11/38/39. B05/M01; FR-005/069; EA scheduling; FHIR Appointment/Slot bukan kiriman default; Mobile JKN kondisional; PKP3#01 kandidat; UAT-V01.

Acceptance belum diuji: valid scope; cross-tenant ditolak; replay tidak menggandakan efek, konflik versi/state ditolak, rollback atomik. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: `reason` (string; wajib). Response: `Appointment`; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikMarkAppointmentNoShow

Izin: appointment.update. Hanya confirmed melewati ambang SOP; tolak checked_in; lepaskan kapasitas sesuai kebijakan yang belum freeze.

Scope organisasi server-side, audit actor/version/trace. Idempotency-Key wajib; audit/outbox dalam transaksi sesuai kebijakan. If-Match wajib sebagai kandidat; baseline konflik 409; 412/428 belum disetujui.

Trace: Doc12/TR-04-01; Doc10/11/38/39. B05/M01; FR-005/069; EA scheduling; FHIR Appointment/Slot bukan kiriman default; Mobile JKN kondisional; PKP3#01 kandidat; UAT-V01.

Acceptance belum diuji: valid scope; cross-tenant ditolak; replay tidak menggandakan efek, konflik versi/state ditolak, rollback atomik. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: `reason` (string; wajib). Response: `Appointment`; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikCallQueue

Izin: queue.manage. Waiting → called; panggilan ulang saat called perlu event terpisah dan firstCalledAt tetap; no-show/serving/served ditolak.

Scope organisasi server-side, audit actor/version/trace. Idempotency-Key wajib; audit/outbox dalam transaksi sesuai kebijakan. If-Match wajib sebagai kandidat; baseline konflik 409; 412/428 belum disetujui.

Trace: Doc12/TR-04-04; Doc10/11/38/39. B08/M01; FR-007/068; EA queue; bukan status FHIR Encounter; BPJS mapping kondisional; PKP3#02 kandidat; UAT-V04.

Acceptance belum diuji: valid scope; cross-tenant ditolak; replay tidak menggandakan efek, konflik versi/state ditolak, rollback atomik. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: tidak ada body. Response: `QueueTicket`; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikDelayQueue

Izin: queue.manage. Waiting/called → delayed; alasan tercatat.

Scope organisasi server-side, audit actor/version/trace. Idempotency-Key wajib; audit/outbox dalam transaksi sesuai kebijakan. If-Match wajib sebagai kandidat; baseline konflik 409; 412/428 belum disetujui.

Trace: Doc12/TR-04-04; Doc10/11/38/39. B08/M01; FR-007/068; EA queue; bukan status FHIR Encounter; BPJS mapping kondisional; PKP3#02 kandidat; UAT-V04.

Acceptance belum diuji: valid scope; cross-tenant ditolak; replay tidak menggandakan efek, konflik versi/state ditolak, rollback atomik. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: `reason` (string; wajib). Response: `QueueTicket`; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikRecallQueue

Izin: queue.manage. Delayed → called; firstCalledAt hanya diisi jika belum pernah dipanggil.

Scope organisasi server-side, audit actor/version/trace. Idempotency-Key wajib; audit/outbox dalam transaksi sesuai kebijakan. If-Match wajib sebagai kandidat; baseline konflik 409; 412/428 belum disetujui.

Trace: Doc12/TR-04-04; Doc10/11/38/39. B08/M01; FR-007/068; EA queue; bukan status FHIR Encounter; BPJS mapping kondisional; PKP3#02 kandidat; UAT-V04.

Acceptance belum diuji: valid scope; cross-tenant ditolak; replay tidak menggandakan efek, konflik versi/state ditolak, rollback atomik. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: tidak ada body. Response: `QueueTicket`; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikMarkQueueNoShow

Izin: queue.manage. Tolak jika pelayanan sudah dimulai; tidak otomatis membatalkan Encounter. Allowed source states belum freeze.

Scope organisasi server-side, audit actor/version/trace. Idempotency-Key wajib; audit/outbox dalam transaksi sesuai kebijakan. If-Match wajib sebagai kandidat; baseline konflik 409; 412/428 belum disetujui.

Trace: Doc12/TR-04-04; Doc10/11/38/39. B08/M01; FR-007/068; EA queue; bukan status FHIR Encounter; BPJS mapping kondisional; PKP3#02 kandidat; UAT-V04.

Acceptance belum diuji: valid scope; cross-tenant ditolak; replay tidak menggandakan efek, konflik versi/state ditolak, rollback atomik. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: `reason` (string; wajib). Response: `QueueTicket`; schema dan contoh lengkap pada OpenAPI/Postman.

## Freeze blockers

Appointment check-in/P03 version, bookingChannel enum, status enum dan release capacity/no-show threshold, slot time range format/date timezone, locking/allocator, If-Match 409 vs 412/428, public queue credential, screening escalation, consent, eligibility, correction lifecycle, P15. ETL status history dan delivery partner terpisah; tidak mengirim booking/queue sebagai FHIR default. EP internal kandidat; evidence GAP. Semua contoh sintetis independen dan belum dieksekusi.
