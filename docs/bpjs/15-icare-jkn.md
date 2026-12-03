# 15 — i-Care JKN — Authorized Clinical History Launch v0.1

## Scope dan sumber

DRAFT, 29 November 2026. Capability ICARE_FKTP/ICARE_FKRTL, nonaktif sampai kontrak dan UAT disetujui. Referensi historis sosialisasi BPJS 2023–2024: https://www.slideshare.net/slideshow/materi-sosialisasi-implementasi-icare-jknpdf/262664079 dan https://id.scribd.com/presentation/724891692/Materi-Sosialisasi-Implementasi-i-Care-JKN-di-FKTP-1 ; referensi operasional JAKSIMPUS https://jaksimpus.jakarta.go.id/panduan-penggunaan/kunjungan-bpjs . Materi sekunder mengindikasikan riwayat pelayanan dalam jangka tertentu, validasi kunjungan hari pelayanan, informed consent/disclaimer dan launch microsite. Aturan akses, periode riwayat, metode, schema dan host resmi terkini belum diperoleh. Tidak mengasumsikan semua faskes wajib.

## Katalog operasi kandidat

IC-01 POST /api/pcare/validate untuk FKTP; IC-02 POST /api/rs/validate untuk FKRTL (path relatif historis; base/service version harus dipastikan); IC-03 launch URL riwayat yang dikembalikan provider dalam konteks dokter; IC-04 failure/expired launch handling, request ulang sesuai izin; IC-05 audit akses lokal, bukan API pengambilan histori massal. Tidak ada scraping, bulk download, atau bypass disclaimer. Autentikasi outbound historis X-cons-id/X-timestamp/X-signature/user_key dan response decoding sesuai versi, lihat 03A. Jangan meneruskan consumer secret ke FE.

## Field-level candidate mapping

param: NIK atau nomor peserta sesuai kontrak (historis panjang 16 atau 13 karakter), ambil dari identitas terverifikasi CE-043/MPI, restricted; pertahankan nol awal, tidak pakai ID internal. kodedokter: kode dokter HFIS berdasarkan practitioner dan active privilege/mapping release (periksa apakah nama key sama pada kedua profil). Internal command candidate {encounterRef, purposeCode} dengan actor/practitioner/org dari session; server resolves patient, eligible service date, JKN contract, practitioner map and consent applicability. Provider request contoh parsial sintetis {"param":"SYNTHETIC_MEMBER","kodedokter":"SYNTH_DOCTOR"}; bukan wire fixture valid. Response historis URL launch/token di envelope; exact field path pending. Internal response: launchState READY/DENIED/UNKNOWN/EXPIRED, restricted one-time launch reference, expiresAt jika provider memberikan, auditCorrelation. Jangan menyatakan provider token single-use atau TTL tertentu tanpa dokumen resmi.

## Sequence dan kontrol disclosure

Dokter membuka Encounter yang sah → klik Lihat i-Care JKN → backend cek actor, privilege, org, patient/encounter, legal purpose, contract dan consent/policy → adapter validate FKTP/FKRTL → verifikasi business response dan HTTPS origin allowlist → tampilkan microsite melalui mekanisme resmi (redirect/new window/embed hanya jika diperbolehkan) → disclaimer/persetujuan provider sesuai mekanisme resmi → dokter meninjau riwayat → audit akses. Consent lokal CE-058 jika relevan, tidak dianggap menggantikan consent provider. Jangan menandai consent accepted tanpa bukti. Hindari URL/token di access log, telemetry, browser referrer, proxy cache dan analytics. No open redirect; response token treated as secret; no arbitrary URL supplied by user. If denied/timeout, show neutral status and continue local care. No automatic replay after expiry, require clinician action and reauthorization.

## Canonical reuse, ETL dan FHIR

Reuse CE-043 participant identifier, CE-049 encounter, CE-058 consent, CE-014 mapping, CE-243/244/246, restricted audit; CE-247 only if asynchronous delivery applicable, not force synchronous query into mutation queue. Do not persist returned history or scrape microsite by default. If doctor records relevant clinical fact, record provenance external/patient-reported/verified as appropriate with professional review, not import as authored local data. Audit grain actor+org+encounter+launch attempt, timestamp/outcome/policy version, no token/patient identifier in broad metrics. FHIR data disclosure separate from SATUSEHAT RME; no auto FHIR resource from viewing history. Source metadata and legal basis required if actual clinical fact reused.

## Acceptance and traceability

IC-U01 authorized doctor active encounter correct facility; 02 wrong tenant/patient denied; 03 expired encounter or nonapplicable date per contract; 04 inactive privilege/missing map; 05 patient refusal or missing required consent; 06 malicious external URL rejected; 07 token not in log; 08 provider denied/timeout without blocking clinical documentation; 09 no storage/bulk import; 10 FKTP and FKRTL route isolated. A05/B09/C06/C09 and Patient 360 candidate; FR-009/027/032/042/067/074/079 candidate trace, Doc38 CE-043/049/058/243/244/246, Doc39 FND/VIS/ENT, Doc40 owner review for launch operation, Doc41 no invented FHIR binding; EP PKP/TKK/PMKP candidate, official evidence pending. Tests not executed.
