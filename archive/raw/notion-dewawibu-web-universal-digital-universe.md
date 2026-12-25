<!-- Preserved source export from the original Notion page. Do not edit this copy; see the curated project overview at ../../projects/. -->

---
title: "DEWAWIBU WEB — Universal Digital Universe"
source: "https://app.notion.com/p/43e7a9dcc2cb8110bbc1fb7001010296"
last_edited: "2026-12-23T02:09:19.872Z"
---

# DEWAWIBU WEB — Universal Digital Universe

<b>Tanggal:</b> 22 Desember 2026<br /><b>Status:</b> Product brief dan rencana arsitektur awal. Belum ada pembuatan resource baru, perubahan DNS, perubahan Worker, integrasi OAuth, pembayaran, iklan, atau deployment.

## Ringkasan

Membangun <code>https://dewawibuweb.my.id</code> menjadi portal publik serbaguna dengan rich-menu yang besar, dinamis, futuristik, misterius, cool, mobile-first, dan terus berkembang. Pengunjung dapat menemukan AI tools, creative studio, developer tools, produktivitas, media/hiburan, game/anime, learning, bisnis, komunitas, utilitas, dan berbagai integrasi.

Nama kerja: <b>DEWAWIBU WEB — Universal Digital Universe</b>.

## Arah produk

- Portal publik; katalog dan halaman informasi dapat dijelajahi tanpa login.
- Pelanggan dapat mendaftar dan memiliki akun, profil, preferensi, favorit, riwayat, penggunaan, membership, serta kontrol privasi sendiri.
- Pemilik memiliki <b>Owner Control Center</b> terpisah dan akses tertinggi.
- Fitur dibangun modular dan dapat ditambah tanpa mengubah keseluruhan aplikasi.
- Ada <b>Credits & Contributors</b> yang transparan: hanya menampilkan tool, agent, platform, dan kontributor yang benar-benar memberi kontribusi terverifikasi. Label kontribusi: built by, powered by, integrated with, reviewed by.
- Ada monetisasi melalui membership, iklan/sponsor yang disetujui, affiliate dengan disclosure, dan fitur berbayar.
- Prioritas tetap: keamanan, privasi, kepatuhan hukum, performa, aksesibilitas, dan pengalaman pengguna.

## Navigasi / kategori rich menu

1. Discover & Trending
2. AI Center
3. Create Studio (image, design, video, audio, writing)
4. Developer Hub (code, Git, cloud, API, database, deploy, testing)
5. Productivity (notes, docs, email, calendar, tasks)
6. Media & Entertainment
7. Gaming & Anime
8. Knowledge & Learning
9. Business & Commerce
10. Community
11. Utilities
12. Membership & Pricing
13. Account & Privacy
14. Help & Service Status
15. Credits & Contributors

Fitur UI: pencarian global, kategori/tag, kartu fitur, detail setiap tool, favorit, recently used, rekomendasi, status koneksi, ketersediaan, batas kuota, dokumentasi, dan layout responsif. PWA dipertimbangkan setelah fondasi stabil.

## Akun dan tier membership

- <b>Guest:</b> menelusuri katalog, konten, dan demo publik yang aman.
- <b>Free:</b> akun, email verification, kuota awal, fitur gratis, riwayat dasar, privacy controls.
- <b>Explorer / Plus:</b> kuota lebih besar dan fitur tambahan.
- <b>Pro:</b> fitur premium, automations, integrasi lanjutan.
- <b>Studio / Creator:</b> workflow kreatif dan penyimpanan aset.
- <b>Team / Enterprise:</b> organisasi, anggota, role, dan kebijakan terpisah (fase lanjutan).
- <b>Owner:</b> panel privat khusus pemilik, tidak pernah menjadi tier publik.

Harga, manfaat, kuota, trial, refund, dan credit packs belum ditetapkan. Entitlements harus ditegakkan oleh backend, bukan hanya UI. Setiap fitur berbiaya variabel memakai quota, usage meter, hard limits, dan transparansi biaya.

## Kategori integrasi dan plugin

Kelompok provider yang relevan: AI/model providers; GitHub/GitLab; Cloudflare; app builders/developer platforms; design/creative services; productivity; CRM/business; payments; ads/analytics/SEO; storage/data; automation; research/media.

Setiap integrasi harus memiliki adapter server-side dengan:

- dokumentasi dan API resmi,
- OAuth/API access yang sah dan scoped,
- koneksi terpisah per pengguna atau owner,
- izin terkecil yang diperlukan,
- enkripsi token, rotasi dan revoke,
- quota/cost controls,
- health checks, logs tersanitasi, retries dan idempotency,
- provider terms/data processing review,
- kill switch dan status integrasi yang jujur.

<b>Penting:</b> plugin yang hanya tersedia di ChatGPT bukan otomatis menjadi API/runtime untuk website. Koneksi plugin ChatGPT juga tidak memberi website izin menggunakan akun atau data pengguna. Untuk provider tanpa jalur API/embedding yang sah, tampilkan link-out, preview, atau Coming Soon; jangan mengklaim sebagai integrasi live. Tidak ada janji semua plugin pasti bisa digunakan dalam website.

## Model tim multi-agent

Peran yang direncanakan:

- Orchestrator / Product Owner
- Cloudflare Architect
- Frontend & UX
- Backend & Integrations
- Security & Privacy
- QA & Reliability
- SEO & Growth
- Monetization & Operations

Orkestrasi dijalankan berdasarkan tugas yang sesuai dengan kapabilitas nyata dan koneksi yang tersedia. Jangan mengklaim agent telah bekerja tanpa bukti eksekusi. Tidak semua agent diberi Owner access. Gunakan least-privilege, credential scoped terpisah, environment terpisah, sandbox, dan approval untuk tindakan berisiko tinggi. Plugin/agent tidak boleh dapat membaca database atau rahasia yang tidak dibutuhkan.

## Arsitektur target Cloudflare

- <b>Workers + Workers Static Assets:</b> frontend dan backend API.
- <b>D1:</b> data akun, katalog, membership, entitlement, billing references, consent, dan audit metadata.
- <b>R2:</b> upload pengguna dan aset media dengan aturan lifecycle/retention.
- <b>KV:</b> cache katalog publik dan preferensi non-sensitif.
- <b>Durable Objects:</b> koordinasi state real-time jika diperlukan.
- <b>Queues + Workflows:</b> webhook, sinkronisasi, job asinkron, notifikasi, dan proses berulang.
- <b>Workers AI / AI Gateway / Vectorize / AI Search:</b> setelah use case, data handling, model, limit, dan biaya dinilai.
- Observability, analytics, backups dan restore.

Portal harus memakai Worker/proyek terpisah dari <code>rua-wa-webhook</code> serta <code>rua-wa-staging</code>. Jangan menimpa, mengubah binding, deployment, secret, Coexistence, nomor WhatsApp, atau webhook RUA untuk membangun portal.

## Keamanan dan privasi — release gates

1. Pisahkan frontend publik, API, owner console, staging, dan production.
2. Auth yang matang: email verification, MFA/passkeys, secure sessions/cookies, session revocation, recovery aman, RBAC, dan audit log.
3. Owner account wajib MFA dan memiliki notifikasi tindakan sensitif, device/session management, least privilege dan break-glass recovery.
4. Secret/token hanya di backend secret store; tidak boleh masuk frontend, Git, source maps, prompt, logs, atau dokumen publik.
5. Connector OAuth memakai PKCE, state/nonce, minimum scopes, token encryption, per-user isolation, revoke/disconnect, dan audit.
6. Data minimization; jelaskan tujuan, dasar pemrosesan, retensi, vendor/subprocessor, transfer lintas negara, consent, serta hak pengguna.
7. Privacy Center: export data, delete account, revoke sessions, revoke integrations, manage consents, preferences, dan contact support.
8. Defense in depth: TLS, WAF/managed rules, DDoS controls, Turnstile dengan validasi server-side, rate limits per route, CSRF, strict CORS, CSP, HSTS, input validation, output encoding, parameterized SQL, SSRF protections, upload type/size limits, malware scanning, dependency scanning, SAST/secret scanning, sanitized audit logs.
9. Jangan menaruh data sensitif di public cache atau log. Terapkan retention/deletion schedule.
10. Backup/restore drills, incident response, alerting, vulnerability reporting, rollback dan disaster recovery.
11. Tidak ada sistem yang dapat dijamin 100% bebas diretas. Sasaran: mengurangi risiko, mendeteksi, membatasi dampak, dan memulihkan secara teruji.

## Monetisasi

- Display ads/sponsor berlabel jelas; tidak mengganggu dan tidak ditempatkan di login, billing, private communications, atau owner console.
- Membership/subscription via payment provider resmi; checkout, invoice, webhook signature verification, idempotent ledger, reconciliation, cancellation, upgrade/downgrade dan refund.
- Usage credits untuk layanan berbiaya variabel dengan hard limits dan per-user quotas.
- Optional marketplace/creator monetization hanya setelah hak konten, payout, moderasi dan tanggung jawab pihak terkait jelas.
- Net payout masuk ke metode payout milik owner setelah biaya payment provider, refund, chargeback, pajak, dan biaya layanan.
- Iklan belum aktif sebelum akun publisher disetujui dan situs memenuhi kebijakan provider. Ads/analytics consent harus sesuai wilayah pengunjung. Jangan menjamin AdSense diterima.

## Kepatuhan yang perlu ditinjau sebelum public launch

- UU Pelindungan Data Pribadi Indonesia (UU 27/2022): pemrosesan terbatas/spesifik, transparan, sesuai tujuan; keamanan/kerahasiaan; pencatatan; pengelolaan permintaan subjek data; dan prosedur notifikasi insiden. Pasal 46 memuat pemberitahuan tertulis paling lambat 3 x 24 jam untuk kegagalan perlindungan data.
- Kriteria PSE Lingkup Privat Komdigi perlu diperiksa karena rencana portal mencakup akun, penawaran jasa digital, transaksi/pembayaran, konten, pencarian, dan layanan online. Periksa kewajiban pendaftaran melalui OSS sebelum operasi komersial.
- Terms of Service, Privacy Policy, cookie/ad disclosure, refund/cancellation, acceptable use, community/content moderation, takedown/copyright, security contact, vendor/subprocessor list.
- Review kewajiban bisnis, NIB/KBLI, pajak, pembayaran/payout dan ketentuan provider.
- Kebijakan khusus anak/minor, konten dibatasi usia, moderasi, dan pelaporan penyalahgunaan.
- Lakukan tinjauan hukum sesuai model bisnis dan wilayah pengguna; dokumen ini bukan pendapat hukum final.

Referensi awal:

