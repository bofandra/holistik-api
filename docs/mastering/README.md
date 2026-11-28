# Mastering, IAM dan Jadwal — HOLISTIK API

Draft v0.2.1. 69 operasi Doc03/06: 62 tambahan, 7 reuse Sprint 01. Tidak menambah scope implementasi Sprint 01. Acuan data model Doc01/04; rekonsiliasi Doc38 belum final. Base /api/v1, bearer token, scope dari sesi server; tidak menerima actor/organization dari body. Tidak ada mock API.

## Cara membaca

CREATE menghasilkan draft/requested/pending sesuai domain; approval, activation dan publish adalah tindakan terpisah. Mutasi + audit + outbox atomik bila relevan. GET read-only; POST terminology/validate juga read-only. If-Match/ETag, 412/428 masih kandidat, baseline 409 belum diganti. Idempotency scope (org,actor,operation,key), replay identik, payload beda 409; global steward scope tersendiri belum final. Semua tanggal jadwal lokal, timestamp efektif UTC dan akhir interval eksklusif. PATCH allowlist adalah kandidat; absent/null belum freeze. Bukti privat tidak dipublikasikan. Semua kode EP # adalah indeks internal; evidence GAP. 

## Cakupan

| Kelompok | TR | Operasi | PRD |
|---|---|---:|---|
| [Organisasi dan izin](org.md) | TR-00-01 | 4 | FR-001/003; US-CORE-01/03 |
| [Lokasi dan poli](unit.md) | TR-00-02 | 6 | FR-003/069; US-CORE-05 |
| [Akun dan role](iam.md) | TR-00-03 | 6 | FR-002/069/074; US-CORE-02 |
| [SDM dan kewenangan](staff.md) | TR-00-04 | 6 | FR-002/069/074; US-CORE-04 |
| [Jadwal dan kalender](schedule.md) | TR-00-05 | 6 | FR-005/069; US-CORE-10 |
| [Monitoring integrasi](delivery.md) | TR-00-06 | 2 | FR-031/032/042/067/072/078/079 |
| [Katalog layanan](service.md) | TR-01M-01 | 5 | FR-003/016/025/074; US-CORE-06 |
| [Definisi observasi](observation.md) | TR-01M-02 | 3 | FR-003/032; US-CORE-07 |
| [Terminologi](terminology.md) | TR-01M-02 | 8 | FR-003/032; US-CORE-07 |
| [Impor](import.md) | TR-01M-07 | 5 | FR-031/032/042/078/079/082 |
| [Produk obat](drug.md) | TR-01M-03 | 5 | FR-003/037/020/032 |
| [Formularium](formulary.md) | TR-01M-04 | 4 | FR-020/038/074 |
| [Penjamin](payer.md) | TR-01M-06 | 5 | FR-027/064/067/079 |
| [Tarif](tariff.md) | TR-01M-05 | 4 | FR-025/026/065/077 |

## Batas dan gap freeze

- 60 response DTO terstruktur telah diusulkan; 2 route legacy delivery tetap blocked. DTO tidak final.
- 14 command body kini memiliki usulan reason wajib; bukti dan persetujuan tetap perlu review.
- Nested ingredients dan unitConversions merupakan kandidat dari Doc04, belum final; enum registry, role names dan response field dictionary perlu persetujuan.
- Login provisioning, profile history/detail, credential/schedule edit, approval privilege/exception, edit/deactivate payer/contract/observation, account suspension dan import upload belum dirinci sumber. Jangan mengarang operation ID; rekonsiliasi PRD 268 operasi.
- Monitoring delivery legacy diblokir freeze sampai Doc36/38/39 direkonsiliasi: delivery_item otoritas tunggal, exact revision ACK, fenced lease, ambiguous response. Tidak ada otoritas pengiriman kedua.
- Tujuh reuse tetap kanonik di Sprint 01; perubahan filter/DTO admin perlu keputusan terpisah. Tidak ada perubahan kontrak sprint.
- Acceptance adalah skenario, belum diuji. BPJS/FHIR mapping kandidat, bukan kepatuhan atau kontrak eksternal final.

OpenAPI: [mastering-extension.json](../../openapi/mastering-extension.json). Registry: [mastering-catalog.json](../../openapi/mastering-catalog.json).


## Pendetailan DTO dan contoh

[DTO, enum dan contoh JSON](dto-reference.md) melengkapi dokumentasi kelompok v0.2.0 (catatan gap lama pada kelompok adalah historis dan digantikan oleh proposal, bukan keputusan final). [Postman mastering](../../postman/mastering-extension.postman_collection.json): 60 request dan 518 saved responses; 2 legacy routes tidak dimasukkan. 7 reuse tetap pada collection Sprint 01.
