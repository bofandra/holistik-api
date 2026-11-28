# API Reference — Sprint 01

12 operasi draft. Penjelasan lengkap per endpoint, tidak ada mock atau implementasi backend. Baca [konvensi bersama](contract-conventions.md) dan [keputusan terbuka](sprint-01.md).

| Method/path | Spesifikasi manusia | Skenario acceptance |
|---|---|---|
| `GET /me/contexts` | [Daftar penugasan pengguna](endpoints/holistikListContexts.md) | 3 |
| `POST /session/context` | [Pilih konteks kerja](endpoints/holistikSwitchContext.md) | 3 |
| `GET /organizations/current` | [Baca profil organisasi aktif](endpoints/holistikGetOrganization.md) | 3 |
| `GET /service-units` | [Daftar poli aktif](endpoints/holistikListUnits.md) | 3 |
| `GET /practitioners` | [Daftar dokter/praktisi](endpoints/holistikListPractitioners.md) | 3 |
| `GET /service-catalog` | [Daftar layanan poli](endpoints/holistikListServiceCatalog.md) | 3 |
| `GET /payers` | [Daftar penjamin bayar mandiri](endpoints/holistikListPayers.md) | 3 |
| `GET /patients` | [P01 — Cari pasien](endpoints/searchPatients.md) | 4 |
| `POST /patients` | [P02 — Buat pasien baru](endpoints/createPatient.md) | 5 |
| `POST /registrations` | [P03 — Check-in rawat jalan](endpoints/createRegistration.md) | 6 |
| `GET /encounters/{id}` | [Baca detail Encounter](endpoints/holistikGetEncounter.md) | 3 |
| `GET /queue-tickets` | [Baca antrean poli](endpoints/holistikListQueueTickets.md) | 4 |

Total 43 skenario acceptance (belum dieksekusi), 26 entri error spesifik (kode kandidat). OpenAPI dan Postman memiliki contoh sintetis konsisten. Relasi FR/EP yang belum terverifikasi ditandai gap, bukan dikarang.
