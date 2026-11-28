# Portal API Reference — HOLISTIK

Status: draft, read-only. Portal tidak menjalankan API dan tidak mengirim spesifikasi ke validator eksternal. Hanya file pada allowlist build yang diterbitkan. Swagger UI 5.36.0 diambil pada build dan dilayani lokal, bukan CDN runtime.

## Preview lokal

Node.js 22 dan Python 3 diperlukan. Jalankan dari root repository:

```sh
npm install --prefix .cache/swagger --no-package-lock --ignore-scripts --no-audit --no-fund swagger-ui-dist@5.36.0
node scripts/check-contract.mjs
node scripts/build-portal.mjs
node scripts/check-portal.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Buka http://127.0.0.1:8080/. Jangan buka index.html langsung dengan file:// karena fetch JSON memerlukan HTTP.

## Pilih domain API

Dropdown menyediakan delapan kontrak terpisah: Sprint 01, Mastering, Patient & MPI, Visit, Assessment, Clinical, Referral, Pharmacy. Pilihan domain mengubah spesifikasi, jumlah endpoint aktual dan tautan unduhan OpenAPI/Postman. URL `?domain=referral-extension` dapat dibagikan; nilai tidak dikenal kembali ke baseline. Kontrak tidak digabung untuk menghindari konflik operationId atau schema. Hanya delapan pasangan artefak dan environment lokal dalam allowlist yang disalin; Markdown internal tidak diterbitkan oleh Pages.

## Preview PR

Workflow membangun artifact holistik-portal-preview pada pull request. Unduh dari Actions, ekstrak, lalu jalankan server lokal pada direktori tersebut. Tidak melakukan deployment dari PR.

## Publikasi setelah review

1. Review PR #1, termasuk izin publikasi kontrak dan keputusan draft.
2. Administrator buka Settings > Pages > Build and deployment > Source > GitHub Actions.
3. Merge PR setelah persetujuan. Workflow API documentation portal akan berjalan di main. Bila perlu jalankan workflow_dispatch pada main.
4. Verifikasi deploy job sukses dan buka URL dari output deployment. Target konvensional: https://bofandra.github.io/holistik-api/ (belum aktif sampai deploy sukses).
5. Buka endpoint GET /patients dan POST /registrations; pilih setiap domain termasuk Referral dan cocokkan tautan unduhan; pastikan schema, sample, filter, dan tautan download berfungsi serta tombol Try it out tidak tersedia.

Referensi resmi: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

## Batasan

Portal bukan Postman public workspace, bukan mock server, bukan bukti backend berjalan. Kontrak tetap draft sampai disetujui. Validasi CI adalah pemeriksaan statis; browser test dan smoke test URL publik perlu dilakukan setelah deployment. Versi Swagger UI dipin; perubahan dependency harus direview. Jangan menaruh data pasien, token, endpoint internal atau dokumen privat pada repository publik.