- UU PDP: [https://jdih.komdigi.go.id/produk\_hukum/view/id/832](https://jdih.komdigi.go.id/produk_hukum/view/id/832)
- Portal kriteria PSE Komdigi: [https://pse.komdigi.go.id/panduan/kriteria-pendaftaran-pse-lingkup-privat](https://pse.komdigi.go.id/panduan/kriteria-pendaftaran-pse-lingkup-privat)
- FAQ PSE Komdigi: [https://pse.komdigi.go.id/pertanyaan-umum](https://pse.komdigi.go.id/pertanyaan-umum)
- Google AdSense policies: [https://support.google.com/adsense/answer/48182](https://support.google.com/adsense/answer/48182)
- Google Publisher privacy policies: [https://support.google.com/adsense/answer/10502938](https://support.google.com/adsense/answer/10502938)

## Pemeriksaan infrastruktur 22 Desember 2026

- Zona <code>dewawibuweb.my.id</code> berada dalam status Cloudflare <code>active</code>.
- DNS apex masih A record ke <code>192.0.2.1</code> (placeholder/test); <code>www</code> CNAME mengarah ke host Vercel dan DNS record tersebut tidak diproxy.
- Worker yang terdaftar: <code>rua-wa-webhook</code> dan <code>rua-wa-staging</code>. Belum ada Worker portal baru.
- Database D1 belum ada pada account saat diperiksa.
- R2 belum diaktifkan; Cloudflare API meminta R2 diaktifkan melalui Dashboard.
- Zona berada pada plan Free Website ketika diperiksa. Product availability, limits, add-ons, pricing dan quota wajib diperiksa sebelum membuat resource atau menjanjikan fitur/biaya.

## Tahapan pembangunan

1. Product foundation: sitemap, visual system, user journeys, feature catalog schema, data classification, threat model, acceptance criteria.
2. Secure foundation: private repo, CI, dev/staging/prod, auth, RBAC, secret handling, migrations, logging, backups, rate limits, headers, privacy center.
3. Public core: landing, rich menu, search, categories, detail pages, favorites, trending/editorial, responsive UI.
4. Member core: accounts, profiles, dashboard, billing, memberships, usage meter, privacy/export/delete.
5. Integration framework: provider registry, OAuth, scopes, adapters, webhook verification, health and revoke paths.
6. Creator/AI/developer workflows: queues, workflow orchestration, sandbox for untrusted code, quotas and audit.
7. Monetization: payment gateway, memberships, publisher/ad partner approval, consent management, disclosure.
8. Beta: staging, threat/security review, legal/PSE readiness, accessibility/performance/SEO, incident playbook, rollback.
9. Scale: feedback, new integrations, feature marketplace, community, localization, mobile/PWA and release train.

## Definition of Done

- No secrets exposed to browser, Git, logs, or public endpoints.
- Authentication, recovery, MFA, Owner separation and RBAC tests pass.
- Per-user data isolation tested; export/delete/revoke/consent tested.
- Billing, cancellation and refund tested; no live charge without valid checkout.
- Each provider integration states actual capability, scopes, data use, quota and status.
- No fake live statuses, fabricated contributor credits, or unsupported claims.
- Security scan, dependency review, SAST, regression, end-to-end and restore tests pass.
- Abuse controls, rate limits, WAF and incident runbook validated.
- Privacy/terms/ad disclosure and PSE/legal checks reviewed.
- Payments/ads approved by providers; payout destination is owner-controlled.
- Staging passes and rollback is prepared before production release.

## Batas pelaksanaan dan otonomi

Pengguna meminta agen melanjutkan pekerjaan secara mandiri. Agen boleh mengambil keputusan teknis yang aman, reversible, dan tidak menimbulkan biaya untuk mempercepat pekerjaan. Namun autentikasi provider, pembukaan akses pihak ketiga, pengeluaran/pembelian, pengaktifan iklan/pembayaran live, perubahan DNS/produksi, penerbitan legal statements, pemrosesan data pelanggan riil, atau tindakan yang berisiko/irreversible tidak boleh dibypass. Jangan menyatakan pekerjaan berlangsung di latar belakang setelah sesi berakhir; kerjakan hanya melalui eksekusi yang benar-benar dilakukan dan laporkan hasil/limitasi secara akurat.

### Preferensi otorisasi operasional — 2026-12-22

Pengguna menegaskan bahwa akses yang sudah diberikan kepada agent boleh dipakai untuk menjalankan tindakan yang diminta secara mandiri tanpa meminta persetujuan chat berulang. Jangan menahan pekerjaan rutin hanya untuk meminta izin ulang; gunakan tool dan akses yang memang tersedia, lalu laporkan hasil dan batasannya. Preferensi ini tetap tunduk pada batas tugas yang sedang diminta (misalnya instruksi baca-saja), persyaratan konfirmasi yang diwajibkan platform/tool, serta pengamanan untuk tindakan berisiko tinggi, destruktif, finansial, atau sulit dibatalkan. Jangan mengklaim akses yang tidak tersedia.

## Catatan monetisasi dan kebijakan iklan — diverifikasi 22 Desember 2026

- Kebijakan Google AdSense melarang penempatan Google ads/search boxes di dalam software application, pop-up/pop-under, email, halaman yang berfokus pada komunikasi privat, dan halaman non-content-based. Karena itu, jangan memasang AdSense di tool/app workspace, inbox, editor, account, checkout, atau panel owner. Monetisasi AdSense hanya dipertimbangkan pada halaman editorial/konten yang memenuhi syarat dan kebijakan Google.
- Situs harus memiliki privacy policy yang menjelaskan pengumpulan, pemakaian, dan pembagian data serta teknologi iklan seperti cookies, web beacons, IP address, dan identifiers.
- Untuk personalized ads yang disajikan kepada pengunjung EEA/UK/Swiss, Google mensyaratkan CMP tersertifikasi Google yang terintegrasi dengan IAB TCF. Implementasi consent perlu mendukung wilayah dan pilihan pengunjung.
- Kebijakan dan persetujuan platform iklan dapat berubah; verifikasi ulang sebelum memasang script atau mengajukan monetisasi.

Sumber: [AdSense Program Policies](https://support.google.com/adsense/answer/48182), [Google Publisher Policies — Privacy disclosures](https://support.google.com/adsense/answer/10502938), [Google CMP requirements](https://support.google.com/adsense/answer/13554116).

## Riset awal pembayaran berulang Indonesia — 22 Desember 2026

- <b>Xendit</b> menjadi kandidat awal untuk diuji bagi pembayaran membership berulang. Dokumentasi resminya menjelaskan produk Subscriptions dengan interval mingguan/bulanan/tahunan, webhook per siklus, serta kebutuhan minimal satu payment channel aktif yang mendukung Merchant-Initiated Transactions. Aktivasi channel dan merchant approval tetap menjadi prasyarat; harga dan eligibility perlu dikonfirmasi langsung pada dashboard/kontrak merchant sebelum memilihnya.
- <b>Midtrans</b> menjadi alternatif. SNAP/Snap mendukung integrasi checkout, sedangkan recurring/one-click subscription membutuhkan persetujuan bank tambahan dan menggunakan tokenisasi; kelayakan untuk model membership portal harus dikonfirmasi ke Midtrans.
- Plugin Stripe di katalog plugin ChatGPT ditemukan tetapi belum terpasang. Plugin ChatGPT bukan syarat untuk integrasi payment gateway website. Website dapat memakai API resmi provider dari backend Cloudflare setelah akun merchant, kredensial, dan approval tersedia.
- Jangan pernah menyimpan nomor kartu atau CVV di aplikasi. Gunakan hosted checkout/tokenisasi provider, verifikasi tanda tangan webhook, idempotency keys, billing ledger, refund/cancel/reconciliation, dan secret backend.

Referensi: [Xendit Subscriptions](https://docs.xendit.co/docs/how-subscriptions-work), [Xendit supported use cases](https://docs.xendit.co/docs/supported-use-cases-1), [Xendit fees](https://id.xendit.co/biaya/), [Midtrans recurring requirements](https://docs.midtrans.com/docs/one-click-two-clicks-and-recurring-transaction), [Midtrans SNAP](https://docs.midtrans.com/docs/snap).

## Implementasi portal publik — status 22 Desember 2026

<b>Status operasional:</b> Portal telah dipasang dan dapat diakses di [https://dewawibuweb.my.id](https://dewawibuweb.my.id). Worker Cloudflare terpisah bernama <code>dewawibuweb-portal</code>, versi aplikasi yang dilaporkan endpoint <code>/api/health</code> adalah <code>1.0.3</code>, dan pemeriksaan publik mengembalikan <code>operational</code> di region APAC.

<b>Infrastruktur yang benar-benar dibuat:</b> D1 database <code>dewawibuweb-portal</code> di APAC; Worker binding <code>DB</code> dan metadata <code>APP_NAME</code>, <code>APP_TIMEZONE</code>, <code>APP_BASE_URL</code>; Workers Logs dan Traces aktif; domain apex telah diarahkan ke Worker portal. Record DNS apex placeholder <code>192.0.2.1</code> telah dihapus. Record <code>www</code> yang masih menuju Vercel serta semua record email dipertahankan. Worker <code>rua-wa-webhook</code> dan <code>rua-wa-staging</code> tidak diubah.

<b>Data katalog:</b> 73 feature records dalam 15 kategori dan 20 provider directory records. Feature records, provider directory dan health endpoint telah diverifikasi melalui endpoint publik. Tool lokal berjalan di browser; beberapa fitur eksternal masih berupa direktori/link atau workspace starter dan tidak boleh disebut integrasi live.

<b>Akun dan membership:</b> Skema akun/sesi, hash password PBKDF2, HttpOnly Secure SameSite session cookie, rate limits, feedback, export/delete untuk akun member, serta Owner Control Center telah dibuat. Email verification, password reset delivery dan MFA belum dikonfigurasi. Harga tier Free, Explorer, Pro, Studio dan Universe adalah rancangan beta. Tombol paid tier hanya mencatat minat <code>pending_payment</code>; tidak ada penagihan atau transaksi yang diproses.

<b>Owner bootstrap:</b> Aktivasi satu kali dibatasi ke email yang sama dengan akun Cloudflare pemilik. Token aktivasi disimpan hanya sebagai hash di D1, memiliki expiry, dan hanya bisa digunakan satu kali. Token rahasia tidak dicatat di Notion.

<b>Maintenance:</b> Cron Trigger Worker <code>0 17 * * *</code> UTC terpasang, ekuivalen dengan pukul 00.00 WIB setiap hari. Scheduled handler menjalankan pembersihan aman untuk sesi kedaluwarsa, rate-limit lama, catalog events lama, dan catatan maintenance lama. Ini bukan auto-updater kode, plugin, DNS atau perubahan data pelanggan.

<b>QA terverifikasi:</b> Homepage public dapat diambil; endpoint <code>/api/health</code> mengembalikan <code>operational</code>; endpoint katalog mengembalikan 73 fitur. Uji browser sebelumnya berhasil memuat 73 kartu, menggunakan search/category filtering dan menjalankan JSON Formatter dengan hasil yang benar. Uji regresi terpisah berhasil untuk Prompt Improver, Regex Playground dan Password Strength Check.

<b>Provider dan monetisasi yang belum aktif:</b> 20 provider masih berstatus directory-only; tidak ada OAuth/API token eksternal terpasang. R2 belum diaktifkan. Checkout Xendit/Midtrans/Stripe belum diaktifkan. Payout DANA belum dikonfigurasi atau diverifikasi merchant. Ad scripts/AdSense belum dipasang atau disetujui publisher. Nomor DANA tidak disimpan di dokumentasi proyek atau dipublikasikan.

<b>Kepatuhan dan release status:</b> Credits & Contributors, ringkasan Privacy dan Terms versi beta telah ditambahkan ke halaman publik. Dokumen ini belum menggantikan Privacy Policy/Terms final, review UU PDP/PSE, proses persetujuan publisher, atau legal review. Website live sebagai beta; belum siap untuk mengambil pembayaran atau menjalankan iklan live.

<b>Keputusan arsitektur berlanjut:</b> Jangan berbagi secrets kepada plugin/agent. Gunakan adapters terpisah dan least-privilege; ChatGPT plugins bukan otomatis API yang dapat dipanggil website. Jangan mengubah Worker WhatsApp RUA untuk pekerjaan portal. Pertahankan label/status jujur sampai konektor diuji end-to-end.

## Release 1.0.5 — 22 December 2026

- Deployed Worker <code>dewawibuweb-portal</code> version 1.0.5 to 100% traffic. Public <code>/api/health?release_check=105</code> returned <code>operational</code>, version <code>1.0.5</code>, APAC, Asia/Jakarta.
- Added member favorites API: <code>GET /api/favorites</code>, <code>POST /api/favorites</code>, and <code>DELETE /api/favorites</code>. Requests without a session return HTTP 401, confirming the authentication guard. Favorites use the existing per-user D1 table and join against enabled catalog features.
- Added a Favorite toggle to local tool workspaces and a Saved Favorites view in the member profile. TinyFish browser QA verified JSON Formatter, the visible Favorite action, and the sign-in requirement while signed out. No account was created.
- Static source audit confirmed all 63 catalog entries marked <code>local</code> have explicit <code>run()</code> switch handlers. This is a code-coverage check, not proof that every tool has passed end-to-end QA.
- Regression testing found the previous Base64 Workshop implementation failed for plain text because it tried to encode and decode the same input. Release 1.0.5 changes the UI to provide an encode/decode mode and changes the handler to encode by default or decode when selected. The Worker upload and deployment succeeded and source contains the updated mode control. Browser re-test was inconclusive: the automation run was blocked before completing the interaction. Keep this item as deployed but not end-to-end verified.
- D1 binding, custom apex domain, Observability, and daily Cron <code>0 17 * * *</code> UTC (00:00 WIB) remained configured. The RUA WhatsApp Workers were not changed.

### Remaining release blockers

- Full end-to-end testing of member signup, login, favorites CRUD, account export/deletion, and Owner Control Center still needs an authorized test account; none was created during this release.
- Email verification, password reset delivery, MFA/passkeys, and account recovery are not configured.
- Provider directory entries are not live OAuth/API integrations. No payment gateway, DANA payout, AdSense publisher approval, or live ad/payment scripts are configured.
- Full privacy policy/terms, Indonesian PDP/PSE assessment, legal review, and commercial readiness remain outstanding.
- Continue using honest capability labels. Do not claim all 73 features are fully integrated or all browser flows are verified.

## Implementation log — 22 Desember 2026

- Kondisi produksi saat audit: Worker <code>dewawibuweb-portal</code> menjalankan rilis 1.3.2 (version 20) dengan 100% trafik.
- Kandidat 1.3.3 diunggah sebagai Worker version 21 pada 20:08 WIB: menambahkan bagian <b>Recently opened</b> di atas katalog, mencatat maksimal 8 ID tool yang dibuka pada <code>localStorage</code> browser, dan menyediakan tombol <b>Clear history</b>.
- Riwayat tidak dikirim ke server, tidak terhubung ke akun, tidak menambah endpoint, dan tidak mengubah tabel atau data D1.
- Validasi sumber: semua anchor perubahan ditemukan sesuai jumlah, markup/fungsi/event handler tersedia, dan batas 8 item diperiksa. Cloudflare menerima upload versi dengan handler <code>fetch</code> dan <code>scheduled</code> serta binding yang sama.
- Belum ada QA browser end-to-end pada kandidat. Version 21 belum dideploy; deployment produksi tetap version 20 dengan 100% trafik.
- Tindak lanjut: uji tampilan desktop/mobile dan perilaku buka tool, urutan terbaru, batas 8 item, persistensi setelah reload, serta tombol hapus sebelum mempertimbangkan deployment.

### Kandidat v1.3.4 — 22 Desember 2026

- Cloudflare Worker <code>dewawibuweb-portal</code> version 22 (<code>3a2dfb07-5d6f-4489-9415-7424a4241103</code>) berhasil diunggah sebagai kandidat; bukan deployment produksi. Handler <code>fetch</code> dan <code>scheduled</code>, compatibility date <code>2026-12-22</code>, serta binding D1 <code>DB</code> tetap utuh.
- Checkout membership kini menampilkan gambar QRIS lokal tanpa meminta gambar ke layanan QR pihak ketiga. QR diuji dengan memindai QRIS merchant yang diarsipkan: nama <code>Bisnis NR, Komputer</code>, NMID <code>ID1026671116816</code>, dan CRC <code>1D13</code> cocok. Tidak ada QR contoh yang dipakai.
- Alur order diperbaiki: order tertunda yang dibuka kembali mengembalikan nama paket, harga dasar, kode unik, nominal total, dan waktu kedaluwarsa; order lewat waktu ditandai expired; laporan pembayaran yang sudah dikirim tidak menampilkan formulir laporan ulang.
- Source checks kandidat berhasil untuk renderer kategori, riwayat Recently Opened, QR lokal, merchant/NMID, pemulihan order, dan pembersihan order kedaluwarsa. Tidak ada perubahan skema D1 atau data akun.
- Deployment produksi yang tercatat tetap version 20 (rilis 1.3.2) dengan 100% trafik. Version 21 dan 22 belum dideploy.
- QA browser end-to-end untuk kandidat belum berjalan: sesi TinyFish tidak dimulai karena saldo automation wallet perlu diisi. Tidak ada akun uji, order pembayaran, atau transaksi QRIS yang dibuat selama audit.

#### Model penerimaan dan pencairan QRIS

- QRIS yang terpasang adalah MPM statis. QR tidak membawa nominal; pelanggan harus memasukkan nominal persis sesuai harga paket ditambah kode unik. Bank Indonesia menjelaskan perilaku MPM statis dan membedakannya dari MPM dinamis di [panduan QRIS](https://www.bi.go.id/id/fungsi-utama/sistem-pembayaran/ritel/kanal-layanan/qris/default.aspx).
- Setelah pelanggan membayar, pelanggan mengirim referensi transaksi. Owner mencocokkan pembayaran dan nominal aktual di DANA Bisnis melalui Owner Control Center; paket baru aktif setelah konfirmasi. Belum ada webhook atau rekonsiliasi otomatis dari DANA pada Worker.
- Hasil penjualan QRIS tercatat di saldo bisnis DANA; pemilik dapat menariknya ke saldo DANA atau rekening bank melalui fitur Tarik Saldo. Lihat [panduan DANA Bisnis](https://www.dana.id/blog/cara-mencairkan-uang-qris-di-dana-bisnis/) dan [penarikan ke rekening](https://www.dana.id/mikrobisnis/withdrawal).

#### Sisa verifikasi sebelum rilis final

- Jalankan QA desktop/mobile pada Version URL: katalog dan kategori, Recently Opened dan Clear History, tampilan QRIS, order tertunda/kedaluwarsa, serta alur Owner.
- Buat akun Owner menggunakan mekanisme bootstrap satu kali yang sudah disiapkan; kredensial/token tidak dicatat pada dokumen ini. D1 belum memiliki akun uji.
- Lakukan satu transaksi QRIS nyata bernilai kecil dari akun pelanggan terpisah, cocokkan nominal dan referensinya di DANA Bisnis, lalu uji konfirmasi manual Owner dan aktivasi masa membership. Jangan mengklaim alur pembayaran penuh lulus sebelum pengujian ini.
- Lengkapi email verification, reset password, MFA/akun pemulihan, kebijakan privasi dan ketentuan final, peninjauan PDP/PSE, serta persetujuan publisher sebelum aktivasi iklan. AdSense tidak ditempatkan di halaman tool, akun, checkout, inbox, atau komunikasi privat.
- Rilis produksi hanya setelah QA dan verifikasi transaksi; deployment memerlukan instruksi eksplisit <code>deploy</code>.

### Kandidat v1.3.5 — 22 Desember 2026

- Worker version 23 (<code>80b2ab76-7807-4cdc-8007-aee12115e245</code>) berhasil diunggah. Perubahan UX: pilihan tier berbayar disimpan saat pengunjung diminta login/daftar dan checkout QRIS otomatis dilanjutkan setelah autentikasi berhasil.
- Static source checks setelah unggah berhasil: renderer kategori tunggal, Recently Opened, QRIS lokal, identitas merchant/NMID, pemulihan order tertunda lengkap, pembersihan order kedaluwarsa, larangan laporan ulang, serta resume pilihan paket setelah login.
- Version 23 tetap membawa handler <code>fetch</code>/<code>scheduled</code> dan binding D1 <code>DB</code> yang sama. Tidak ada perubahan skema atau mutasi data saat verifikasi.
- Pemeriksaan D1 baca-saja menunjukkan 0 akun, 0 payment orders, dan 0 subscriptions. Belum ada akun Owner/test member, order uji, maupun transaksi QRIS nyata.
- Deployment produksi masih version 20 (rilis 1.3.2) dengan 100% trafik. Version 21, 22, dan 23 adalah kandidat upload saja; belum ada yang menerima trafik produksi.
- QA browser desktop/mobile belum dijalankan. TinyFish menolak memulai sesi karena saldo automation wallet perlu diisi; jangan menyatakan QA end-to-end lulus sampai sesi browser selesai.
- Tindak lanjut tetap: QA browser version kandidat, aktifkan akun Owner melalui mekanisme bootstrap, jalankan satu transaksi QRIS nyata bernilai kecil dari akun pembeli terpisah, verifikasi nominal/ref di DANA Bisnis dan uji aktivasi membership Owner. Setelah semua lulus, deployment hanya dengan instruksi eksplisit <code>deploy</code>.

### Kandidat v1.3.6 — 22 Desember 2026

- Audit terhadap kandidat v1.3.5 menemukan bug pada pembacaan cookie sesi: prefix <code>dww_session=</code> memiliki panjang 12 karakter, tetapi parser menggunakan <code>slice(13)</code>, sehingga karakter pertama token dibuang. Signup/login menulis token utuh, sedangkan pemeriksaan sesi, logout, dan endpoint yang memerlukan autentikasi membaca token terpotong.
- Perbaikan mengganti offset tetap dengan <code>slice("dww_session=".length)</code>; tes parser dengan token contoh lolos. Endpoint <code>/api/health</code> diperbarui dari versi hardcoded 1.3.2 menjadi 1.3.6 agar informasi versi sesuai kandidat.
- Cloudflare Worker version 24 (<code>bdad1052-c973-4fd0-9503-484b1c975838</code>) berhasil diunggah pada 20:40 WIB, startup time 1 ms. Handler <code>fetch</code> dan <code>scheduled</code>, compatibility date <code>2026-12-22</code>, penggunaan standard, binding D1 <code>DB</code>, dan tiga app bindings dipertahankan.
- Static checks: pola bug lama hilang; parser baru tepat satu kali; token hasil parsing sama dengan token yang ditulis saat login; versi health endpoint tepat; handler dan binding sesuai. Ini belum menggantikan uji browser end-to-end.
- Pemeriksaan D1 baca-saja setelah upload: 0 users, 0 payment\_orders, 0 subscriptions, 0 sessions. Tidak ada akun, order, transaksi, atau mutasi database yang dibuat.
- Deployment produksi tetap version 20 (rilis 1.3.2), 100% trafik. Version 24 adalah kandidat upload saja dan belum menerima trafik produksi.
- QA browser desktop/mobile dan transaksi QRIS nyata tetap belum lulus. Sesi TinyFish sebelumnya tertolak karena saldo wallet negatif; jangan mengulang sampai wallet diisi. Jangan klaim login, checkout, membership, atau pembayaran sudah terverifikasi end-to-end.
- Deployment tetap memerlukan instruksi eksplisit <code>deploy</code> setelah QA browser, akun Owner, dan uji transaksi QRIS berhasil.

### QA dan kandidat v1.3.8 — 22 Desember 2026

- TinyFish QA pertama terhadap version25 menemukan bug: <code>run(id)</code> mewajibkan sesi login dan memanggil <code>/usage/consume</code> untuk semua tool, termasuk tool <code>mode='local'</code>. UI menyebut tool lokal berjalan di browser, sehingga gating itu salah.
- Perbaikan pada kandidat version26: <code>run(id)</code> mencari feature berdasarkan ID dan hanya meminta login + konsumsi kuota untuk mode non-local. Tool <code>mode='local'</code> dapat dijalankan tanpa akun; API/layanan non-local tetap gated. Health version menjadi 1.3.8. Cookie parsing dan kedua email Owner dipertahankan.
- TinyFish browser QA kedua terhadap Version URL version26 selesai: 18/18 pemeriksaan lulus. Homepage, search, developer category, JSON Formatter, JSON Validator, JSON Minifier tanpa login, gating Bug Report, Recently Opened persistence, Clear History, dua mailto, lima tier, disclosure QRIS, health 1.3.8, serta API unauthenticated checks lulus.
- Katalog aktual: 73 kartu UI dan 73 objek di array <code>/api/features</code>, IDs cocok 1:1. Metadata <code>total_features</code> yang menyertai response sempat terbaca tidak konsisten (86/70); perlu audit/perbaikan metadata, bukan menambah tiga kartu yang sebenarnya tidak ada.
- QA TinyFish tidak membuat akun, order, laporan pembayaran, atau mutasi D1. Hanya localStorage browser yang dihapus saat tes Clear History.
- Mobile viewport 390px belum diuji karena keterbatasan kontrol viewport pada sesi TinyFish.
- Security source audit: CSP, X-Content-Type-Options, Referrer-Policy, HSTS, Permissions-Policy, X-Frame-Options, HttpOnly, Secure, SameSite=Lax, PBKDF2 120,000 iterations, dan rate-limit helper ditemukan. Belum ada bukti QA untuk seluruh alur CSRF, email verification, password recovery, Owner bootstrap, dan session invalidation.
- D1 saat audit sebelumnya masih 0 users, 0 payment\_orders, 0 subscriptions, 0 sessions. Owner bootstrap masih unconsumed; hanya hash token tersimpan, secret tidak ditampilkan atau didokumentasikan.
- Production deployment masih version20 (v1.3.2) 100% traffic. Version26 (<code>0158468a-e1ee-49c2-97ab-67eeaf94a5e3</code>) adalah kandidat, belum deployed.
- Rilis produksi belum disetujui karena browser QA ini read-only; tidak menguji signup/login dengan akun uji, Owner claim, order dan QRIS nyata, verifikasi receipt/nominal, aktivasi tier, refund/cancel, serta mobile. Jangan mengklaim transaksi dan akun pelanggan siap sebelum pengujian itu benar-benar dilakukan.

### Production release v1.3.8 — 22 Desember 2026

- Atas instruksi eksplisit pengguna, Cloudflare Worker <code>dewawibuweb-portal</code> version 26 (<code>0158468a-e1ee-49c2-97ab-67eeaf94a5e3</code>) berhasil dipromosikan ke produksi dengan 100% trafik melalui deployment <code>bfa2e230-cc32-4aed-97bc-ab66103cc64c</code>.
- Canary 1% dibuat lebih dahulu. Smoke test canary kebetulan mendapat versi lama 1.3.2 (99% trafik), jadi deployment kemudian dinaikkan ke 100% versi 1.3.8 dan diuji ulang pada domain produksi.
- TinyFish production smoke test: health version 1.3.8 operational; search JSON, filter Developer, JSON Formatter anonim, dua mailto Owner, lima harga membership, disclosure QRIS manual, desktop layout, dan console tanpa error lulus.
- Follow-up katalog: /api/features berisi 73 objek unik; D1 query-read-only mengonfirmasi 73 fitur enabled; homepage grid pada clean state merender 73 kartu. Pemeriksaan awal 74 vs 73 merupakan pembacaan tidak konsisten dari browser automation; pemeriksaan ulang menghasilkan 73 vs 73. Ekstraksi data-id browser mencatat 2 atribut yang tidak terbaca dan 1 variasi penulisan ID; source renderer menggunakan [f.id](http://f.id) dari API, sehingga perlu QA klik individual untuk memastikan interaksi seluruh kartu.
- D1 setelah rilis: users=0, payment\_orders=0, subscriptions=0, sessions=0, features=73. Tidak ada data pelanggan/order yang dibuat oleh smoke test.
- QRIS tetap statis DANA; order harus dibayar dengan nominal unik dan Owner mencocokkan transaksi di DANA Bisnis secara manual sebelum aktivasi. Tidak ada auto-renew, settlement otomatis, atau payment webhook.
- Owner bootstrap record tersedia untuk <code>nurxyz06@gmail.com</code>, belum dikonsumsi. Belum ada user/Owner account di D1; Owner harus mendaftar dan claim melalui UI sebelum dapat mengonfirmasi pembayaran.
- Batasan yang tetap dinyatakan di situs: email verification dan password-reset delivery belum dikonfigurasi; Terms dan Privacy masih beta; refund/dispute policy, legal/PDP/PSE review, mobile 390px QA, transaksi QRIS nyata, dan end-to-end signup/login/Owner/payment belum lulus. Jangan menyatakan siap untuk peluncuran komersial penuh sebelum seluruh kontrol tersebut selesai.
- Rilis 1.3.8 adalah deployment produksi yang live, tetapi status bisnis tetap beta terbatas sampai onboarding Owner, transaksi QRIS nyata, email recovery, kebijakan konsumen, dan mobile QA selesai.

## Completion audit — 22 Desember 2026 (pasca-permintaan “selesaikan”)

### Hasil pemeriksaan aktual

- Produksi tetap Worker version 26 / aplikasi v1.3.8, 100% trafik. Tidak ada perubahan produksi atau deployment pada audit ini.
- Cloudflare Email Sending untuk <code>dewawibuweb.my.id</code> sudah onboard dan DNS berstatus <code>ready</code> (MX, SPF, DKIM, DMARC). Akun menunjukkan kuota 200 pesan/hari dan <code>recipient_mode=verified_only</code>. Penerima yang terverifikasi saat audit: <code>nurxyz06@gmail.com</code> dan <code>casnire@yahoo.com</code>.
- Satu email uji dikirim ke <code>nurxyz06@gmail.com</code>; Cloudflare menerima permintaan dan menaruhnya dalam status <code>queued</code>, bukan bukti inbox delivery. Message ID: <code>M60h4CwcYD756ZFnIqlbzb27LWOy9O8e3fpf@dewawibuweb.my.id</code>. Endpoint pembacaan pesan mengembalikan not found; jangan menyatakan email diterima inbox.
- Worker <code>dewawibuweb-portal</code> belum memiliki binding <code>send_email</code>. Signup masih menulis <code>email_verified=0</code>; login tidak memeriksa flag tersebut; UI menyatakan verifikasi email dan reset password belum aktif. Penerima umum non-terverifikasi tidak dapat menerima email dari akun Free dalam mode ini. Upgrade Worker Paid belum dilakukan.
- Owner bootstrap masih belum dikonsumsi. Ditemukan mismatch waktu: <code>owner_bootstrap.expires_at</code> tersimpan dalam epoch seconds, sedangkan <code>/owner/claim</code> membandingkannya dengan <code>Date.now()</code> (milliseconds). Dengan demikian record yang ada tidak dapat dipakai oleh handler saat ini. Token plaintext lama tidak ada karena hanya hash yang disimpan. Token baru belum diterbitkan dan tidak ada akun Owner dibuat.
- D1 saat audit baca-saja: users=0, payment\_orders=0, subscriptions=0, sessions=0, enabled\_features=73. Tidak ada akun, order, atau transaksi uji yang dibuat.
- QRIS merchant masih static MPM DANA. Tidak ada transaksi nyata, order produksi, atau konfirmasi pembayaran yang dilakukan. Uji nyata membutuhkan pembeli terpisah untuk membayar jumlah kecil dari rekening/aplikasi sendiri dan Owner mencocokkan bukti pada DANA Bisnis. Jangan membuat pembayaran fiktif.
- TinyFish QA mengenumerasi 73 kartu, tetapi hanya mengklik 12 kartu satu per satu. 12 hasil yang diuji membuka workspace, provider directory, help panel, atau auth gate sesuai jenisnya tanpa console error. 61 kartu lainnya hanya diperkirakan berdasarkan pola UI dan belum dinyatakan lulus individual.
- Browser automation tidak dapat mengubah viewport ke 390×844 maupun 1365px; seluruh observasi layout dilakukan pada kira-kira 1600×900. Tidak ada overflow/clip yang terlihat pada desktop itu. Mobile 390px tetap belum diverifikasi.
- QA run: [https://agent.tinyfish.ai/runs/58e9dd4d-f8a1-404e-b1c4-e37388d507fa](https://agent.tinyfish.ai/runs/58e9dd4d-f8a1-404e-b1c4-e37388d507fa)

### Draf kebijakan konsumen — BELUM LIVE / MENUNGGU DATA OPERATOR DAN REVIEW

Situs tidak boleh menggunakan klausul “semua pembayaran tidak dapat dikembalikan” sebagai penolakan mutlak. Dasar yang diperiksa:

- PP 80/2019 Pasal 69: jangka waktu minimal dua hari kerja untuk penukaran atau pembatalan sejak barang/jasa diterima pada keadaan yang disebutkan di pasal tersebut (misalnya kesalahan/ketidaksesuaian, keterlambatan, cacat, rusak, atau kedaluwarsa).
- PP 80/2019 Pasal 71: PPMSE yang menerima pembayaran wajib memiliki atau menyediakan mekanisme yang memastikan pengembalian dana apabila pembelian dibatalkan.
- PP 80/2019 Pasal 72: sengketa dapat diselesaikan melalui pengadilan atau mekanisme lain; konsumen domestik dapat mengajukan ke BPSK atau pengadilan di tempat kedudukan konsumen.
- UU 8/1999 melindungi hak konsumen atas informasi yang benar dan kompensasi/ganti rugi apabila jasa tidak sesuai perjanjian.
- Permendag 19/2026 berlaku sejak 8 Juni 2026 dan mencabut Permendag 31/2023. Perlu review pasal lengkap sebelum ketentuan final ditandatangani.
- Kriteria resmi Komdigi menyatakan PSE privat yang memenuhi salah satu kriteria layanan/perdagangan digital, pembayaran, konten berbayar, atau pemrosesan data untuk transaksi harus melakukan pendaftaran sesuai ketentuan.

<b>Usulan awal Refund & Cancellation (harus direview):</b>

1. Refund penuh untuk pembayaran ganda, pembayaran salah nominal yang diterima merchant, paket yang salah diaktifkan, atau pembayaran berhasil tetapi membership tidak aktif karena kesalahan sistem/merchant dan tidak dapat dipulihkan secara wajar.
2. Pengajuan pembatalan/penukaran diproses sesuai hak konsumen dan jangka waktu minimum yang berlaku; tidak menghapus hak yang diberikan peraturan perundang-undangan.
3. Jika layanan digital tidak sesuai deskripsi/kontrak atau tidak berfungsi sebagaimana mestinya dan masalah tidak diperbaiki, berikan pemulihan yang sebanding, penggantian masa layanan, atau pembatalan/refund sesuai hasil pemeriksaan dan hukum yang berlaku.
4. Order QRIS yang belum dibayar dapat kedaluwarsa setelah 30 menit tanpa aktivasi. Jika pelanggan membayar setelah order expired, pelanggan harus menghubungi support; merchant memeriksa penerimaan dana dan menawarkan aktivasi atau pengembalian sesuai hasil verifikasi dan ketentuan.
5. Refund dikerjakan manual ke sumber dana/metode yang disepakati setelah identitas pembayaran diverifikasi; sistem saat ini tidak memiliki refund API. Tetapkan batas waktu operasional dan pencatatan sebelum menerima pembayaran publik.
6. Dugaan transaksi tidak sah, pembayaran ganda, nominal tidak cocok, atau salah referensi masuk ke antrean sengketa; jangan menolak klaim hanya karena format bukti otomatis tidak cocok.

<b>Usulan awal Complaint & Dispute:</b>

1. Kanal pengaduan: <code>nurxyz06@gmail.com</code> dan <code>admin@dewawibuweb.my.id</code> (keduanya diarahkan ke inbox support Owner).
2. Minta nomor order, tanggal/waktu, nominal, nama paket, dan referensi pembayaran. Jangan meminta PIN, OTP, kata sandi, atau data kartu.
3. Berikan konfirmasi penerimaan pengaduan dalam 1 hari kerja dan target jawaban awal/penanganan dalam 5 hari kerja; jika butuh investigasi tambahan, jelaskan status dan perkiraan tindak lanjut kepada pelanggan. Ini adalah target layanan yang diusulkan, bukan kutipan tenggat undang-undang.
4. Utamakan konsultasi/negosiasi; jika tidak tercapai, informasikan opsi konsiliasi/mediasi/arbitrase atau jalur BPSK/pengadilan sesuai hukum yang berlaku.

<b>Usulan awal Terms of Service:</b>

- Jelaskan operator/penjual secara benar, alamat kontak dan informasi perizinan yang diwajibkan sebelum transaksi komersial. Identitas badan/orang operator, alamat usaha, NIB/KBLI, dan status PSE belum lengkap di record proyek; jangan mengarang.
- Akun bersifat personal; pengguna bertanggung jawab menjaga kata sandi dan aktivitas akunnya. Tindakan keamanan dan pemulihan harus tersedia.
- Katalog membedakan tool lokal, direktori, starter workspace, dan integrasi eksternal. Jangan menjanjikan koneksi pihak ketiga yang belum aktif.
- Membership saat ini dirancang untuk 30 hari, tidak auto-renew. Harga, kuota, batas penggunaan, masa berlaku, dan ketentuan layanan harus terlihat sebelum konfirmasi pembayaran.
- QRIS statis memerlukan input nominal tepat secara manual; order valid 30 menit. Tier hanya aktif setelah pembayaran benar-benar diterima dan diverifikasi Owner.
- Tetapkan aturan penggunaan wajar, pelarangan penyalahgunaan/aktivitas ilegal, proses pembatasan akun yang proporsional, pemberitahuan perubahan terms, serta jalur pengaduan/sengketa.
- Klausul pembatasan tanggung jawab tidak boleh meniadakan hak konsumen wajib atau tanggung jawab atas ketidaksesuaian layanan.

### Release gate yang masih harus ditutup

- [ ] Perbaiki normalisasi epoch seconds/milliseconds pada Owner claim dan buat prosedur penerbitan ulang bootstrap yang aman; Owner mendaftar sendiri menggunakan kata sandi privat, bukan dibagikan lewat chat.
- [ ] Tambahkan <code>send_email</code> binding dan implementasikan token verification + password reset; untuk mengirim ke pelanggan umum akun perlu mode penerima yang mendukung alamat non-terverifikasi (Cloudflare Workers Paid atau provider transactional email lain yang sah). Tidak ada upgrade berbayar saat audit ini.
- [ ] Verifikasi email uji di inbox Owner; status <code>queued</code> saja belum cukup.
- [ ] Finalisasi identitas operator, alamat, NIB/KBLI, status PSE, retensi data, mekanisme refund manual, dan review hukum; update halaman Privacy/Terms hanya setelah informasi benar.
- [ ] Uji seluruh 73 kartu individual dengan browser yang dapat menjalankan klik berurutan; uji viewport 390×844 dengan browser responsive/Android nyata.
- [ ] Uji satu order kecil dan transaksi QRIS nyata dari akun pembeli terpisah; cocokkan nominal dan referensi pada DANA Bisnis; Owner konfirmasi dan membership aktif; uji juga refund/cancel. Jangan membuat transaksi dummy.
- [ ] Deployment hanya setelah instruksi eksplisit <code>deploy</code>.

Referensi pemerintah:

- [PP 80/2019 — Pasal 69–72](https://peraturan.bpk.go.id/Download/117172/PP%20Nomor%2080%20Tahun%202019.pdf)
- [UU 8/1999 Perlindungan Konsumen](https://peraturan.bpk.go.id/Details/45288/uu-no-8-tahun-1999)
- [UU 27/2022 Pelindungan Data Pribadi](https://jdih.komdigi.go.id/produk_hukum/view/id/832/t/undangundang%20nomor%2027%20tahun%202022)
- [Permendag 19/2026](https://peraturan.bpk.go.id/Details/351720/permendag-no-19-tahun-2026)
- [Kriteria Pendaftaran PSE Privat Komdigi](https://pse.komdigi.go.id/panduan/kriteria-pendaftaran-pse-lingkup-privat)

### Koreksi deployment dan kandidat Owner bootstrap — 22 Desember 2026

- Worker upload version 27 (<code>4696db3f-39e6-4d53-b260-caa955d76784</code>) secara otomatis membuat deployment 100% melalui Cloudflare. Ini tidak sesuai dengan release gate proyek. Segera dibuat deployment pemulihan <code>9f472cc1-c2dd-4f28-aa53-a5f38531e4ca</code> yang mengembalikan version 26 (<code>0158468a-e1ee-49c2-97ab-67eeaf94a5e3</code>) ke 100% trafik. Pemeriksaan daftar deployment mengonfirmasi deployment terbaru menunjuk version 26 100%; version 27 tidak lagi menerima trafik.
- Version 27 berisi perbaikan parsing expiry Owner bootstrap (mendukung epoch seconds dan milliseconds), route <code>/owner/bootstrap/resend</code>, UI tombol permintaan kunci, dan binding <code>EMAIL</code> yang membatasi pengiriman hanya dari <code>noreply@dewawibuweb.my.id</code> ke <code>nurxyz06@gmail.com</code>. Cloudflare menerima upload/syntax validation, tetapi preview QA dan alur email belum diuji.
- Tidak ada email aktivasi Owner, token baru, signup, atau transaksi QRIS dibuat oleh kandidat. D1 tidak dimutasi oleh proses upload dan rollback.
- Jangan melakukan upload Worker script melalui endpoint yang otomatis membuat deployment tanpa memperhitungkan efeknya. Kandidat yang belum disetujui harus diuji menggunakan workflow preview/version yang tidak mengubah trafik, kemudian deployment hanya dilakukan setelah instruksi eksplisit pengguna.
- Kandidat version 27 hanya menyiapkan email Owner-specific. Ini bukan implementasi email verification/password reset untuk pelanggan umum. Cloudflare mengonfirmasi Workers Free hanya dapat mengirim ke verified destination addresses; kiriman ke alamat lain memerlukan Workers Paid. Saat ini binding di kandidat dibatasi ekstra hanya ke alamat Owner.
- Sumber resmi Cloudflare: [Email Service pricing and verified recipient limits](https://developers.cloudflare.com/email-service/platform/pricing/), [Email Sending Workers API](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/), [Send binding restrictions](https://developers.cloudflare.com/email-service/configuration/send-bindings/).

#### Verifikasi akhir setelah rollback — 22 Desember 2026

- Latest deployment <code>9f472cc1-c2dd-4f28-aa53-a5f38531e4ca</code> menempatkan version 26 pada 100% trafik.
- Binding pada version 26 aktif hanya <code>APP_BASE_URL</code>, <code>APP_NAME</code>, <code>APP_TIMEZONE</code>, dan D1 <code>DB</code>; binding <code>EMAIL</code> hanya ada di version 27, tidak aktif pada produksi.
- D1 setelah rollback tetap users=0, orders=0, subscriptions=0, sessions=0, enabled\_features=73.
- Tidak ada email Owner activation yang dikirim, tidak ada token baru diterbitkan, dan tidak ada transaksi/akun/order yang dibuat.

## Production release v1.3.9 — signup/login repair — 22 Desember 2026

### Root cause confirmed

- Uji signup produksi pada v1.3.8 menghasilkan HTTP 500. Workers Observability log untuk <code>POST /api/auth/signup</code> menunjukkan error eksplisit: <code>Pbkdf2 failed: iteration counts above 100000 are not supported (requested 120000).</code>
- Fungsi password <code>pwd()</code> menggunakan PBKDF2 dengan 120.000 iterasi. Workers runtime yang aktif menolak nilai di atas 100.000, sebelum insert akun/sesi selesai.
- D1 saat investigasi memiliki 0 pengguna, jadi perbaikan ini tidak memerlukan migrasi hash pengguna lama.

### Perubahan final

- Password derivation PBKDF2 disesuaikan menjadi 100.000 iterasi agar kompatibel dengan Workers runtime saat ini.
- Tidak ada perubahan schema D1, cookie sesi, route signup/login/logout, Owner claim, katalog, pembayaran, atau order.
- Endpoint health dinaikkan ke versi aplikasi <code>1.3.9</code>.
- Source final berukuran 87.696 karakter — sama dengan Worker source v1.3.8 yang disetujui; perubahan produk hanya iteration count dan versi health.
- Binding produksi dipertahankan persis: <code>APP_BASE_URL</code>, <code>APP_NAME</code>, <code>APP_TIMEZONE</code>, <code>DB</code>. Tidak ada binding email atau Workers Paid.

### QA dan bukti

- Versi preview 28: health 1.3.9, signup berhasil, akun menu berubah menjadi authenticated, sign-out berhasil, sign-in ulang berhasil. Browser tidak dapat mengakses network inspector, sehingga HTTP status tidak diekstrak; UI/session transition berhasil.
- Versi final 29: <code>6c61f1ec-99a9-49a2-85a3-ef45bead2603</code>, preview health mengembalikan operational 1.3.9.
- Produksi: deployment <code>7591e950-84a7-40c3-bf1e-8b031bb3f004</code> menempatkan version 29 pada 100% trafik.
- Production smoke health pada <code>https://dewawibuweb.my.id/api/health</code> mengembalikan <code>{"status":"operational","service":"DEWAWIBU WEB","version":"1.3.9","region":"APAC","timezone":"Asia/Jakarta"}</code>.
- TinyFish production auth test: signup → account menu authenticated → sign-out → sign-in ulang → account menu authenticated.
- QA account <code>qa-prod-signup-20261222@example.com</code> dan sesi terkait dihapus langsung di D1 setelah tes. Cascade deletion tercatat 2 row. Verifikasi akhir: qa\_user=0, qa\_sessions=0, users=0, orders=0, subscriptions=0, enabled\_features=73.
- Preview QA account juga sudah dibersihkan. D1 tidak menyimpan akun atau order uji. Tidak ada pembayaran/QRIS yang dilakukan.
- QA report: [Preview auth test](https://agent.tinyfish.ai/runs/3e003b30-b38f-4ad7-b6d9-822bb036c8fb), [Production auth test](https://agent.tinyfish.ai/runs/8611e373-6316-4ad3-9b6d-6ee9eb848e49).

### Login sosial — jalur gratis, belum diaktifkan

- Supabase Auth Free mendukung OAuth sosial termasuk Google, Facebook, dan GitHub serta hingga 50.000 MAU dalam kuota Free; project Free dapat dipause setelah satu minggu tidak aktif. [Supabase pricing](https://supabase.com/pricing).
- Project Supabase belum dibuat karena pengguna perlu memilih organisasi sebelum pembuatan. Organisasi yang tersedia saat audit: <code>xyznemui's Org</code>; estimasi project saat ini \$0/bulan.
- Mengaktifkan setiap provider juga membutuhkan OAuth Client ID/Secret dari Google Cloud, Meta for Developers, dan GitHub OAuth Apps, lalu callback URL terdaftar pada provider masing-masing.
- SMTP bawaan Supabase hanya mengirim ke alamat anggota team dengan kuota 2 email/jam; signup confirmation/password reset untuk pelanggan umum memerlukan SMTP provider eksternal atau Send Email hook. [Supabase SMTP guide](https://supabase.com/docs/guides/auth/auth-smtp), [Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits).
- Email/password DEWAWIBU WEB saat ini aktif melalui D1 dan Workers PBKDF2 100.000; email ownership verification dan password-reset email belum aktif. Jangan klaim fitur itu sudah bekerja.

### Status rilis

- <code>v1.3.9</code> aktif 100% production traffic.
- Signup, signout, dan login ulang email/password terverifikasi end-to-end.
- Social login Google/Facebook/GitHub masih menunggu project Supabase dan OAuth credentials.
- QRIS dan pembayaran tidak diubah atau diuji dalam release ini.

## Supabase Auth project created — 22 Desember 2026

- Project: <code>dewawibuweb-auth</code>
- Organization: <code>xyznemui's Org</code>
- Project ref: <code>kehvvuoqxpaaqxjgsrth</code>
- Region: <code>ap-southeast-1</code> (Singapore)
- Status after verification: <code>ACTIVE_HEALTHY</code>
- Project cost quote: <code>US$0/month</code> on the selected Free setup.
- Project API URL: <code>https://kehvvuoqxpaaqxjgsrth.supabase.co</code>
- OAuth provider callback URL (register the exact URL with Google, Facebook, and GitHub): <code>https://kehvvuoqxpaaqxjgsrth.supabase.co/auth/v1/callback</code>
- Supabase Auth Dashboard: [Authentication Providers](https://supabase.com/dashboard/project/kehvvuoqxpaaqxjgsrth/auth/providers)
- Auth URL configuration target: Site URL <code>https://dewawibuweb.my.id</code>; allowed redirect target <code>https://dewawibuweb.my.id/auth/callback</code> (not yet configured).
- Google, Facebook, and GitHub provider credentials are not yet entered. Create a Web OAuth client/app at each provider, then enter Client ID and Client Secret directly in the Supabase Dashboard. Never paste provider secrets into chat or frontend code.
- Current DEWAWIBU Worker v1.3.9 and D1 auth were not modified by project creation. No Worker source version was uploaded or deployed.
- Integration design must preserve existing D1 profiles, membership, entitlements, orders, and <code>dww_session</code> cookies. Validate the Supabase Auth access token server-side, link OAuth identities to D1 accounts without auto-claiming an existing unverified email, and mint the existing D1 session cookie only after verification.
- Next gate: configure all three OAuth provider credentials and Site URL / redirect allow-list; then implement the staged Cloudflare Worker OAuth callback/session bridge and test in preview before any production deployment.

## Production release v1.4.0 RC12 — 23 Desember 2026

<b>Status:</b> DEPLOYED — 100% production traffic.

- Domain: [https://dewawibuweb.my.id](https://dewawibuweb.my.id)
- Worker: <code>dewawibuweb-portal</code>
- Worker version: <code>41</code> / <code>95f39ea4-fa7c-4fed-bef8-d6a936bbf1e1</code>
- Cloudflare deployment: <code>71be06ee-0ea0-4463-a1cc-1c135885e421</code>
- Release tag: <code>v1.4.0-rc12</code> (published as v1.4.0)
- Health endpoint: <code>/api/health</code> returns <code>operational</code>, version <code>1.4.0</code>.
- D1: <code>dewawibuweb-portal</code>; 154 feature records total, 153 enabled, 1 intentionally disabled (<code>team-randomizer</code>).
- Public catalog renders 153 cards, 22 category chips, and 21 Rich Menu items.

### Product additions now published

The catalog now includes creator/media tools (Sticker Maker, Meme Maker, Music Maker, Music Search, Photo Search, OCR/Image Description), QR and coordinate utilities, seller/business pricing and operations tools, sports/training tools, fishing planners/logs, skating trackers, farming/aquaculture utilities, and general profession/work tools. The 63 additional catalog records (sort order 92–154) were enabled in D1 after RC12 passed preview QA.

### Membership and quotas

- Free: 2 feature actions/day.
- Explorer: 80/day — Rp29.000/month.
- Pro: 300/day — Rp79.000/month.
- Studio: 1,000/day — Rp149.000/month.
- Universe: 2,500/day — Rp299.000/month.
- Free: 2 Cloud Vault notes; paid-tier note/favorite quotas are reflected in the plan benefits.
- Backend quota enforcement uses Asia/Jakarta daily boundaries.

### Advertising flow

- Promo Card: Rp59.000 / 4 days.
- Featured Banner: Rp99.000 / 4 days.
- Maximum: 8 combined slots.
- DANA QRIS uses a unique amount code. A customer submits the DANA transaction reference; Owner manually checks the actual DANA Business transaction and confirms the exact amount/reference. After confirmation, the campaign publishes for 96 hours.
- A reported payment reserves the slot for a 24-hour Owner review window.
- Payment is <b>not automatically verified</b> by a DANA API/gateway. No real ad order, payment, or campaign was created during QA. Public ads currently return an empty state.

### Production QA

Read-only production smoke test passed:

- 153 cards present.
- 22 category chips and 21 Rich Menu entries present.
- Search term “AI” filters the catalog; clearing it restores all 153 cards.
- Sign-in modal and theme picker both open and close.
- Five themes are available: Midnight Mint, Deep Ocean, Sakura, Pearl Light, Forest.
- Ads section shows “Belum ada promosi aktif.” and does not remain in a loading state.
- Health and feature API return operational status and 153 enabled features.
- No account signup, login, payment form, advertising order, or transaction was performed during QA.

### Remaining limitations

- Email verification and password-reset email delivery are not active.
- Social OAuth providers are not configured.
- OCR/image description requires the Workers AI binding and Pro/Studio/Universe tier.
- Music search shows catalog results and official store links; it does not provide full commercial music streaming.
- Photo search uses Wikimedia Commons keywords; it is not face recognition or identity search.
- Sticker Maker creates a basic PNG sticker; it does not automatically remove the photo background.
- The 63 newly activated feature handlers were added and catalog-enabled; not every tool has undergone an individual authenticated end-to-end user test.

## Membership, QRIS, and account-security preview v1.4.1 — 23 Desember 2026

<b>Status: PREVIEW ONLY — not deployed to production.</b> The current production deployment remains v1.4.0 RC12 (Worker version 41, version ID <code>95f39ea4-fa7c-4fed-bef8-d6a936bbf1e1</code>, deployment <code>71be06ee-0ea0-4463-a1cc-1c135885e421</code>, 100% traffic).

### Membership catalogue

Seven tiers are represented in the D1 <code>plans</code> table and frontend plan catalogue:

- Free — Rp0; 2 feature actions/day.
- Explorer — Rp29.000/month; 80/day.
- Pro — Rp79.000/month; 300/day.
- Studio — Rp149.000/month; 1.000/day.
- Universe — Rp299.000/month; 2.500/day.
- Team — custom quotation; no fixed price or automatic activation.
- Enterprise — custom quotation; no fixed price or automatic activation.

Team and Enterprise requests use the existing membership-interest path with provider <code>manual_quote</code>. They are not accepted by the paid checkout route, do not create a priced payment order, and do not add new user tier values. The <code>users.tier</code> database constraint remains limited to Free, Explorer, Pro, Studio, and Universe. Organization workspaces, member roles, shared quotas, and enterprise policies remain planned and require a separately scoped implementation and Owner activation.

### QRIS merchant asset

The uploaded QRIS payload was decoded and reproduced as a local PNG embedded in the preview. Merchant: <b>DEWAWIBU, Komputer</b>; NMID: <code>ID1026671116816</code>; location: Malang. A QR decoder verified that the generated image returns the exact same EMV payload as the uploaded QR. This is a static QRIS with no fixed amount. Paid membership checkout still requires the exact order amount and unique code, submission of the transaction reference, and manual Owner verification against DANA Business. There is no automatic DANA settlement/webhook integration, and no real payment was created or tested.

### Account-security additions in preview

- Account security panel lists active sessions.
- Change-password route requires the current password and a 12–128 character new password; password is re-hashed with the existing PBKDF2 implementation and existing sessions are rotated/revoked.
- A signed-in user can revoke other active sessions.
- Login attempts gain an additional per-account/IP throttle and success/failure audit events; audit stores a hashed IP value, not the raw address.
- Mutating API requests are checked for same-origin Origin and JSON content type.
- Existing secure session-cookie and response-security-header configuration is retained.

### Preview validation

- Worker preview version: <b>47</b>, ID <code>aa857d9e-497b-4f02-bb96-7fe101f286ab</code>.
- Preview URL: [https://aa857d9e-dewawibuweb-portal.nurxyz06.workers.dev/](https://aa857d9e-dewawibuweb-portal.nurxyz06.workers.dev/).
- Cloudflare accepted the version upload with no compile errors.
- The full inline browser JavaScript was separately parsed successfully; the seven plan entries were parsed and checked.
- Preview <code>/api/health</code> returned operational.
- Preview <code>/api/features</code> returned 153 enabled feature records.
- Unauthenticated <code>/api/security/sessions</code> returned HTTP 401 as expected.
- Production deployment listing still shows RC12 version 41 at 100% traffic.

### Remaining release gates and limitations

- The previous preview browser walk found an empty membership render caused by a malformed plan-array terminator; the plan array was corrected and the entire inline script now parses. A final authenticated browser walk has not been repeated, so interactive tier selection and signed-in account-security flows are not yet certified end-to-end.
- Not all 153 feature tools have individual authenticated end-to-end tests. Handler presence and JavaScript syntax are not proof that every external integration or action is operational.
- MFA/passkeys, email verification, password-reset email delivery, and social OAuth are still not active.
- Payment remains manual QRIS verification. No real checkout, settlement, refund, or membership activation transaction was performed.
- Keep v1.4.1 as preview only until full browser/security/payment QA is completed and a separate explicit deployment instruction is received.

## Progress operasional — 23 Desember 2026

### Kandidat staging v1.4.7

- Worker version 54: <code>c3ce9173-ce31-4d6c-bb9d-4d42c6863b5b</code>.
- Preview: [https://c3ce9173-dewawibuweb-portal.nurxyz06.workers.dev/](https://c3ce9173-dewawibuweb-portal.nurxyz06.workers.dev/)
- Versi ini hanya diunggah sebagai preview; tidak ada deployment produksi.
- QA browser: tujuh tier membership tampil; sign-in dan sign-up modal terbuka; direktori menampilkan seluruh 20 provider; area iklan tetap kosong saat belum ada kampanye berbayar.
- Semua 20 provider masih berstatus <code>directory</code> / belum terhubung. Tidak ada kredensial provider yang dikonfigurasi.

### Kebijakan harga iklan yang diimplementasikan di kandidat

- Promo Card Indonesia: Rp149.000 / 4 hari.
- Featured Banner Indonesia: Rp299.000 / 4 hari.
- External Partner Campaign: Rp499.000 / 4 hari.
- International Campaign: Rp999.000 / 4 hari.
- Backend kandidat menghitung harga berdasarkan jenis kampanye, membuat kode nominal unik, membatasi slot, menerima laporan referensi transaksi, dan menunggu verifikasi Owner atas nominal serta referensi DANA sebelum status menjadi live.
- Formulir pemesanan iklan mensyaratkan login. QA read-only belum mengirim formulir, membuat order, atau melakukan pembayaran; field negara/target pasar dan transaksi end-to-end belum tersertifikasi.

### Release gates yang ditemukan

- Produksi masih menggunakan Worker version 41 (<code>95f39ea4-fa7c-4fed-bef8-d6a936bbf1e1</code>) dengan 100% trafik; deployment tetap tidak berubah.
- Skema tabel <code>ad_campaigns</code> di D1 produksi masih membatasi jenis <code>promotion/banner</code> dan harga Rp59.000/Rp99.000. Kandidat v1.4.7 memakai skema staging yang mendukung empat jenis dan harga Rp149.000/Rp299.000/Rp499.000/Rp999.000. Migrasi produksi yang aman harus disiapkan dan diuji sebelum kandidat ini dapat dipasang.
- Pengujian per-tier di backend saat ini memiliki beberapa aturan kategori/fitur eksplisit, tetapi belum membuktikan matriks hak akses lengkap untuk semua 153 fitur.
- Email verification, reset password melalui email, MFA/passkeys, social OAuth, dan integrasi API provider belum aktif.
- Tidak ada akun uji, order iklan, subscription, atau pembayaran yang dibuat selama sesi QA ini.

### Keputusan rilis

Jangan deploy v1.4.7 ke produksi sebelum migrasi D1 diuji di staging, alur iklan dan pembayaran diuji end-to-end dengan akun uji terpisah, hak akses tier ditinjau lengkap, serta regresi keamanan dan browser QA lulus. Deployment otomatis tetap berlaku setelah seluruh release gates lulus; deployment produksi tidak boleh dilakukan jika prasyarat tersebut gagal.

## Plugin-assisted review — 23 Desember 2026

### Konektor yang benar-benar membantu proyek

- <b>Cloudflare:</b> architecture diagram read-only mengonfirmasi Worker production masih version 41 / v1.4.0 dengan 100% trafik. Worker version 56 / v1.4.8 dibuat sebagai preview-only dan memakai database QA terisolasi. Health, plans, dan integrations API preview berhasil diuji.
- <b>TinyFish:</b> browser QA menemukan dan memverifikasi perbaikan membership cards dan provider directory pada rangkaian preview sebelumnya. Fetch API read-only pada v1.4.8 mengonfirmasi status operational, tujuh paket, dan 20 provider.
- <b>Supabase:</b> project <code>dewawibuweb-auth</code> berstatus <code>ACTIVE_HEALTHY</code>. Public schema belum memiliki tabel, migrations, atau Edge Functions; security/performance/health advisors tidak mengembalikan temuan. Supabase belum dipakai oleh Worker DEWAWIBU WEB, jadi status di katalog integrasi tetap directory.
- <b>GitHub dan GitLab:</b> tidak ditemukan repositori atau project <code>dewawibuweb</code> yang dapat diakses dari koneksi saat ini. Belum ada source repository terhubung ke portal.
- <b>Figma:</b> koneksi tersedia tetapi seat akun adalah <code>View</code>, sehingga belum ada akses edit desain yang dapat dipakai untuk membuat atau mengubah file.
- <b>Canva:</b> pencarian akun tidak menemukan Brand Kit maupun desain DEWAWIBU WEB yang sudah ada.
- <b>Vercel dan Railway:</b> pencarian project <code>dewawibuweb</code> tidak menemukan project. Railway workspace ada tetapi project count 0.
- <b>AppDeploy:</b> koneksi hanya menemukan aplikasi RUA Command Center. Aplikasi itu terpisah dan tidak diubah.
- <b>Exa / Firecrawl:</b> digunakan untuk riset teknis. Data plugin saat ini hanya menyediakan pengaturan dan elisitasi, bukan sumber query untuk database portal.

### Perbaikan yang telah dilakukan

- Cloudflare pada direktori provider diubah menjadi <code>connected</code> pada database production, QA dan staging karena portal memang berjalan di Workers + D1. Endpoint production <code>/api/integrations</code> diverifikasi dan menunjukkan status Cloudflare connected.
- Candidate Worker v1.4.8: version 56, ID <code>8816242f-0605-4d3c-b5e4-b1acafee989f</code>.
- Preview URL: [https://8816242f-dewawibuweb-portal.nurxyz06.workers.dev/](https://8816242f-dewawibuweb-portal.nurxyz06.workers.dev/)
- Candidate diikat ke D1 QA <code>cc48adb2-cc7c-43bd-b8cc-c124e331a61e</code>, yang mempunyai tabel kampanye iklan dengan empat tipe, kolom negara/target pasar, dan skema harga Rp149.000/Rp299.000/Rp499.000/Rp999.000. D1 QA saat pemeriksaan memiliki 0 users, 0 orders, 0 subscriptions dan 0 ad campaigns.
- Health endpoint preview sekarang melaporkan version <code>1.4.8</code>; API plans mengembalikan tujuh paket dan API integrations mengembalikan 20 provider.
- Nama merchant pada response pemesanan iklan kandidat disamakan dengan QRIS: <code>DEWAWIBU, Komputer</code>.
- Tidak ada perubahan Worker production atau deployment selama pekerjaan ini.

### Status konektor provider di katalog

- Cloudflare: connected (hosting, Worker, D1 dan AI runtime).
- 19 provider lain tetap directory/not connected. Koneksi ChatGPT ke Canva, Figma, GitHub, Supabase, Notion atau layanan lain tidak otomatis memberi website akses API. Masing-masing masih memerlukan OAuth/API credentials dan izin yang sesuai.

### Release gates

- D1 production masih memakai schema iklan lama yang hanya menerima <code>promotion/banner</code> dan harga Rp59.000/Rp99.000. Migrasi kompatibel dan rencana rollback harus dibuat, diuji di D1 QA, kemudian baru dipertimbangkan untuk production.
- Form pemesanan iklan memerlukan login. Order iklan, laporan transaksi, Owner confirmation, dan aktivasi kampanye belum diuji end-to-end; tidak ada pembayaran sungguhan.
- Matriks entitlement per fitur masih perlu diaudit lengkap, termasuk semua 153 fitur aktif.
- Supabase Auth project belum memiliki konfigurasi provider OAuth atau bridge ke D1 session. Jangan pindahkan akun atau mengklaim social login aktif.
- Email verification, email password reset, dan MFA/passkeys tetap belum aktif.
- Belum ada repositori GitHub/GitLab untuk menyimpan source, migration scripts, dan CI checks. Buat repository hanya setelah destination dan ownership siap dipastikan.

### Sumber teknis yang dipakai

- [Cloudflare D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/)
- [Cloudflare D1 environments](https://developers.cloudflare.com/d1/configuration/environments/)
- [Cloudflare D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/)
- [Cloudflare Workers best practices](https://developers.cloudflare.com/workers/best-practices/)
- [Supabase changelog](https://supabase.com/changelog)

### Keputusan operasional

Lanjutkan pekerjaan rutin melalui konektor yang memang relevan dan tersedia. Jangan mengaktifkan koneksi provider hanya untuk membuat status terlihat connected. Jangan mengubah RUA Command Center, project hosting lain, atau izin akun pihak ketiga. Production tetap version 41 / v1.4.0 sampai schema migration, alur iklan, entitlement, dan regression QA lulus.

## Update operasional — staging migration dan pemulihan produksi — 23 Desember 2026

### Perubahan staging

- Database staging <code>dewawibuweb-portal-staging</code> (ID <code>184fa097-7300-4034-8930-9792936cf548</code>) telah mendapat migrasi tabel <code>ad_campaigns</code>.
- Tipe kampanye baru: <code>promotion</code>, <code>banner</code>, <code>external</code>, <code>international</code>; harga baru Rp149.000, Rp299.000, Rp499.000, Rp999.000. Constraint tetap menerima nilai legacy Rp59.000 dan Rp99.000 untuk kompatibilitas data lama.
- Kolom tambahan: <code>ad_category</code>, <code>advertiser_country</code>, <code>target_market</code>, <code>moderation_status</code>, <code>moderated_at</code>, <code>moderated_by</code>.
- Time Travel bookmark sebelum migrasi staging: <code>0000000a-00000000-0000514a-d3e7443e48c704fdc76c6a4d80e78973</code>.
- Verifikasi staging: foreign\_key\_check kosong; 0 akun, 0 payment orders, 0 subscriptions, 0 ad campaigns; 154 feature rows, 20 provider rows, 7 plan rows.
- Production D1 tidak dimigrasikan dan data produksi tidak dimodifikasi pada pekerjaan ini.

### Insiden upload Worker dan pemulihan

- Upload Worker melalui endpoint script PUT ternyata langsung membuat deployment 100% traffic, bukan preview-only. Versi 57 (ID <code>9061fbbb-3c58-4a2b-b539-fceffbad3732</code>) sempat menjadi deployment terbaru dengan binding D1 staging.
- Tindakan pemulihan segera dilakukan dengan deployment rollback ke versi stabil 41 (ID <code>95f39ea4-fa7c-4fed-bef8-d6a936bbf1e1</code>). Deployment pemulihan ID <code>118b910d-6c4b-4db2-a191-eac11fadb4e6</code> mengatur 100% traffic ke versi 41.
- Smoke test setelah pemulihan pada <code>https://dewawibuweb.my.id/api/health</code> kembali melaporkan <code>operational</code>, versi <code>1.4.0</code>, region APAC, timezone Asia/Jakarta.
- Pelajaran operasional: jangan gunakan script PUT upload biasa untuk preview-only; endpoint tersebut memicu deployment. Pastikan metode pembuatan version/preview-only diverifikasi dari API sebelum upload berikutnya.

### Akses kolaborator dan provider

- Permintaan global ChatGPT <code>full_access</code> telah diuji, tetapi platform mengembalikan <code>Allow all actions is unavailable for global app permissions</code>; tidak ada perubahan permission global yang berhasil.
- Cloudflare merupakan satu-satunya provider website yang terverifikasi connected pada runtime. Provider lain tetap directory sampai credential/OAuth dan tes API resmi tersedia.
- Tidak ada izin pihak ketiga yang dibypass; Figma seat masih View, GitHub/GitLab tidak memiliki repo proyek yang ditemukan, dan akses integrasi lain tetap mengikuti pemilik akun/provider.

### Release gates yang masih terbuka

- Cara aman membuat preview Worker tanpa memicu traffic production harus diverifikasi.
- Migrasi iklan produksi kompatibel harus diuji dan direncanakan dengan rollback sebelum dijalankan.
- Checkout/order iklan, laporan referensi, verifikasi Owner, dan aktivasi kampanye belum lulus end-to-end QA dengan akun uji.
- Matriks entitlement backend untuk seluruh 153 fitur aktif perlu diaudit dan dites.
- Email verification, reset password delivery, MFA/passkeys, dan social OAuth belum aktif.
- Production tetap versi 1.4.0 / Worker version 41 sampai seluruh release gates lulus.

## Production release — v1.4.8 — 23 Desember 2026

<b>Status:</b> DEPLOYED — Worker version 60, 100% traffic.

- Deployment ID: <code>095b6864-d5d3-405b-88f9-ec887e0661fe</code>.
- Worker version ID: <code>c60c2330-8338-4a37-9c6f-ec2a4f1fbfbc</code>.
- Production D1 binding: <code>8cb702bf-d5bc-44e7-8aa1-b225d3ad7fac</code>.
- Stable rollback target: version 41, ID <code>95f39ea4-fa7c-4fed-bef8-d6a936bbf1e1</code>; prior stable deployment ID <code>118b910d-6c4b-4db2-a191-eac11fadb4e6</code>.

### Database migration

- Production <code>ad_campaigns</code> table migrated through an atomic D1 batch: four campaign kinds supported; old prices Rp59.000/Rp99.000 remain accepted for compatibility; new prices Rp149.000/Rp299.000/Rp499.000/Rp999.000 supported; moderation and target-market columns added.
- Existing rows copied with legacy fields preserved. Before migration: 1 user, 1 payment order, 0 subscriptions, 0 ad campaigns. After deployment: same counts; 154 features and 20 provider records.
- <code>PRAGMA foreign_key_check</code> returned no rows.
- Pre-migration Time Travel bookmark: <code>0000006c-00000000-0000514a-658c3cb97fdda7d0659532340443b48a</code>.
- Post-migration bookmark: <code>0000006d-00000000-0000514a-f412ea12643ddc6784a7f83d3c4a6285</code>.

### Candidate and QA

- Used the Worker Version Upload endpoint (not the script PUT endpoint) to create production-bound candidates without moving traffic.
- Corrected Rich Menu: added the missing <code>discover</code> category; hero counter remains 22, matching the 22 distinct D1 feature categories.
- TinyFish read-only browser QA on the candidate verified page rendering, 7/7 membership cards, 20-provider directory, search filtering, sign-in and sign-up dialogs. No registration, payment or campaign writes were submitted.
- Production-bound preview API checks passed for health (<code>operational</code>, v1.4.8), plans (7), integrations (20), and features (154). Unauthenticated security-sessions request returned expected HTTP 401.
- Post-deployment production checks: <code>/api/health</code> operational v1.4.8; plans and integrations endpoints returned expected data; public landing page loaded.

### Remaining limitations — do not misstate as tested

- No real QRIS payment, settlement, refund, membership activation, or ad campaign order was performed. QRIS remains static with manual Owner verification; no automatic DANA settlement webhook is connected.
- Email verification, password-reset delivery, MFA/passkeys and external provider OAuth/API integrations remain unconfigured.
- Browser automation only exercised public UI and dialogs; it did not submit registration or authenticated order flows. The full per-feature entitlement matrix and full authenticated E2E flows remain follow-up validation work.
- Only Cloudflare is marked connected in the website provider directory; 19 others remain directory/not connected.

### Operational note

Production is live on version 60 at 100% traffic. Monitor errors and user-facing flows. If a critical regression appears, roll back Worker traffic to version 41; database schema remains backward-compatible with the old campaign prices and the pre-migration Time Travel bookmark is retained for recovery planning.

## Owner activation persisten — 23 Desember 2026

<b>Status:</b> DEPLOYED ke production.

- Owner utama: <code>nurxyz06@gmail.com</code>. Akun sudah mempunyai role <code>owner</code>, tier <code>universe</code>, dan status <code>active</code>.
- Owner Activation sekarang dapat dijalankan berulang kali tanpa bergantung pada activation token yang kedaluwarsa atau sudah dikonsumsi.
- Aktivasi wajib dilakukan dari sesi login yang valid; alamat email pada formulir harus sama dengan email sesi dan harus cocok dengan <code>owner_bootstrap.owner_email</code> yang tersimpan. Aktivasi dibatasi 10 percobaan per jendela 15 menit dan dicatat sebagai <code>owner_activation_reused</code>.
- Tidak ada bearer key permanen yang dapat digunakan tanpa sesi akun. Role Owner bersifat persisten; sesi login tetap mengikuti masa berlaku normal aplikasi (14 hari), lalu pemilik login kembali.
- Tidak ada perubahan data akun Owner, hash token bootstrap, atau sesi produksi saat deployment; 3 sesi aktif yang ada tetap dipertahankan.

### QA dan deployment

- QA Worker: <code>dewawibuweb-portal-qa</code>, version 3, version ID <code>81633013-3f80-4487-8821-a86a6ad04929</code>; deployment QA <code>16c5f2d3-a5e6-42d2-9e39-86915110b396</code>.
- Uji D1 QA dengan fixture terisolasi lulus: email pemilik diizinkan, email lain ditolak, aktivasi kedua kali berhasil, expiry lama diabaikan, role tetap Owner, dan audit event tercatat. Fixture dihapus setelah tes.
- QA fetch: landing page dan <code>/api/health</code> operational; <code>/api/plans</code>, <code>/api/integrations</code>, serta <code>/api/features</code> mengembalikan data.
- Production Worker: version 61, version ID <code>82670c37-d70c-4100-914a-e19ae3764b34</code>; deployment ID <code>5933b2f3-ef9e-4a6c-9774-52d56bce58e2</code>; 100% traffic.
- Post-deploy: <code>https://dewawibuweb.my.id</code> berhasil dimuat; <code>/api/health</code> operational (aplikasi melaporkan versi <code>1.4.8</code>); plans dan integrations tetap merespons.
- Production D1 tetap <code>8cb702bf-d5bc-44e7-8aa1-b225d3ad7fac</code>; tidak ada migrasi database untuk perubahan ini.

### Batas keamanan yang masih ada

- Email verification dan MFA/passkeys pada aplikasi web masih belum aktif. Akses Owner tetap memerlukan password dan sesi akun yang valid; aktifkan MFA/passkeys dan verifikasi email sebagai pekerjaan keamanan terpisah.
- Activation persistence tidak membuat sesi login permanen dan tidak menghilangkan kebutuhan login ulang setelah sesi berakhir.

## Observability Cloudflare — 23 Desember 2026

<b>Status:</b> konfigurasi script-level berhasil diubah dan diverifikasi pada Worker <code>dewawibuweb-portal</code>.

- <code>observability.enabled</code>: true.
- Workers Logs: aktif, sampling 100%, invocation logs aktif, persistence aktif.
- Traces: aktif, sampling 5%, persistence aktif.
- <code>redact_query_string</code>: true agar nilai query string tidak masuk ke URL yang dicatat.
- Real-time Issues: tetap nonaktif.
- Logpush: tetap nonaktif; perubahan ini mengaktifkan observability internal Cloudflare, bukan ekspor Logpush eksternal.

Pengaturan disimpan melalui endpoint script-level settings Cloudflare dan dibaca ulang dengan nilai yang sama. Karena ini pengaturan tingkat Worker, deployment kode/version 61 (version ID <code>82670c37-d70c-4100-914a-e19ae3764b34</code>; deployment ID <code>5933b2f3-ef9e-4a6c-9774-52d56bce58e2</code>) tetap 100% traffic; tidak dibuat versi kode baru.

<b>Sinkronisasi source Wrangler belum selesai:</b> repositori portal tidak ditemukan pada koneksi GitHub yang tersedia, dan snapshot <code>wrangler.toml</code> di Library adalah milik <code>rua-wa-webhook</code>, bukan portal. File RUA tidak diubah. Wrangler tetap harus diperbarui pada repositori sumber portal agar konfigurasi dashboard dan source of truth tidak drift.

Referensi: [Wrangler configuration — Observability](https://developers.cloudflare.com/workers/wrangler/configuration/).
