# Konvensi kontrak bersama — Sprint 01

Status DRAFT, berlaku sebagai usulan review K01–K12. OpenAPI adalah sumber machine-readable; dokumen endpoint menjelaskan aturan yang belum dapat direpresentasikan schema. Tidak ada mock API.

## HTTP, keamanan dan scope

Base /api/v1; HTTPS ketika deployed (localhost hanya development). Bearer token; organisasi/actor dari server session, bukan body atau query. RBAC/ABAC per unit, role dan periode. 401 berarti identitas tidak sah; 403 berarti identitas sah tetapi tidak berhak; 404 dapat menyembunyikan object lintas scope. Jangan cache PHI (Cache-Control: no-store), jangan log token, NIK, nama atau query sensitif. Audit akses/mutasi dengan actor, scope, tindakan, versi, trace dan hasil yang aman; detail retention belum freeze.

## Format data

DTO camelCase, DB snake_case, error legacy field_errors/trace_id. ID UUID internal; timestamps UTC ISO 8601, local date YYYY-MM-DD menurut timezone klinik. Wajib berarti property harus ada; null hanya bila schema mengizinkan. Opsional bukan berarti boleh mengarang data. Fields server-owned ditolak pada input. Nested fields wajib hanya jika objek parent hadir. Cross-field rules yang ditulis di dokumen tetap wajib diuji walau belum dikodekan dalam OpenAPI.

## Success dan pagination

200 read/context, 201 create; envelope data dan meta.traceId. List data array; kosong adalah 200 []. nextCursor null berarti habis, cursor opaque; default limit, sort dan cursor expiry belum freeze. Reset cursor saat context/filter berubah. Hasil antar halaman pada data yang berubah tidak dijamin snapshot sampai kebijakan ditetapkan.

## Error

| HTTP | Baseline code | Tindakan FE |
|---|---|---|
| 401 | UNAUTHENTICATED | Login ulang, jangan otomatis replay mutasi dengan key baru |
| 403 | FORBIDDEN | Tampilkan penolakan, jangan mencoba bypass |
| 404 | NOT_FOUND | Tampilkan tidak tersedia, jangan membedakan tenant lain |
| 409 | CONFLICT atau kode spesifik | Review konflik; jangan auto-submit |
| 422 | VALIDATION_ERROR | Tampilkan field_errors; perbaiki input |
| 429 | RATE_LIMITED | Backoff; hormati Retry-After bila disediakan (belum freeze) |
| 503 | UNAVAILABLE | Retry terbatas sesuai jenis operasi; jangan klaim sukses |

Kode spesifik baru pada endpoint merupakan kandidat. Error envelope wajib code, message, field_errors, trace_id; jangan return stack trace atau PHI. 412/428 untuk If-Match masih usulan di dokumen 03; tidak dimasukkan karena sprint subset tidak mengubah aggregate dengan PATCH.

## Idempotency dan transaksi

P02/P03: key per aksi pengguna, scope (org,actor,operation,key), hash payload canonical (algoritma dan TTL belum freeze). Replay identik setelah commit mengembalikan hasil awal; payload berbeda 409 IDEMPOTENCY_CONFLICT. Concurrent replay tidak boleh membuat efek ganda; respons saat in-flight belum diputuskan. Jika timeout tidak diketahui hasilnya, ulangi key dan payload sama, jangan key baru. P03 lima record atomik; audit/outbox minimum menurut K10. Tidak ada delivery partner, mock atau integrasi live. Exact HTTP replay/status dan mekanisme expiry perlu disetujui.

## Freeze dan perubahan

Analis/FE/BE menyetujui enum, schema, masking, status, error code, permission, evidence, dan keputusan pada 29 Nov. Perubahan setelah freeze harus direview dan OpenAPI/Postman/Markdown diperbarui bersama. Dokumen ini tidak menggantikan PRD atau model kanonik. Semua acceptance adalah skenario, bukan hasil uji.
