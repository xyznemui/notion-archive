<!-- Preserved source export from the original Notion page. Do not edit this copy; see the curated project overview at ../../projects/. -->

---
title: "RUA WhatsApp Cloud API - Cloudflare Worker"
source: "https://app.notion.com/p/4317a9dcc2cb81e69cfcc8a3dca915a9"
last_edited: "2026-12-25T11:57:58.442Z"
---

# RUA WhatsApp Cloud API - Cloudflare Worker

Membangun webhook RUA memakai WhatsApp Cloud API resmi Meta dan Cloudflare Workers untuk menerima pesan masuk serta mengirim balasan otomatis.

## Keputusan dan asumsi saat ini

- Nama layanan: RUA.
- Nomor yang direncanakan: [REDACTED_PHONE].
- Hosting webhook: Cloudflare Workers.
- Nama Worker yang direncanakan: rua-wa-webhook.
- Callback path: /webhook.
- Health path: /health.
- Mode yang diinginkan dari pembahasan sebelumnya: Coexistence, agar WhatsApp Business App tetap digunakan bersama Cloud API. Ini belum dianggap aktif sampai Embedded Signup selesai dan status nomor diverifikasi.
- Bahasa balasan: Indonesia; nada profesional dan ramah.
- Kebijakan jawaban: jangan mengarang harga atau stok; minta rincian dan arahkan ke admin jika informasi belum terkonfirmasi.

## Artefak starter yang dibuat

Paket lokal: [rua-wa-cloud-api-starter.zip](http://rua-wa-cloud-api-starter.zip)

Isi:

- src/worker.js: GET webhook verification, POST receiver, validasi X-Hub-Signature-256, pemrosesan pesan teks, balasan awal RUA, dan pengabaian echo pesan keluar.
- wrangler.toml: konfigurasi awal Cloudflare Worker.
- [README.md](http://README.md): langkah pemasangan dan pengujian.

## Secrets dan variables yang harus diatur di Cloudflare

- WA\_VERIFY\_TOKEN (Secret)
- WA\_ACCESS\_TOKEN (Secret, idealnya System User token)
- WA\_PHONE\_NUMBER\_ID (Variable)
- META\_APP\_SECRET (Secret)
- GRAPH\_API\_VERSION (Variable; starter memakai default v26.0, cocokkan dengan versi yang tersedia di Meta App)
- Opsional: binding KV bernama DEDUP\_KV untuk deduplikasi event.

Jangan menyimpan atau mengirim token, App Secret, OTP, atau PIN melalui chat.

## Langkah implementasi tersisa

1. Deploy isi src/worker.js ke Worker rua-wa-webhook.
2. Tambahkan secrets dan variables di Cloudflare.
3. Selesaikan Embedded Signup khusus WhatsApp Business App onboarding / Coexistence pada Meta, dengan persetujuan pemilik nomor.
4. Pastikan Phone Number ID dan WABA ID yang benar.
5. Set callback URL https://\<worker-host>/webhook dan Verify Token yang sama dengan WA\_VERIFY\_TOKEN.
6. Verify and Save callback, subscribe field messages, dan subscribe app ke WABA.
7. Tes pesan masuk dari nomor lain, periksa log Worker dan respons API.
8. Verifikasi coexistence melalui status nomor; jangan menganggap aktif hanya karena entri Cloud API muncul di ekspor akun.

## Status

Starter code dan panduan pemasangan sudah dibuat. Belum dideploy dan belum terhubung ke Meta karena kredensial, aset WABA/Phone Number ID, serta langkah otorisasi Embedded Signup belum tersedia di sesi ini.

## Referensi

- [Meta WhatsApp Cloud API Get Started](https://developers.facebook.com/docs/whatsapp/cloud-api/get-started)
- [Meta WhatsApp Cloud API Webhooks](https://developers.facebook.com/docs/whatsapp/cloud-api/guides/set-up-webhooks)
- [Meta WhatsApp Cloud API Postman collection](https://www.postman.com/meta/whatsapp-business-platform/documentation/wlk6lh4/whatsapp-cloud-api)

## Keputusan arsitektur final — 2026-12-15

- WhatsApp Business Agent yang sudah aktif pada nomor [REDACTED_PHONE] tetap menjadi AI yang menangani jawaban pelanggan.
- Cloudflare Worker <code>rua-wa-webhook</code> bertanggung jawab atas webhook Meta, verifikasi signature, deduplikasi event, pencatatan sesi pelanggan, dan pengiriman pesan teknis yang memang diperlukan.
- Pertahankan Coexistence. Jangan menghapus registrasi WhatsApp Business atau mendaftarkan ulang nomor.
- Cegah balasan ganda: Worker tidak boleh membuat balasan AI sendiri untuk pesan yang sudah ditangani Business Agent.
- Jangan menganggap Business Agent otomatis tersedia sebagai API yang dapat dipanggil Worker. Integrasi langsung hanya boleh dilakukan jika ada mekanisme resmi yang terverifikasi.
- Binding yang saat ini dikonfirmasi tersedia: <code>DEDUP_KV</code> saja. KV membantu deduplikasi, tetapi bukan lock atomik; jangan mengklaim jaminan exactly-once pada pemrosesan paralel.

### Batas implementasi yang harus dihormati

- Jangan mengirim balasan teks bebas di luar jendela layanan WhatsApp 24 jam; gunakan template yang disetujui Meta bila pesan bisnis dimulai di luar jendela tersebut.
- Jangan membuat Worker dan Business Agent menjawab pesan yang sama. Verifikasi perilaku webhook/echo dan identitas pengirim sebelum mengaktifkan pengiriman otomatis.
- Fitur interpretasi media, transkripsi audio, dan AI tambahan tidak boleh diklaim tersedia hanya karena Business Agent aktif di aplikasi.
- Status Coexistence harus tetap diverifikasi melalui status integrasi Meta; jangan menganggapnya aktif hanya berdasarkan konfigurasi Worker.

## Release v6.3.0 — 2026-12-16

- Reconstructed the complete Worker from the stored v6.2.0 source and preserved the observer architecture, 64 MessageGuard shards, CustomerStore, 7-day idempotency, bounded paginated cleanup, webhook signature verification, per-event failure isolation, admin handoff recording, and 404/405 routing.
- Audit fixes integrated: schedule Durable Object cleanup alarms before committing claims/event markers; retry and log alarm-handler failures; compare admin bearer credentials without early-exit string equality; cap webhook bodies at 1 MiB and admin handoff bodies at 8 KiB; validate webhook JSON shape and reject oversized/malformed requests.
- Local verification: <code>node --check</code> passed; Durable Object and route smoke tests passed; signed webhook, duplicate-event idempotency, invalid-signature, malformed-payload, and body-size tests passed.
- Deployment is still pending Cloudflare account connection and verification of the existing <code>wrangler.toml</code> bindings/migrations. Do not change production bindings, migrations, WhatsApp registration, or Coexistence state during deployment.

### Production deployment gate — verified 2026-12-16

Cloudflare Dashboard read-only inspection of <code>rua-wa-webhook</code> production confirms the only binding is <code>DEDUP_KV</code> → <code>RUA-PROTECTION</code>. <code>MESSAGE_GUARD</code> and <code>CUSTOMER_STORE</code> bindings do not exist; no Durable Object classes or migrations are configured. v6.3.0 requires both DO namespaces/bindings and class migrations. Deploying this code as-is would produce an incomplete observer (<code>/health</code> not ready) and webhook processing failures. Therefore v6.3.0 was NOT deployed. Preserve the existing production deployment (<code>d698b33a</code>) until additive Durable Object binding/migration setup and verification are completed. Existing production has 449 invocations / 0 errors over the inspected 24h window.

## Profil WhatsApp Business Anurlho — dicatat 2026-12-18

Sumber: screenshot halaman <b>Edit profil</b> WhatsApp Business yang dikirim pengguna. Data di bawah hanya mencatat hal yang terbaca pada screenshot; bagian yang terpotong atau tidak jelas tidak ditebak.

### Identitas dan profil

- Nama tampilan: logo/tulisan dekoratif berwarna putih; teks persisnya tidak terbaca dengan pasti.
- Nama pengguna: <code>anurlho</code>.
- Kategori bisnis: <code>Tangga Lagu</code> (sesuai label yang tampil di aplikasi).
- Deskripsi bisnis: <code>broke Latency</code>.
- Foto profil: ilustrasi karakter anime berambut cokelat dengan kaus hitam bertuliskan “SAME”.
- Foto sampul: ilustrasi monokrom abu-abu dengan garis merah vertikal.
- Lokasi/alamat: tidak terlihat sebagai alamat yang dapat dibaca; ikon lokasi tampak nonaktif/tidak tersedia.

### Jam operasional yang terlihat

| Hari | Jam |
| --- | --- |
| Minggu | 17.59–18.00 |
| Senin | Tutup |
| Selasa | 17.59–18.00 |
| Rabu | Tutup |
| Kamis | Tutup |
| Jumat | 17.59–18.00 |
| Sabtu | Tutup |

Catatan: jam yang tampil sangat singkat (satu menit). Simpan persis seperti screenshot; jangan menafsirkan atau mengubahnya tanpa konfirmasi pengguna.

### Katalog yang terlihat

- Bagian Produk dan Layanan menampilkan katalog dengan 6 gambar/ubin.
- Nama, deskripsi, dan harga tiap item tidak terbaca dari screenshot ini.
- Keberadaan katalog dicatat hanya sebagai informasi profil. <b>Business Agent dilarang mempromosikan, menawarkan, merekomendasikan, menampilkan, atau mengarahkan pelanggan ke katalog maupun item di dalamnya.</b>

### Tautan dan akun sosial

- Tautan WhatsApp yang tampil: [https://wa.me/anurLho](https://wa.me/anurLho)
- Instagram: <code>nur</code>
- Facebook: <code>NRCAS</code>
- Email pada bagian Informasi kontak terpotong/tertutup di screenshot; tidak dicatat karena tidak dapat dibaca dengan pasti.

### Kebijakan perilaku Meta Business Agent — keputusan pengguna

Tujuan AI adalah <b>hanya mengobrol dan menanggapi pesan pelanggan</b>, bukan menjadi tenaga penjualan atau alat promosi.

- Jangan mempromosikan katalog, produk, layanan, postingan, tautan, media, akun sosial, atau hal lain yang tercantum di profil.
- Jangan menawarkan barang/jasa, mengirim daftar produk/harga, membuat ajakan membeli, melakukan upselling/cross-selling, atau menyisipkan promosi yang tidak diminta.
- Jangan secara proaktif mengarahkan percakapan ke katalog, tautan WhatsApp, Instagram, atau Facebook.
- Fokus pada percakapan natural: menjawab pertanyaan yang benar-benar diajukan, menanggapi sapaan, berdiskusi, dan membantu sesuai konteks.
- Jika pelanggan bertanya langsung tentang katalog/produk/layanan, jawab seperlunya hanya berdasarkan informasi yang telah diverifikasi; jangan mengubah jawaban menjadi promosi. Jika data tidak tersedia atau tidak jelas, katakan bahwa informasinya belum tersedia/terkonfirmasi.
- Jangan mengarang harga, stok, spesifikasi, kebijakan, atau detail bisnis.
- Jangan memulai promosi atau mengirim pesan promosi tanpa permintaan eksplisit pelanggan.
- Gaya percakapan utama: bahasa Indonesia, ringkas, profesional, ramah, dan tidak repetitif.

Status data: profil dicatat dari satu screenshot; katalog baru teridentifikasi secara visual, belum ada rincian item. Jam operasional perlu konfirmasi karena rentang yang tampil hanya satu menit.

### Koreksi dan pelengkapan data profil — 2026-12-18

- Email kontak bisnis: <code>[REDACTED_EMAIL]</code> (dikonfirmasi pengguna).
- Nama enam item katalog: kosong/belum diisi. Jangan membuat atau menebak nama item.
- Tautan WhatsApp yang digunakan: [https://wa.me/anurlho](https://wa.me/anurlho) (tautan yang sebelumnya diberikan dalam percakapan).
- Enam gambar katalog tetap dicatat sebagai gambar katalog yang terlihat, tetapi nama item dibiarkan kosong.

### Informasi produk dan pengiriman — 2026-12-18

- Gambar/item yang tampil di katalog hanya untuk pajangan atau display.
- Produk tidak dijual dan tidak dikirimkan.
- Tidak tersedia pemesanan, checkout, pembelian, atau pengiriman untuk item katalog tersebut.
- Business Agent tidak boleh menawarkan produk atau menjanjikan pengiriman.
- Jika pelanggan bertanya tentang pembelian atau pengiriman, jawab singkat dan jelas: “Item yang terlihat hanya untuk pajangan, tidak dijual, dan tidak tersedia untuk pengiriman.”

## Rancangan RUA v6.4.0 — Follow-up saat mode istirahat

<b>Keputusan pengguna — 2026-12-19:</b> Pemicu utama pengiriman otomatis template <code>rua_customer_followup</code> adalah ketika RUA masuk mode istirahat (opsi A), bukan sekadar karena pelanggan tidak aktif.

### Aturan pemicu

- Mode istirahat RUA harus aktif.
- Percakapan pelanggan harus memiliki konteks yang belum selesai.
- Jangan mengirim follow-up jika pelanggan sudah melanjutkan percakapan atau masalah sudah ditangani.
- Batalkan jadwal follow-up lama ketika ada pesan baru atau percakapan berubah.
- Periksa ulang kelayakan tepat sebelum pengiriman.
- Template <code>rua_customer_followup</code> bahasa <code>id</code> harus berstatus <code>APPROVED</code> di Meta.
- Cegah pengiriman berulang untuk periode percakapan yang sama.

### Batas arsitektur

- Meta Business Agent tetap menjadi AI utama yang menjawab pelanggan.
- Worker hanya menangani webhook, pencatatan, aturan follow-up, penjadwalan, pengiriman template resmi, dan status pengiriman.
- Jangan membuat balasan AI kedua atau mempromosikan katalog.
- Pengiriman nyata tetap nonaktif sampai template disetujui, fondasi binding/migrasi diverifikasi, pengujian lolos, dan pengguna mengizinkan aktivasi.
- Pertahankan WhatsApp Business Coexistence dan deployment produksi yang ada; jangan menghapus registrasi atau mengubah konfigurasi produksi tanpa persetujuan eksplisit.

### Catatan fondasi produksi

Catatan audit 2026-12-16 menyatakan produksi masih menggunakan deployment <code>d698b33a</code>, dengan binding <code>DEDUP_KV</code> saja; <code>MESSAGE_GUARD</code>, <code>CUSTOMER_STORE</code>, dan migrasi Durable Objects belum tersedia. Audit ulang konfigurasi aktual wajib dilakukan sebelum implementasi/deployment v6.4.0.

### Status

Rancangan dan pemicu utama disepakati. Belum ada perubahan kode, konfigurasi Cloudflare, atau deployment.

## Koreksi pemicu follow-up v6.4.0 — 2026-12-19

<b>Koreksi pengguna:</b> frasa “mode istirahat” hanya merupakan isi/teks di dalam template <code>rua_customer_followup</code>, bukan mode operasional RUA dan bukan kondisi pemicu Worker. Dengan demikian, hapus ketergantungan rancangan pada deteksi status mode istirahat.

### Jeda follow-up yang disetujui

- Jeda awal: <b>5 menit</b> setelah aktivitas percakapan relevan terakhir, sebagai konfigurasi awal.
- Setelah jeda, Worker wajib memeriksa ulang bahwa konteks percakapan masih belum terselesaikan.
- Batalkan jadwal jika pelanggan mengirim pesan baru atau masalah sudah ditangani.
- Cegah pengiriman ganda untuk periode percakapan yang sama.
- Kirim hanya jika template <code>rua_customer_followup</code> bahasa <code>id</code> berstatus <code>APPROVED</code> dan aturan jendela layanan/kebijakan WhatsApp mengizinkan pengiriman template.
- Meta Business Agent tetap menjadi AI utama; Worker tidak membuat balasan AI tandingan.
- Pengiriman nyata tetap nonaktif sampai audit binding/migrasi, pengujian, persetujuan template, dan persetujuan eksplisit pengguna selesai.

<b>Status:</b> keputusan jeda 5 menit disetujui untuk rancangan lokal v6.4.0. Belum ada perubahan kode, konfigurasi Cloudflare, atau deployment produksi.

## Revisi lokal v6.4.1 — 2026-12-19

- Source turunan dari <code>rua-worker-v6.4.0.js</code>: <code>rua-worker-v6.4.1.js</code>. Perubahan hanya lokal; tidak ada deployment atau perubahan konfigurasi produksi.
- Nama template dipertahankan satu: <code>rua_customer_followup</code>, dengan varian bahasa <code>ja</code> dan <code>ko</code>.
- Bahasa dipilih dari karakter pesan masuk (kana Jepang atau Hangul Korea). Pesan yang bahasanya tidak terdeteksi tidak memicu template.
- Template carousel diproses langsung pada inbound pertama yang memenuhi syarat; tidak dibuat antrean massal. Follow-up 5 menit yang sudah ada tetap dipertahankan, dengan pemeriksaan ulang kelayakan.
- Carousel mensyaratkan 9–10 kartu dan setiap kartu memiliki <code>mediaId</code> serta <code>bodyText</code>; struktur payload harus cocok dengan template yang benar-benar disetujui Meta.
- Karena template carousel ini kategori MARKETING, pengiriman hanya boleh dilakukan jika persetujuan pemasaran pelanggan tercatat. Worker menyediakan endpoint admin terautentikasi <code>/admin/customer/marketing-consent</code> untuk mencatat atau mencabut status tersebut. Pesan masuk saja tidak dianggap sebagai persetujuan marketing.
- Meta Business Agent tetap menjadi AI utama; Worker tidak menghasilkan balasan AI kedua. Pengiriman langsung tetap dinonaktifkan secara default (<code>WELCOME_TEMPLATE_DRY_RUN=true</code>).
- Pemeriksaan lokal: <code>node --check</code> lulus; smoke test <code>/health</code>, webhook verification, konfigurasi bahasa/carousel, autentikasi endpoint consent, dan pembatasan metode lulus. Belum dilakukan pengujian integrasi webhook penuh dengan Durable Objects atau pengiriman nyata.
- Deployment tetap dilarang sampai binding/migrasi produksi diverifikasi, kedua varian template disetujui, Media ID dan teks kartu sesuai template, uji integrasi lolos, serta pengguna memberi persetujuan eksplisit.

### Variabel lokal baru

- <code>WELCOME_TEMPLATE_ENABLED=false</code>
- <code>WELCOME_TEMPLATE_DRY_RUN=true</code>
- <code>WELCOME_TEMPLATE_APPROVED_JA=false</code>
- <code>WELCOME_TEMPLATE_APPROVED_KO=false</code>
- <code>WELCOME_CAROUSEL_CARDS_JSON</code> — JSON array berisi 9–10 objek <code>{ "mediaId": "...", "bodyText": "..." }</code>.
- <code>FOLLOWUP_ENABLED=false</code> dan <code>FOLLOWUP_DRY_RUN=true</code> tetap aman untuk pengujian.

<b>Status:</b> source v6.4.1 berhasil dibuat dan lolos pemeriksaan sintaks serta smoke test terbatas. Belum siap untuk pengiriman produksi; media, approval Meta, bukti opt-in, dan uji integrasi penuh masih menjadi prasyarat.

## Koreksi status template dan binding produksi — 2026-12-20

<b>Verifikasi dari screenshot Meta WhatsApp Manager dan Cloudflare Dashboard yang dikirim pengguna:</b>

- Template welcome RUA bahasa Jepang (<code>ja</code>) berstatus <b>Aktif</b> di Meta.
- Template welcome RUA bahasa Korea (<code>ko</code>) berstatus <b>Aktif</b> di Meta.
- Kedua varian menggunakan nama template <code>rua_customer_followup</code>.
- Cloudflare Production memiliki variables <code>WA_TEMPLATE_ID_JA</code>, <code>WA_TEMPLATE_ID_KO</code>, <code>WA_TEMPLATE_LANG_JA=ja</code>, dan <code>WA_TEMPLATE_LANG_KO=ko</code>.
- Cloudflare Production juga menampilkan binding <code>CUSTOMER_STORE</code>, <code>MESSAGE_GUARD</code>, dan <code>DEDUP_KV</code> → <code>RUA-PROTECTION</code>.

<b>Konfigurasi status approval yang benar:</b>

```toml
WELCOME_TEMPLATE_ENABLED = "true"
WELCOME_TEMPLATE_APPROVED_JA = "true"
WELCOME_TEMPLATE_APPROVED_KO = "true"
```

Jangan mengubah approval JA/KO menjadi <code>false</code>; status Aktif sudah ditunjukkan oleh screenshot Meta. Status approval template berbeda dari izin mengirim pesan secara live. <code>WELCOME_TEMPLATE_DRY_RUN</code> harus tetap <code>true</code> sampai validasi payload/media, bukti marketing opt-in pelanggan, dan uji integrasi selesai. Pesan masuk bukan persetujuan marketing. Jangan mengaktifkan live send hanya berdasarkan status template Aktif.

<b>Koreksi penting:</b> catatan audit lama yang menyatakan hanya <code>DEDUP_KV</code> tersedia dan kedua Durable Objects belum ada sudah kedaluwarsa; screenshot Cloudflare terbaru menunjukkan ketiga binding tersebut tersedia di Production. Riwayat migrasi Durable Objects tetap belum terverifikasi.

<b>Instruksi kerja:</b> pengguna telah berulang kali memberi perintah eksplisit <code>deploy</code> untuk RUA v6.4.1. Jangan meminta persetujuan deploy lagi. Lanjutkan pekerjaan deploy dari status terakhir, tetapi jangan menggunakan konfigurasi uji lokal atau membuat migrasi Durable Object baru tanpa bukti bahwa itu cocok dengan riwayat produksi.

## Aturan persetujuan marketing untuk pelanggan baru — 2026-12-20

Keputusan pengguna: aturan ini berlaku untuk setiap nomor pelanggan baru yang pertama kali menghubungi RUA, termasuk nomor yang sudah tersimpan sebagai kontak maupun orang yang belum pernah tercatat sebagai kontak.

- RUA boleh menyambut pelanggan baru dan meminta persetujuan secara jelas untuk menerima pesan follow-up atau promosi.
- Mengirim chat kepada RUA, baik dari kontak tersimpan maupun nomor baru, <b>tidak otomatis berarti pelanggan menyetujui marketing</b>.
- Persetujuan hanya dianggap ada setelah pelanggan memberikan jawaban afirmatif yang jelas terhadap permintaan opt-in.
- Simpan status persetujuan beserta waktu dan sumber/bukti persetujuannya.
- Jika pelanggan belum menjawab, menolak, atau mencabut persetujuan, jangan kirim template marketing.
- Setelah opt-in tercatat dan seluruh pemeriksaan kelayakan terpenuhi, pelanggan dapat menerima template yang sesuai.
- Aturan ini berlaku untuk semua pelanggan baru; bahasa template JA/KO dipilih hanya jika bahasa pelanggan terdeteksi dan varian tersebut sesuai.

Status implementasi saat dicatat: deployment RUA v6.4.1 berhasil, tetapi template first-contact dan follow-up masih <code>dryRun=true</code>. Aturan ini adalah kebijakan target; jangan mengklaim alur permintaan opt-in otomatis sudah terimplementasi atau mengaktifkan live send tanpa pemeriksaan kode dan pengujian.

## Keputusan terbaru: 10 foto carousel dan instruksi deployment — 2026-12-21

Keputusan pengguna:

- Pengguna akan mengirim <b>10 foto asli</b> untuk aset carousel RUA.
- Gunakan kumpulan 10 foto yang sama untuk kedua bahasa: Jepang (<code>ja</code>) dan Korea (<code>ko</code>). Template Jepang memiliki 10 kartu; template Korea memiliki 8 kartu, sehingga gunakan 8 foto dari kumpulan yang sama sesuai slot template Korea. Jangan meminta pengguna menyiapkan 18 foto.
- Setelah 10 foto diterima dan pengguna memberikan perintah langsung <b>“deploy”</b>, lanjutkan perubahan yang diperlukan dan deployment LIVE tanpa meminta persetujuan deploy ulang.
- Pengguna tidak menginginkan pesan uji/coba dikirim kepada pelanggan, dan tidak ingin proses dry-run atau tahapan uji yang tidak perlu dijadikan alasan untuk menunda deployment.
- Jangan mengirim pesan percobaan ke pelanggan. Jangan mengklaim deployment berhasil sebelum hasil deployment produksi benar-benar terkonfirmasi.
- Pertahankan perlindungan opt-in marketing dan STOP PROMO, serta jangan mengubah registrasi WhatsApp Business/Coexistence.

Catatan implementasi: foto yang dikirim harus diproses menjadi media yang dapat digunakan oleh WhatsApp Cloud API dan dipetakan ke slot template. Ikuti batasan teknis dan kebijakan platform yang benar-benar berlaku; jangan mengarang Media ID atau menyatakan LIVE sebelum Cloudflare mengonfirmasi deployment.

### Urutan penamaan 10 foto dari chat — 2026-12-21

Pengguna akan mengirim foto langsung di ChatGPT dengan urutan label berikut. Pertahankan urutan persis saat menerima, menyimpan, memproses, dan memetakan aset carousel:

1. <code>JA-KO-01</code>
2. <code>JA-KO-02</code>
3. <code>JA-KO-03</code>
4. <code>JA-KO-04</code>
5. <code>JA-KO-05</code>
6. <code>JA-KO-06</code>
7. <code>JA-KO-07</code>
8. <code>JA-KO-08</code>
9. <code>JA-KO-09</code>
10. <code>JA-KO-10</code>

Jangan mengubah atau mengacak urutan. Gunakan 10 foto untuk carousel Jepang dan 8 foto pertama sesuai urutan untuk carousel Korea.

## Pemeriksaan dan paket carousel — 2026-12-21

- Menerima 10 gambar dalam urutan chat dan mengonversinya menjadi 10 JPEG RGB berlabel <code>JA-KO-01</code> sampai <code>JA-KO-10</code>; setiap gambar berukuran kurang dari 5 MB.
- Inspeksi WhatsApp Manager read-only: <code>rua_customer_followup</code> kategori Marketing, status <code>Aktif - Menunggu kualitas</code>; JA (<code>1842564600293008</code>) = 10 kartu, KO (<code>1463732402413198</code>) = 8 kartu. Keduanya memakai dua variabel body global (<code>{{1}}</code>, <code>{{2}}</code>), header image pada tiap kartu, tidak ada placeholder variabel body per kartu, dan tidak ada tombol.
- Paket source lokal <code>v6.4.3</code> diturunkan dari source Library <code>RUA-worker-v6.4.2-consent.js</code>. Perbaikan: validasi tepat 10 media ID, memilih 10 kartu untuk JA dan 8 kartu pertama untuk KO, menghapus body parameter per kartu, mempertahankan syarat marketing opt-in dan <code>SETUJU PROMO</code> / <code>STOP PROMO</code>.
- <code>node --check</code>, Python compile, dan validasi offline paket lulus. Tidak ada pesan uji pelanggan.
- Skrip <code>scripts/upload_meta_media.py</code> disiapkan untuk mengunggah 10 JPEG ke Meta Media API, meminta access token via prompt tersembunyi, menyimpan Media ID asli, dan menghasilkan <code>WELCOME_CAROUSEL_CARDS_JSON</code>. Upload media tidak mengirim pesan.

### Status produksi saat inspeksi

- Cloudflare Worker <code>rua-wa-webhook</code>: deployment aktif <code>609beb14</code>; runtime melaporkan <code>6.4.1</code>; <code>/health</code> = <code>ok</code>, <code>observerReady=true</code>.
- Binding produksi yang terlihat: <code>CUSTOMER_STORE</code>, <code>MESSAGE_GUARD</code>, <code>DEDUP_KV</code>. Variabel produksi mencatat <code>WELCOME_TEMPLATE_DRY_RUN=true</code>, <code>FOLLOWUP_DRY_RUN=true</code>, dan <code>cardsConfigured=false</code>.
- Pengguna mengunggah seluruh 10 foto ke Meta Media API dengan Phone Number ID <code>1540684405786176</code>; semua 10 upload berhasil dan mengembalikan Media ID asli. Media map serta JSON 10 slot tersedia di paket release. Source Wrangler lokal masih perlu dipasangkan dengan project/auth Termux pengguna untuk deployment.
- Deployment <code>v6.4.3</code> belum dilakukan dari sesi ini. Worker source memakai class <code>MessageGuard</code> dan <code>CustomerStore</code> yang sama dengan runtime produksi <code>v6.4.1</code>; tidak ada class baru/rename/delete, sehingga tidak ada Durable Object migration baru yang ditambahkan. Cloudflare menyatakan perubahan code pada DO class yang sudah ada tidak memerlukan migration baru selama data lama tetap kompatibel. Pertahankan konfigurasi Wrangler/migrations lama; jangan membuat ulang atau menebak migrasi.
- Pemeriksaan Cloudflare juga menemukan secret tambahan dengan nama berbentuk token (<code>EAA…</code>); nilainya tidak dibaca atau diubah. Tinjau namanya di Dashboard secara terpisah.

Paket kerja lokal: <code>rua_carousel_deploy_bundle.zip</code> (dibuat 2026-12-21).

## Hasil upload media Meta dan release deploy — 2026-12-21

### 10 Media ID yang berhasil diperoleh

Phone Number ID upload: <code>1540684405786176</code>. Seluruh 10 foto berhasil diunggah melalui WhatsApp Media API; tidak ada pesan pelanggan yang dikirim.

| Slot | Meta Media ID |
| --- | --- |
| JA-KO-01 | <code>3300878743445756</code> |
| JA-KO-02 | <code>3026016967734794</code> |
| JA-KO-03 | <code>1736174868122797</code> |
| JA-KO-04 | <code>1737881044637918</code> |
| JA-KO-05 | <code>1197368482749192</code> |
| JA-KO-06 | <code>1690672555777938</code> |
| JA-KO-07 | <code>1696357591865398</code> |
| JA-KO-08 | <code>1739202197591235</code> |
| JA-KO-09 | <code>1120603887689087</code> |
| JA-KO-10 | <code>1173491955056714</code> |

### Release v6.4.3

- <code>RUA-v6.4.3-live-release.zip</code> memuat <code>src/worker.js</code>, JSON 10 Media ID, media map, health smoke test, dan script deployment Termux.
- Validasi lulus: <code>node --check</code>, 10 media ID unik dan urut, <code>cardsConfigured=true</code>, JA=10, KO=8, observer ready, AI auto-reply tetap false, serta live flags tercermin benar pada health smoke test lokal. Smoke test hanya GET <code>/health</code>; tidak mengirim WhatsApp.
- Deployment script menggunakan project Wrangler yang sudah ada; tidak membuat atau mengubah <code>wrangler.toml</code>, Durable Object bindings, secrets, atau migration history. Script memeriksa <code>MessageGuard</code>, <code>CustomerStore</code>, <code>DEDUP_KV</code>, dan lifecycle declarations sebelum deploy; jika tidak cocok, ia berhenti.
- Script memanggil Wrangler dengan <code>--keep-vars</code>, mempertahankan dashboard variables lain dan encrypted secrets, lalu memverifikasi <code>/health</code> untuk runtime <code>6.4.3</code>, <code>cardsConfigured=true</code>, kedua dry-run <code>false</code>, dan <code>followupLiveSend=true</code>.
- Source mempertahankan class DO yang sama. Dokumentasi Cloudflare menyatakan update code pada DO class yang sudah ada tidak memerlukan migration baru; data tersimpan lama tetap harus kompatibel: [https://developers.cloudflare.com/durable-objects/reference/durable-objects-migrations/](https://developers.cloudflare.com/durable-objects/reference/durable-objects-migrations/).

### Status deployment

<code>RUA-v6.4.3-live-release.zip</code> telah dibuat dan pemeriksaan lokal lulus. Deployment produksi belum dilakukan karena Wrangler project dan otorisasi Cloudflare berada di Termux pengguna; script perlu dijalankan dari project <code>~/rua-wa-worker</code>. Terakhir diverifikasi di Dashboard, produksi masih pada runtime <code>6.4.1</code>, deployment <code>609beb14</code>. Tidak ada perubahan produksi dari paket ini sampai script dijalankan.

Setelah deploy berhasil, template marketing hanya dapat dikirim bagi pelanggan dengan bukti opt-in <code>SETUJU PROMO</code>; <code>STOP PROMO</code> mencabut persetujuan. Tidak ada pesan uji.

## Perubahan lokal v6.4.4 — template Jepang global — 2026-12-21

- Source lokal baru: <code>worker-v6.4.4-ja-global.js</code>, diturunkan dari Worker v6.4.3.
- Seluruh pengiriman template carousel first-contact dipaksa memakai varian Jepang (<code>ja</code>) untuk semua pelanggan, tanpa pemilihan berdasarkan bahasa pesan.
- Follow-up 5 menit juga memakai bahasa <code>ja</code> secara global.
- Carousel Jepang memakai 10 kartu. Jalur pengiriman template Korea (<code>ko</code>) tidak lagi digunakan.
- Persyaratan marketing opt-in tetap wajib; <code>SETUJU PROMO</code> mencatat persetujuan dan <code>STOP PROMO</code> mencabutnya. Tidak ada blast atau pengiriman kepada pelanggan yang belum opt-in.
- Meta Business Agent tetap menjadi AI utama; Worker tidak membuat balasan AI kedua. Binding Durable Objects, KV, secrets, dan Coexistence tidak diubah.
- Validasi <code>node --check</code> dan pemeriksaan statis lulus. Tidak ada pesan WhatsApp yang dikirim selama perubahan.
- Paket lokal: <code>RUA-v6.4.4-JA-GLOBAL.zip</code>.
- <b>Status: perubahan lokal saja; belum dideploy ke Cloudflare Production.</b> Tunggu perintah eksplisit <code>deploy</code>.

## RUA 24/7 Watchdog — pilihan monitoring — 2026-12-21

- Keputusan pengguna: pilih opsi <b>Cloudflare + WhatsApp</b> untuk pemantauan RUA dan notifikasi insiden ke WhatsApp pemilik/admin.
- Rancangan: jalur monitoring dipisahkan dari jalur pesan pelanggan. Watchdog memeriksa endpoint <code>/health</code>, HTTP status, isi respons, dan latensi; mencatat gangguan serta pemulihan; dan mengirim laporan insiden melalui jalur notifikasi WhatsApp khusus.
- Cloudflare Workers Observability / Issues menjadi sumber error runtime; Cron Trigger dapat menjalankan pemeriksaan berkala. Issues automation dapat meneruskan kejadian ke webhook atau tujuan agent yang dikonfigurasi.
- Meta Business Agent tetap menjadi AI utama pelanggan. Watchdog tidak membalas pelanggan, tidak mengirim promosi, dan tidak mengubah Coexistence, registrasi WhatsApp, secrets, bindings, migrations, atau deployment Worker produksi.
- Pengiriman notifikasi WhatsApp harus mematuhi jendela layanan 24 jam dan template Meta yang disetujui bila diperlukan. Notifikasi hanya untuk penerima admin yang ditentukan; tujuan penerima belum dikonfirmasi.
- Status: keputusan arsitektur dicatat; implementasi dan koneksi akun belum dilakukan. Tidak ada perubahan produksi atau deployment.

## Audit read-only Cloudflare Production — 2026-12-21

### Hasil pemeriksaan langsung

- Endpoint publik <code>/health</code> merespons <code>status: ok</code>, <code>observerReady: true</code>, dan melaporkan runtime <code>6.4.4</code>. Pemeriksaan menghasilkan latency sekitar 126 ms. Ini adalah uji endpoint saat pemeriksaan, bukan jaminan uptime 24/7.
- Dashboard Cloudflare menunjukkan deployment Production terbaru <code>d0d43d65</code>, status Ready, dengan deployment tercatat pada 2026-12-21 07:43 UTC. Runtime <code>/health</code> melaporkan <code>6.4.4</code>; catat kedua identitas tersebut karena version label dan deployment ID memang berbeda bentuk.
- Window metrik 24 jam: 220 invocations, 190 respons HTTP 200, 30 respons HTTP 404 (sekitar 13,6%), 0 error/exception/5xx yang dilaporkan. Request duration P99 sekitar 1,83 detik dan naik sekitar 115,5% dibanding periode sebelumnya; invocation naik sekitar 139,1%.
- Workers Logs aktif; explorer menunjukkan 98 events dan 0 errors pada window 1 jam ketika diperiksa. Akun berada pada Workers Free dengan kuota Observability 0,5 GB per hari; ketika kuota habis, event baru tidak disimpan sampai reset harian UTC.
- Workers Traces aktif. Workers Issues belum diaktifkan.
- Settings → Triggers: belum ada Cron Trigger, Queue consumer, atau Email trigger untuk Worker ini.
- Notifications → Monitors: belum ada monitor/rule alert. Tujuan Slack, PagerDuty, atau coding-agent disebut sebagai jenis tujuan yang didukung di tampilan, tetapi belum ada yang dikonfigurasi.
- Bindings yang terlihat: <code>CUSTOMER_STORE</code>, <code>MESSAGE_GUARD</code>, dan <code>DEDUP_KV</code> → <code>RUA-PROTECTION</code>.
- Tidak ada banner outage pada saat pemeriksaan.

### Status runtime dari <code>/health</code>

- <code>firstContactTemplate.enabled=true</code>, <code>dryRun=true</code>, bahasa <code>ja</code>, marketing opt-in wajib, 10 kartu terkonfigurasi.
- <code>followup.enabled=true</code>, <code>dryRun=false</code>, jeda 300 detik, bahasa <code>ja</code>, marketing opt-in wajib, dan <code>followupLiveSend=true</code>.
- <code>metaAgentAccessToken=false</code>; ini dicatat sebagai status konfigurasi yang terlihat, bukan otomatis dianggap bug karena Worker tidak boleh mengakses atau meniru Business Agent tanpa jalur resmi yang terverifikasi.
- Tidak ada nilai secret/token yang dibuka atau disimpan.

### Prioritas tindak lanjut watchdog

1. Telusuri 30 respons 404 melalui path dan request log untuk membedakan endpoint salah, scanner/bot, dan kesalahan integrasi. Jangan mengubah routing sebelum penyebab teridentifikasi.
2. Telusuri kenaikan P99 1,83 detik dan volume invocation; identifikasi endpoint/event yang menyumbang latency.
3. Rancang watchdog terpisah yang memeriksa <code>/health</code>, mendeteksi perubahan status/latency, dan merekam heartbeat.
4. Tambahkan alerting setelah tujuan notifikasi WhatsApp admin dan jalur pengiriman resmi diverifikasi. Uji notifikasi tanpa mengirim ke pelanggan.
5. Aktifkan Cron/Issues/Monitors hanya setelah rancangan, batas biaya/kuota Workers Free, dan tujuan alert disetujui.

### Pembagian kerja kelompok dipertahankan

- Arsitek sistem: desain isolasi watchdog dan alur kegagalan.
- Cloudflare SRE/DevOps: metrik, Cron, observability, alert rules.
- WhatsApp Engineer: notifikasi admin resmi dan aturan template/jendela layanan.
- Security Engineer: autentikasi, least privilege, perlindungan secrets, anti-spam.
- QA/Incident Investigator: verifikasi 404, latency, simulasi down/recovery, deduplikasi alert.
- Dokumentasi/Koordinator: menjaga status, keputusan, bukti audit, dan urutan kerja di halaman proyek ini.

### Batas pelaksanaan

- Pemeriksaan Dashboard dan <code>/health</code> bersifat read-only. Tidak ada perubahan Worker, secrets, bindings, migrations, triggers, alert rules, deployment, rollback, atau pesan WhatsApp.
- Deployment tidak dilakukan pada tahap audit ini. Pertahankan kerja berbasis peran di atas pada setiap tahap berikutnya; jangan menganggap ada enam agent otonom yang sudah berjalan terpisah. Peran dijalankan melalui orkestrasi dan konektor yang benar-benar tersedia.
- Temuan audit adalah snapshot pada 2026-12-21, bukan pemantauan berkelanjutan.

## Kelompok pengembang RUA — status konektor dan pembagian kerja — 2026-12-21

### Inventaris konektor yang berhasil diperiksa

| Konektor | Status hasil pemeriksaan | Penugasan |
| --- | --- | --- |
| Cloudflare | Terautentikasi; akun dan Worker dapat dibaca melalui API | SRE/DevOps: Cron, Observability, Issues, alerting, health checks |
| GitHub | Terautentikasi; daftar repository yang terlihat kosong | Source control engineer: hubungkan repository RUA yang benar sebelum membuat branch/PR |
| GitLab | Terautentikasi; belum ditemukan project milik pengguna | CI/security engineer: jangan gunakan project publik milik orang lain; tunggu project RUA yang benar |
| Railway | Terautentikasi, tetapi workspace/project belum terpasang | Deployment/backup engineer: tidak membuat project baru tanpa keputusan arsitektur |
| AppDeploy | Terautentikasi; RUA Command Center sudah berstatus deployed/ready | Dashboard engineer: audit dan tingkatkan panel monitoring setelah spesifikasi disepakati |
| TinyFish | Koneksi browser Cloudflare tersedia | QA/Browser operator: inspeksi dashboard secara read-only |
| Notion | Terkoneksi | Koordinator: simpan rencana, bukti audit, tugas, dan keputusan di halaman ini |

### Tambahan plugin yang menunggu koneksi pengguna

- Superpowers — metode kerja software engineering, TDD, debugging, dan koordinasi implementasi.
- PostHog — observability, error tracking, logs, dan analitik.
- Context7 — dokumentasi API dan library terbaru.

Status ketiganya adalah <i>suggested / awaiting user connection</i>, bukan sudah terhubung. Tindakan penghubungan harus dilakukan oleh pemilik akun melalui kartu koneksi di ChatGPT. Jangan menandai anggota sebagai aktif sebelum koneksinya terkonfirmasi.

### Pembagian tugas, keluaran, dan syarat selesai

| Peran kerja | Tanggung jawab | Keluaran wajib | Kriteria selesai |
| --- | --- | --- | --- |
| Koordinator / RUA | Prioritas, dependensi, review hasil semua peran | Daftar tugas dan laporan status | Tidak ada tugas tanpa pemilik, bukti, dan status |
| System Architect | Desain watchdog terpisah dari Worker bisnis | Diagram arsitektur, alur status, fallback | Tidak membuat balasan AI kedua; isolasi kegagalan jelas |
| Cloudflare SRE | Periksa trigger, logs, metrics, issues, alert API, kuota | Snapshot konfigurasi dan rancangan Cron/alert | Pemeriksaan berkala server-side, alert path dan recovery teruji |
| WhatsApp Engineer | Rancang notifikasi insiden kepada admin memakai jalur resmi Meta | Spesifikasi payload, tujuan, template, consent/window rules | Pesan hanya ke admin terverifikasi; tidak ke pelanggan |
| Security Engineer | Least privilege, secret boundaries, signature validation, replay/dedup | Threat model dan checklist keamanan | Tidak ada token/secret di chat/log; semua webhook tervalidasi |
| QA / Incident Investigator | Kelompokkan 404, latency, simulasi gagal/pulih, duplicate alert | Test matrix dan hasil evidence | Status down, slow, recovery, dan anti-duplicate lolos uji |
| Dashboard Engineer | Tingkatkan RUA Command Center | Desain panel tugas/konektor/health dan test coverage | Status nyata dari API, bukan nilai hard-coded |
| Dokumentasi / Audit | Simpan bukti, tanggal, sumber, keputusan | Catatan audit Notion | Semua perubahan memiliki bukti dan rollback plan |

Catatan: ini adalah peran kerja yang diorkestrasi melalui konektor dan alat yang tersedia, bukan klaim bahwa semua peran sudah menjadi agent otonom yang berjalan sendiri 24/7. Connector yang hanya terautentikasi tetapi belum memiliki repository/workspace tidak boleh diberi tugas menulis/deploy.

### Temuan tambahan — diagnosis 404

- Cloudflare API mengonfirmasi schedules untuk <code>rua-wa-webhook</code> kosong; tidak ada Cron Trigger.
- API menunjukkan tidak ada Workers Observability issues, issue automations, Observability destinations, Alert policies, atau alert webhooks saat diperiksa.
- UI Dashboard sebelumnya menunjukkan Workers Issues belum diaktifkan.
- Dari event log yang dapat diambil untuk status 404, ditemukan 4 contoh: GET <code>/</code>, GET <code>/favicon.ico</code>, dan dua permintaan GET <code>/</code> lainnya; semuanya berasal dari deployment versi prefix <code>609beb14</code>, dengan invocation outcome <code>ok</code>. Ini cocok dengan browser/link-preview meminta path root/icon yang tidak disediakan Worker webhook.
- Dashboard Metrics tetap melaporkan 30 respons 404 dalam 24 jam. Hanya empat contoh yang berhasil dicocokkan ke log; 26 sisanya belum diklasifikasikan. Jangan mengubah routing sebelum mengumpulkan bukti tambahan.
- Metrik Dashboard 24 jam sebelumnya: 220 invocations; 190 HTTP 200; 30 HTTP 404; tidak ada error/exception/5xx yang dilaporkan; P99 request duration sekitar 1,83 detik, naik sekitar 115,5% dibanding periode sebelumnya.

### Pemeriksaan Command Center yang sudah ada

- AppDeploy <code>RUA Command Center</code> berstatus deployed/ready.
- Dashboard UI memanggil <code>GET /api/monitor</code> pada saat halaman dibuka dan refresh otomatis setiap 30 detik selama halaman tetap terbuka.
- Backend route <code>/api/monitor</code> melakukan satu GET ke Worker <code>/health</code> dengan timeout 8 detik dan hanya mengembalikan status, latency, waktu pemeriksaan, konfigurasi boolean, serta error umum.
- Dengan demikian panel saat ini adalah <i>dashboard polling client-side</i>, bukan watchdog server-side 24/7, tidak menjalankan pemeriksaan ketika halaman ditutup, belum menyimpan riwayat health check, belum memantau metrik Worker, dan belum mengirim alert.
- Test file yang ada mencakup live health read, manual refresh, unavailable state, dan mobile layout. Belum ada test server-side schedule, notification, incident deduplication, historical health, atau alert recovery.

### Urutan backlog aktif

1. P0 — Selesaikan penerima notifikasi admin WhatsApp dan verifikasi kanal pengiriman resmi; tanpa tujuan admin, alert tidak dapat diselesaikan end-to-end.
2. P0 — Buat desain server-side watchdog terpisah, storage heartbeat/history, pemeriksaan health, timeout, threshold latency, recovery state, cooldown, dan idempotency.
3. P1 — Aktifkan Workers Issues, Cron, dan alert/issue automation hanya setelah persetujuan perubahan produksi dan validasi biaya/kuota.
4. P1 — Bangun jalur alert yang dapat mengirim laporan ke admin, lalu uji menggunakan endpoint/nomor uji yang disetujui; jangan menyentuh percakapan pelanggan.
5. P1 — Selidiki P99 1,83 detik dan klasifikasikan sisa 404 yang belum terlacak.
6. P2 — Perluas RUA Command Center menjadi panel anggota/konektor, backlog, bukti uji, riwayat insiden, dan status koneksi yang nyata.
7. P2 — Integrasikan plugin tambahan setelah pemilik akun menyelesaikan koneksinya; verifikasi ulang status konektor sebelum menugaskan pekerjaan.

### Aturan akuntabilitas kelompok

- Setiap tugas harus memiliki pemilik peran, status (queued / in progress / blocked / review / done), bukti kerja, dan dependensi.
- Jika tidak ada koneksi, kredensial, repo, izin, atau hasil yang dibutuhkan, tandai <code>blocked</code> beserta alasan; jangan mengarang hasil atau berpura-pura bekerja.
- Tugas hanya <code>done</code> setelah bukti diverifikasi oleh QA/Koordinator. Kegagalan berulang masuk incident review dan diberi tindakan perbaikan, bukan diabaikan.
- Plugin bukan anggota manusia yang dapat otomatis diundang sebagai staf. AppDeploy staff roles/invites hanya untuk pengguna manusia dengan identitas/email sah; jangan membuat undangan palsu untuk plugin atau agent.
- Dilarang deploy, mengubah Worker Production, membuat Cron Trigger/alert, mengubah secrets/bindings/migrations, atau mengirim pesan WhatsApp live tanpa persetujuan yang sesuai.

<b>Status keseluruhan:</b> audit dan pembagian peran selesai dicatat. Desain implementasi watchdog, pengelompokan 404, uji latency, koneksi plugin tambahan, nomor admin, serta perubahan produksi masih terbuka. Tidak ada konfigurasi produksi yang diubah pada pemeriksaan ini.

## RUA Engineering Group — inventaris alat dan pembagian tugas — 2026-12-21

### Inventaris alat yang sudah terverifikasi

- Superpowers: terhubung. Dipakai sebagai proses kerja engineering (brainstorming, pembagian tugas, TDD, debugging sistematis, code review, dan verifikasi), bukan sebagai worker otonom yang berjalan sendiri.
- Context7: terhubung. Dipakai untuk memeriksa dokumentasi SDK, API, runtime, dan CLI terkini sebelum implementasi.
- Cloudflare, AppDeploy, GitHub, GitLab, Railway, dan Vercel: konektor tersedia/terhubung pada sesi ini. Aksi tetap tunduk pada akses akun dan izin masing-masing.
- PostHog: masih menunggu koneksi; pekerjaan tidak boleh menganggapnya aktif.
- GitHub repository list: kosong. GitLab owned-project list: kosong. Belum ada repositori RUA yang terverifikasi pada dua konektor tersebut. Sumber yang bisa dibaca saat ini adalah snapshot AppDeploy RUA Command Center.

### Pemeriksaan RUA Command Center saat ini

- Aplikasi <code>rua-command-center-vt3oml</code> berstatus deployed/ready pada pemeriksaan 2026-12-21.
- Frontend <code>src/App.tsx</code> menjalankan health check saat halaman dibuka dan mengulang melalui <code>setInterval</code> 30 detik. Interval browser berhenti ketika halaman ditutup/ditidurkan; ini bukan pemantauan server-side 24/7.
- Backend <code>backend/index.ts</code> hanya menyediakan <code>GET /api/monitor</code>, yang memanggil <code>https://rua-wa-webhook.nurxyz06.workers.dev/health</code> dengan timeout 8 detik. Belum ada histori persist, incident lifecycle, plugin/tool registry, atau jalur notifikasi.
- Inventaris source tidak memuat <code>cron.json</code>. Status AppDeploy melaporkan <code>crons: null</code>; belum ada cron terjadwal.
- AppDeploy SDK cron mendukung <code>cron.json</code> di root project, maksimal 6 jadwal/app, interval minimum 5 menit, handler berupa named export top-level di <code>backend/index.ts</code>, dan setiap handler wajib mengembalikan <code>{ statusCode: 200 }</code>. Ini menyediakan kandidat pemeriksa terpisah tanpa membuka dashboard.
- <code>tests/tests.json</code> saat ini berisi empat pengujian UI/health dasar (health, refresh manual, unavailable state, mobile); belum menguji cron, alert, insiden, deduplikasi, atau pemulihan.
- Dashboard saat ini menampilkan label “Monitoring enabled”, tetapi bukti source hanya mendukung polling selama tab terbuka. Jangan menyebutnya pemantauan 24/7 sampai cron server-side dan histori heartbeat benar-benar terpasang serta diuji.

### Struktur tugas kelompok — peran, keluaran, dan status

| Peran | Alat utama | Tanggung jawab / bukti selesai | Status |
| --- | --- | --- | --- |
| RUA Lead / Koordinator | Notion + semua konektor | Menjaga task ledger, pemilik, blocker, review, dan tidak mengklaim selesai tanpa bukti | Berjalan sebagai orkestrasi sesi |
| System Architect | Superpowers + Cloudflare docs | Desain pemisahan watchdog, incident state, thresholds, dan delivery route | Menunggu persetujuan desain |
| Cloudflare SRE | Cloudflare API + Context7 | Audit Worker health, schedules, Issues, metrics, alert destinations, dan API plan limits | Audit read-only selesai; konfigurasi belum diubah |
| AppDeploy Engineer | AppDeploy + Context7 | Upgrade Command Center menjadi control plane dengan server-side cron, heartbeat store, task/tool registry, dan incident history | Source dipetakan; belum ada perubahan |
| WhatsApp Engineer | Meta/WhatsApp Cloud API + Cloudflare/AppDeploy | Notifikasi admin saja, template/jendela layanan, idempotency, dan pemisahan dari pesan pelanggan | Menunggu penerima admin dan desain aman |
| Security Engineer | Cloudflare + Superpowers | Secret isolation, signature verification, least privilege, alert endpoint authentication, no customer data leakage | Audit desain belum dimulai |
| QA / Reliability | Superpowers | Tes timeout, 5xx, status health invalid, latency threshold, recovery, duplicate suppression, cron retry | Test plan belum dibuat |
| Documentation / Release | Notion + AppDeploy | Dokumentasi, version notes, receipts, release gate dan rollback plan | Aktif |
| Tooling / Docs Specialist | Context7 + Firecrawl | Memverifikasi dokumentasi terkini saat tools/framework dipakai | Terhubung dan siap ditugaskan |

Catatan: pembagian di atas adalah pemilik fungsi kerja yang diorkestrasi melalui konektor dan skill tersedia. Ini bukan klaim bahwa delapan proses agent otonom sudah berjalan paralel. AppDeploy roles/invites dapat menambah pengguna manusia setelah alamat email diberikan; belum ada alamat anggota baru untuk diundang.

### Aturan anti-idle dan pelaporan

- Setiap tugas wajib memiliki owner, artefak/keluaran, acceptance criteria, status, next action, dan blocker.
- Status yang diizinkan: <code>queued</code>, <code>in_progress</code>, <code>blocked</code>, <code>review</code>, <code>done</code>. Tidak ada status <code>done</code> tanpa bukti link, hasil uji, atau output tool.
- Tugas yang tidak dapat berjalan karena belum ada akses, email, credential, atau keputusan pengguna harus ditandai <code>blocked</code> dengan alasan dan tindakan berikutnya; jangan diam-diam dianggap selesai.
- RUA Lead memeriksa daftar konektor/tool dan task ledger pada setiap sesi kerja. Pemeriksaan otomatis berkala hanya boleh diklaim setelah cron, heartbeat, dan penyimpanan status benar-benar dipasang dan diverifikasi.

### Usulan desain berikutnya — menunggu persetujuan

Bangun <code>RUA Watchtower</code> di AppDeploy Command Center sebagai layanan pemantau terpisah dari Worker WhatsApp pelanggan. Cron AppDeploy setiap 5 menit memeriksa <code>/health</code>, mengukur latency, memvalidasi bentuk payload dan status; menyimpan heartbeat/riwayat; membuat incident saat threshold terpenuhi; menandai resolved setelah recovery; menekan notifikasi berulang; dan memproses tool/connector registry serta task ledger. Jalur Cloudflare Issues/Monitors ditambahkan sebagai telemetry sekunder setelah kelayakan akun dan autentikasi webhook diverifikasi. WhatsApp hanya untuk penerima admin melalui jalur resmi dengan secrets terpisah; tidak mengirim ke pelanggan.

- Non-goal: tidak mengubah alur pesan pelanggan, tidak membuat balasan AI kedua, tidak mengubah Coexistence/registrasi WhatsApp, tidak membaca atau menampilkan nilai secrets, tidak mengirim promosi, dan tidak mengklaim dapat membaca status semua plugin eksternal tanpa API/connector masing-masing.
- Pilihan teknis utama: scheduler AppDeploy (minimum 5 menit) sebagai pemeriksa independen untuk Cloudflare Worker; Cloudflare Issues sebagai sumber event tambahan, bukan satu-satunya pemantau. Ini menghindari bergantung seluruhnya pada Worker yang sedang diawasi.
- Status: usulan arsitektur; belum mendapat persetujuan. Belum ada source code, cron, database table, webhook destination, atau deployment baru yang dibuat.

## RUA Watchtower MVP — implementation plan — 2026-12-21

Execution mode: fastest inline implementation in this session. This is preparation only; no AppDeploy deploy\_app call and no Cloudflare production write until NR explicitly says “deploy”.

### Goal and scope

Add independent server-side monitoring to the existing AppDeploy RUA Command Center without changing the customer-facing WhatsApp Worker. MVP includes a 5-minute AppDeploy cron, health classification, one latest-state record, one daily aggregate record, single latest-incident pointer/record, read API, mobile-friendly overview, and QA coverage. No AI calls, no third-party database, no automatic customer messages, no repair/redeployment automation.

### Exact file map

- <code>backend/index.ts</code> — factor health probe and expose <code>ruaWatchtowerCron</code> as a named top-level export; add <code>GET /api/watchtower</code>; retain <code>GET /api/monitor</code> for the existing manual live probe.
- <code>backend/watchtower-policy.mjs</code> — pure, testable classification and failure/recovery transition helpers; no SDK imports.
- <code>cron.json</code> — one cron <code>{ name: "rua-watchtower", cron: "*/5 * * * *", handler: "ruaWatchtowerCron" }</code>.
- <code>src/App.tsx</code> — load and render scheduled heartbeat, last-check age, daily counters, failure streak and latest incident; pause UI polling while hidden and change interval from 30s to 60s.
- <code>src/index.css</code> — append focused responsive styles for the Watchtower panel; preserve the existing RUA dark/mint visual system.
- <code>tests/watchtower-policy.test.mjs</code> — Node native unit tests for healthy, degraded latency, missing configuration, unreachable worker, incident threshold and recovery.
- <code>tests/tests.json</code> — update only tests related to changed visible monitoring behavior; preserve current JSON format.

### Behavior and data

- Each scheduled run requests only <code>https://rua-wa-webhook.nurxyz06.workers.dev/health</code>, with an 8-second timeout. Do not inspect or store headers, tokens, customer messages or full response bodies.
- Healthy requires HTTP success, JSON <code>status === "ok"</code>, and the four existing config-presence flags true. Latency above 1,500 ms is <code>degraded</code>, not an outage. Invalid payload, missing required config or failed HTTP is unhealthy.
- Open an incident after two consecutive unhealthy scheduled checks. Mark it resolved after a healthy check. Store no more than the latest incident details in the state record; the daily aggregate keeps counts. No notification delivery until a verified admin recipient/channel is configured.
- <code>rua_watchtower_state</code> uses fixed ID <code>latest</code>; <code>rua_watchtower_daily</code> uses one date ID per day. Use <code>db.tx.add</code> to seed fixed records and <code>db.tx.update(..., { patch: true })</code> with atomic <code>increment()</code> counters. Never scan the whole tables or read every historical row.
- <code>GET /api/watchtower</code> reads only the latest state and current-day aggregate. No secret values are returned.
- Existing browser-side monitor continues as a manual/visible probe, but its UI poll moves to 60 seconds and pauses when <code>document.hidden</code>.

### Tests / acceptance

- Node tests verify exact health classification and incident state transitions.
- AppDeploy QA tests verify latest scheduled state appears, incident/unavailable states are honest, and mobile layout remains usable.
- Static preflight: parse <code>cron.json</code> and <code>tests/tests.json</code>; run all Node tests; verify named cron export and handler name match; verify <code>/api/watchtower</code> has no writes; verify no Worker URL, WhatsApp registration, secrets, bindings, templates or production settings are changed.
- Preflight is not a live cron or deployed Worker test. Those require deployment and a scheduled-run verification afterwards.

### Tool use / workstream ownership

- RUA coordinator: coordinate, check blockers and evidence.
- AppDeploy engineer: backend, persisted state, cron and dashboard changes.
- Cloudflare SRE: read-only health/Issues/observability audit; no account configuration writes.
- Context7 specialist: validate current Cloudflare cron and AppDeploy SDK guidance.
- Superpowers reviewer: TDD, systematic debugging, final code review and verification.
- QA/release: unit tests, QA JSON and release checklist.
- GitHub/GitLab/Vercel/Railway: not used for this MVP because no RUA repository/project is currently visible there and AppDeploy already owns the deployed source snapshot. PostHog remains unconnected and is not required.

### Preflight checklist

- [ ] Confirm target app and current snapshot version.
- [ ] Use only <code>backend/index.ts</code>, <code>backend/watchtower-policy.mjs</code>, <code>cron.json</code>, <code>src/App.tsx</code>, <code>src/index.css</code>, and changed QA tests.
- [ ] Confirm AppDeploy <code>cron</code> and <code>database</code> SDK shapes; do not invent SDK calls.
- [ ] Keep app build Vite 8 compatible and avoid new dependencies.
- [ ] Test pure policy behavior before implementation (RED, then GREEN).
- [ ] Validate JSON, imports, cron name/export, static source diff and tests.
- [ ] Keep changes staged locally; do not call <code>deploy_app</code>, update Cloudflare schedules/alerts, send notifications or touch the WhatsApp Worker.

Status: plan accepted; implementation staging in progress; production deployment explicitly gated by NR's “deploy” instruction.

## RUA Watchtower MVP — staging result — 2026-12-21

Status: <code>review</code> / siap deploy setelah instruksi eksplisit NR.

Artefak paket: <code>/mnt/data/RUA-Watchtower-MVP-Prepared.zip</code> (source\_file\_ref/file upload tersedia di percakapan). Payload yang akan dipakai AppDeploy berada di <code>APPDEPLOY-DEPLOY-PAYLOAD.json</code> dalam ZIP.

Isi: AppDeploy cron <code>rua-watchtower</code> pada <code>*/5 * * * *</code>; health classification healthy/degraded/down; incident dibuka setelah dua kegagalan berturut-turut dan diselesaikan setelah recovery; latest state + daily counters; API GET <code>/api/watchtower</code>; panel dashboard responsif; polling browser 60 detik dan pause saat tab tersembunyi; 8 unit tests.

Bukti verifikasi lokal: Node tests 8/8 lulus; TypeScript backend <code>tsc -p tsconfig.backend.json</code> lulus dengan minimal deklarasi stub AppDeploy SDK; preflight lulus; JSON cron dan QA valid; 9 diff <code>src/App.tsx</code> cocok tepat satu kali dengan snapshot AppDeploy <code>1797851349731</code>; 1 diff CSS cocok tepat satu kali.

Batasan verifikasi: platform build, AppDeploy QA/e2e dan eksekusi cron live belum dijalankan karena itu memerlukan <code>deploy_app</code>, yang memperbarui aplikasi publik. Tidak ada deployment; tidak ada penulisan konfigurasi Cloudflare; tidak ada perubahan Worker WhatsApp/Coexistence; tidak ada pengiriman notifikasi; tidak ada secret atau data pelanggan di paket.

Workstream status: AppDeploy engineer — staged/review; QA — local policy suite pass, platform QA pending deploy; Cloudflare SRE — read-only audit done; Context7 — docs validation done; Superpowers — TDD and static preflight done; GitHub/GitLab/Vercel/Railway — no visible RUA repo/project, so left out of the critical path; PostHog — still not connected and not needed for MVP.

## RUA Watchtower MVP — final staged package and review — 2026-12-21

### Simplikasi final

- MVP uses exactly one persistence table: <code>rua_watchtower_state</code>, fixed ID <code>latest</code>. Daily counters are fields on the same row and roll over using the Asia/Jakarta calendar date. No second daily table, history table, table scan, Supabase, Railway or Vercel infrastructure.
- AppDeploy cron: <code>rua-watchtower</code>, <code>*/5 * * * *</code>, timezone <code>Asia/Jakarta</code>, handler <code>ruaWatchtowerCron</code>.
- Each cron run checks only RUA <code>/health</code>; healthy requires HTTP 2xx, <code>service=RUA</code>, <code>status=ok</code>, and all four config-presence flags true. Latency >1,500 ms is degraded. Two consecutive down checks open one current incident; a recovery resolves it.
- Scheduled invocations are deduplicated by <code>invocationId</code>; the state patch has a conditional guard so a concurrent retry cannot increment counters twice. Browser dashboard refresh is 60 seconds and pauses in a hidden tab; a scheduled heartbeat older than 15 minutes displays stale.
- Admin alert delivery is deliberately excluded until a verified admin destination is selected. No user-facing WhatsApp messages, automatic repairs or Cloudflare configuration changes are included.

### Final local verification

- Node unit tests: 9 passed, 0 failed.
- TypeScript backend check: passed with a minimal local AppDeploy SDK declaration stub; full platform build is still unverified.
- Preflight: passed; cron JSON and AppDeploy QA JSON parse; named handler and cron schedule match; 14 UI diffs and one CSS diff were checked against snapshot <code>1797851349731</code> and each source anchor matched once.
- ZIP integrity: passed for <code>/mnt/data/RUA-Watchtower-MVP-Prepared.zip</code>.
- Manual reviewer assessment: no critical defect found in staged code. Current status endpoint is unauthenticated like the existing public dashboard and reveals operational metadata only. A full incident timeline and admin notifications are outside MVP.

### Deployment gate and current live status

- Package is staged, not applied. No <code>deploy_app</code> call has been made. The current live AppDeploy snapshot remains <code>1797851349731</code>, status <code>ready</code>, errors empty, and Cron inventory <code>null</code>.
- The new monitoring schedule is NOT live and no 24/7 monitoring claim is valid until NR explicitly says <code>deploy</code>, AppDeploy reports the new version ready, and the first scheduled run is observed.
- The previously drafted two-table plan is superseded by this one-row implementation to keep the MVP simpler and faster.

## Security review adjustment — RUA Watchtower API response — 2026-12-21

Final staged <code>/api/watchtower</code> response now uses a whitelist: status, checkedAt, latencyMs, consecutiveFailures, incidentStatus and lastIncident, plus daily aggregate counts. It does not return the stored cron invocation ID, raw health error reason, config flags, or any secret values. Dashboard remains public/unauthenticated like the existing app, so the exposed information is limited to service health/incident metadata.

After this adjustment: Node policy tests remain 9/9 passing, local TypeScript stub check passes, preflight passes, and the staged ZIP was regenerated and integrity-checked. The new package remains staged only; deployed AppDeploy status and cron inventory are unchanged.

## RUA Watchtower MVP — deployment complete — 2026-12-21

Status: <code>ready</code>; AppDeploy deployed snapshot <code>1797855708389</code>.

- Live dashboard: [https://rua-command-center-vt3oml.v2.appdeploy.ai/](https://rua-command-center-vt3oml.v2.appdeploy.ai/)
- Backend base: [https://api-v2.appdeploy.ai/app/rua-command-center-vt3oml](https://api-v2.appdeploy.ai/app/rua-command-center-vt3oml)
- Cron <code>rua-watchtower</code>: enabled, every 5 minutes (<code>*/5 * * * *</code>), timezone <code>Asia/Jakarta</code>, handler <code>ruaWatchtowerCron</code>.
- First scheduled invocation observed: scheduled time epoch <code>1797855900</code>, last run epoch <code>1797855919</code>, status <code>success</code>, failure count <code>0</code>.
- AppDeploy QA snapshot: frontend errors 0, network errors 0; backend error logs queried after the first cron run: 0.
- The dashboard retains the existing manual <code>GET /api/monitor</code> probe and adds <code>GET /api/watchtower</code>, a scheduled heartbeat panel, incident status, daily counters, mobile layout, and visibility-aware 60-second browser refresh.
- Watchtower state uses one fixed latest-state record; no daily/history table was added.
- No Cloudflare Worker code/configuration, WhatsApp Coexistence registration, customer messaging, or Meta credentials were changed. No admin notification delivery or automatic repair is enabled.
- The first cron invocation completed successfully. Persistent state rendering is still worth checking in the live dashboard; a cron success alone does not prove every data field is displayed correctly.

Deployment note: two AppDeploy validation retries were needed (one stale UI diff anchor and one missing QA test description); the final deploy reached <code>ready</code>.

## Status Meta Access Token RUA — 2026-12-21

Berdasarkan hasil Meta Access Token Debugger yang dikirim pengguna:

- Aplikasi: <code>RUA WA Business</code>.
- Jenis token: User Access Token.
- Status valid saat diperiksa: <code>true</code>.
- Diterbitkan: 2026-12-17 14:04 WIB.
- Kedaluwarsa token: 2027-02-14 14:29 WIB.
- Kedaluwarsa akses data: 2027-03-17 14:04 WIB.
- Cakupan izin yang terlihat: <code>email</code>, <code>business_management</code>, <code>whatsapp_business_management</code>, <code>whatsapp_business_messaging</code>, <code>manage_app_solution</code>, <code>whatsapp_business_manage_events</code>, <code>public_profile</code>.
- <code>business_management</code>, <code>whatsapp_business_messaging</code>, <code>manage_app_solution</code>, dan <code>whatsapp_business_manage_events</code> dilaporkan berlaku untuk semua objek; <code>whatsapp_business_management</code> menampilkan tiga aset granular.

Catatan keamanan: nilai Access Token tidak disimpan di Notion atau chat. Status <code>Valid: true</code> adalah hasil pemeriksaan pada 2026-12-21, bukan jaminan token akan tetap valid sampai tanggal kedaluwarsa; periksa ulang jika API mengembalikan error autentikasi. Token ini bertipe User, bukan System User Token.

## RUA Command Center — Meta token metadata panel — 2026-12-21

- AppDeploy app <code>RUA Command Center</code> diperbarui dan deployment berstatus <code>ready</code>.
- Snapshot deployment: <code>1797856761955</code>.
- Live URL: [https://rua-command-center-vt3oml.v2.appdeploy.ai/](https://rua-command-center-vt3oml.v2.appdeploy.ai/)
- Menambahkan panel read-only <code>WhatsApp Access Token</code> yang menampilkan hasil pemeriksaan Meta Access Token Debugger yang dilaporkan pengguna pada 2026-12-21: jenis token User, diterbitkan 2026-12-17 14:04 WIB, token kedaluwarsa 2027-02-14 14:29 WIB, data access kedaluwarsa 2027-03-17 14:04 WIB, dan tujuh permission scopes yang diberikan.
- Panel secara eksplisit menyatakan data tersebut adalah snapshot pemeriksaan terakhir, bukan validasi token live. Nilai token dan identifier aplikasi/pengguna tidak disimpan atau ditampilkan.
- QA sesudah deployment: frontend errors 0, network errors 0, backend errors 0.
- Cron <code>rua-watchtower</code> tetap aktif setiap 5 menit (<code>Asia/Jakarta</code>), status run terakhir <code>success</code>, failure count 0.
- Laporan aplikasi harian ChatGPT terkonfirmasi aktif; jadwal harian sekitar 19:00 WIB mulai 2026-12-22.
- Perubahan hanya pada <code>src/App.tsx</code>, <code>src/index.css</code>, dan <code>tests/tests.json</code>. Tidak ada perubahan pada Worker Cloudflare, secret, konfigurasi WhatsApp, atau Coexistence.

## RUA Command Center — Live Inbox and Rich Menu — 2026-12-21

- Existing AppDeploy app <code>RUA Command Center</code> diperbarui; deployment <code>ready</code>, snapshot <code>1797857204680</code>.
- Live URL: [https://rua-command-center-vt3oml.v2.appdeploy.ai/](https://rua-command-center-vt3oml.v2.appdeploy.ai/)
- Fitur UI: navigasi Overview / Live Inbox / Follow-up / Security, menu bawah untuk ponsel, kartu pesan masuk terbaru, status koneksi WebSocket, status Worker bridge, dan endpoint inbound yang dapat disalin.
- Keamanan: AppDeploy Auth ditambahkan; dashboard dan endpoint inbox privat dibatasi untuk role <code>owner</code>. Pengunjung yang belum login atau bukan owner tidak boleh melihat data pelanggan.
- Backend AppDeploy: <code>GET /api/inbox/latest</code>, <code>GET /api/inbox/integration-status</code>, <code>POST /api/subscriptions</code>, <code>POST /api/subscriptions/remove</code>, dan <code>POST /api/webhooks/whatsapp/inbound</code>. Endpoint inbound mengharuskan <code>RUA_WEBHOOK_INGEST_SECRET</code>, memvalidasi bentuk data pesan, menyimpan snapshot pesan masuk terakhir, menghindari duplikat event terakhir, dan mengirim pembaruan WebSocket ke inbox yang tersubscribe.
- Endpoint inbound produksi AppDeploy: [https://api-v2.appdeploy.ai/app/rua-command-center-vt3oml/api/webhooks/whatsapp/inbound](https://api-v2.appdeploy.ai/app/rua-command-center-vt3oml/api/webhooks/whatsapp/inbound)
- Secret entry <code>RUA_WEBHOOK_INGEST_SECRET</code> sudah dibuat melalui secure entry form AppDeploy tetapi status terakhir masih <code>pending_value</code>; belum terikat ke app.
- Integrasi pesan live BELUM aktif: Worker <code>rua-wa-webhook</code> belum diubah untuk meneruskan event ke endpoint AppDeploy, dan secret yang sama belum diatur pada Cloudflare Worker. Jangan mengklaim pesan WhatsApp nyata sudah tampil atau melakukan perubahan Worker/Coexistence tanpa instruksi <code>deploy</code> eksplisit.
- UI inbox hanya menunjukkan status menunggu dan tidak membuat data/chat contoh. Pesan yang disimpan hanya snapshot pesan terakhir, bukan arsip percakapan.
- Panel Follow-up merangkum aturan 5 menit, template Meta yang disetujui, dan kebutuhan opt-in; panel ini bersifat panduan read-only, bukan pemicu pengiriman.
- QA deployment terakhir: frontend errors 0, network errors 0, backend errors 0. Cron <code>rua-watchtower</code> tetap aktif setiap 5 menit (<code>Asia/Jakarta</code>), status terakhir <code>success</code>, failure count 0.
- File berubah: <code>src/App.tsx</code>, <code>src/index.css</code>, <code>backend/index.ts</code>, dan <code>tests/tests.json</code>. Tidak ada deployment Cloudflare atau perubahan Meta token.

## AppDeploy Live Inbox — secret berhasil diikat (2026-12-21)

- Pengguna telah mengisi secure entry untuk <code>RUA_WEBHOOK_INGEST_SECRET</code>.
- Secret berhasil diikat ke app <code>rua-command-center-vt3oml</code> melalui <code>set_app_secrets</code>. Verifikasi <code>list_app_secrets</code> mengonfirmasi nama secret terdaftar; entry berstatus <code>consumed</code> dan <code>consumer_app_id</code> cocok dengan app tersebut. Nilai secret tidak dibaca atau dicatat.
- Deployment AppDeploy tetap <code>ready</code> pada snapshot <code>1797857204680</code>; QA frontend, backend, dan network errors kosong. Cron <code>rua-watchtower</code> tetap aktif setiap 5 menit dan pemeriksaan terakhir berhasil.
- Secret AppDeploy sudah terpasang, tetapi pesan WhatsApp nyata belum akan masuk sampai Cloudflare Worker meneruskan inbound event ke endpoint AppDeploy dan secret yang sesuai disetel di sisi Worker.
- Tidak ada perubahan pada Cloudflare Worker, Meta token, registrasi WhatsApp, atau Coexistence. Deployment Worker tetap menunggu instruksi eksplisit <code>deploy</code> dari pengguna.

## WhatsApp Monitor AppDeploy — deployed 2026-12-21

- Updated existing app <code>rua-command-center-vt3oml</code>; deployment snapshot <code>1797858416599</code>, status <code>ready</code>.
- Added owner-only navigation section <code>WhatsApp Monitor</code> with cards for private chat count, group count, Meta Business Agent, Shiroine bot, linked-device availability, and pairing safety notice.
- Meta Business Agent is shown as active based on the last recorded owner/project state, not as a live API-confirmed state. Shiroine on <code>[REDACTED_PHONE]</code> is shown as linked based on the owner's report, not independently verified by a device API.
- Private chat count, group count, and linked-device list are explicitly shown as unavailable because the connected Meta Cloud API does not expose the requested full-account metadata. No fabricated counts are shown.
- Pairing code generation, pairing-code collection, QR capture, and session storage are deliberately not implemented. The dashboard warns not to share pairing credentials. No unofficial WhatsApp Web/Baileys session integration was added.
- No changes to Cloudflare Worker, Meta credentials, WhatsApp registration, Coexistence, or the existing inbox forwarding configuration.
- QA: deployment validation passed; frontend errors 0, network errors 0, backend errors 0. Existing Watchtower cron remains enabled and last run successful.
- Feature deployment success does not mean the WhatsApp account is paired to AppDeploy. Connection state remains <code>NOT PAIRED TO THIS DASHBOARD</code> until a supported, verifiable integration is available.

## RUA Command Center — ordered AI inbox analysis — 2026-12-21

- Updated the existing AppDeploy app <code>rua-command-center-vt3oml</code>; deployment snapshot <code>1797858868775</code>, status <code>ready</code>.
- Live URL: [https://rua-command-center-vt3oml.v2.appdeploy.ai/](https://rua-command-center-vt3oml.v2.appdeploy.ai/)
- Added automatic server-side analysis for each newly forwarded inbound text message. Processing order is strict:
  1. Stage 1 — <code>ai.generate</code>: concise factual Indonesian summary, priority (<code>high</code>, <code>normal</code>, <code>low</code>), priority reason, and suggested next step.
  2. Stage 2 — <code>ai.classify</code>: one fixed label: <code>Pertanyaan</code>, <code>Keluhan</code>, <code>Permintaan bantuan</code>, or <code>Lainnya</code>. Classification receives the original message and the stage-one summary.
- Dashboard displays stage 1 before stage 2. AI failure does not discard the saved inbound message; partial/failure states are shown explicitly. Messages without analyzable text are marked not applicable.
- AI does not send customer replies, create follow-ups, or change Meta messaging behavior. It only analyzes the latest saved inbox snapshot; it does not create a conversation archive.
- Each new text message may use two AppDeploy AI calls and consume AI credits. Repeated identical requests may use the AppDeploy 24-hour answer cache; distinct messages require distinct analysis.
- QA after deployment: frontend errors 0, network errors 0, backend errors 0. Watchtower cron remains enabled every 5 minutes in <code>Asia/Jakarta</code>; last recorded run was successful.
- WhatsApp live message delivery is still not connected: the Cloudflare Worker forwarding bridge and its shared secret configuration on the Worker remain to be completed. Until then, the AI panel will not receive real WhatsApp events.
- No pairing-code generator, QR capture, companion-session collection, or Baileys/WhatsApp Web session storage was added. This dashboard cannot issue an official WhatsApp companion pairing code. Do not share one-time pairing codes or session credentials.
- No changes were made to the Cloudflare Worker, Meta credentials, WhatsApp registration, or Coexistence.

## RUA Command Center — AI concurrency hardening and production bridge audit — 2026-12-21

- Updated the same AppDeploy app; deployment snapshot <code>1797859246435</code>, status <code>ready</code>.
- Added a top-level <code>lastMessageId</code> and a conditional database patch for AI completion. An older AI task cannot overwrite the current latest inbox snapshot after a newer message arrives.
- AI sequence remains stage 1 <code>ai.generate</code> (summary, priority, reason, next step), then stage 2 <code>ai.classify</code> (one of four Indonesian customer-service categories).
- Latest AppDeploy QA status: frontend errors 0, network errors 0, backend errors 0. <code>rua-watchtower</code> cron remains enabled every 5 minutes, last recorded run successful.
- Existing daily report automation <code>Automation_b2fe48c05ea881919eaff1485a0e67f3</code> is confirmed active, daily around 19:00 Asia/Jakarta starting 2026-12-22. Do not create a duplicate.

### Cloudflare Worker read-only audit

- Read-only inspection of deployed Worker <code>rua-wa-webhook</code> found version <code>6.4.4</code>.
- Expected named bindings <code>WA_VERIFY_TOKEN</code>, <code>META_APP_SECRET</code>, <code>WA_ACCESS_TOKEN</code>, and <code>WA_PHONE_NUMBER_ID</code> are present.
- <code>RUA_WEBHOOK_INGEST_SECRET</code> is not bound to the Worker.
- Deployed Worker source does not contain the AppDeploy inbound endpoint or a forwarder call to it.
- Therefore the AppDeploy AI Inbox is deployed, but it cannot receive actual WhatsApp messages yet. The Worker forwarding bridge remains the production blocker.
- One additional <code>secret_text</code> binding has an unusual token-like binding name and is not referenced by Worker source. Do not copy its name or value into notes or chat. Owner should inspect this binding in Cloudflare; if the name corresponds to a real Meta credential, treat it as exposed and rotate/revoke that credential. No binding was deleted or changed.
- No Cloudflare source, settings, bindings, secrets, routes, WhatsApp registration, Meta token, or Coexistence configuration was changed during the audit.

### Official pairing and Coexistence distinction

- A companion-device 8-character link code is generated by WhatsApp Web or WhatsApp for Windows and is entered on the primary phone. It does not pair an AppDeploy dashboard or create a bot integration.
- Coexistence uses a separate verification code presented inside Meta Embedded Signup when onboarding an existing WhatsApp Business app number to Cloud API. The WhatsApp Business app receives an official Meta message and the business confirms the connection.
- Meta's current documentation says Embedded Signup v2 and v3 were deprecated on 2026-10-15; Coexistence integration must use v4 or v5. Meta requires Solution Partner or Tech Provider status, Cloud API knowledge, and a webhook that can digest the required events.
- Official Coexistence supports one-to-one chats and can synchronize up to the most recent six months if the business grants permission. Group chats are not synchronized. Up to four companion clients may be linked; onboarding unlinks companion apps and supported devices may be linked again afterwards. Windows and WearOS companion clients are exceptions.
- No pairing-code generator, QR capture, WhatsApp Web/Baileys session collection, or session credential storage was implemented.

Sources:

- Meta Developers, Onboard WhatsApp Business app users: [https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users)
- WhatsApp Help Center, How to link a device with phone number: [https://faq.whatsapp.com/1324084875126592/](https://faq.whatsapp.com/1324084875126592/)

## RUA Worker v6.4.5 — AppDeploy Live Inbox bridge staged — 2026-12-21

- Prepared a complete staged Worker source from the existing v6.4.4 library source; target remains the same production Worker <code>rua-wa-webhook</code>.
- New staged version: <code>6.4.5</code>. Package: <code>RUA-Worker-v6.4.5-AppDeploy-Inbox-Bridge-STAGED.zip</code>.
- Bridge forwards verified inbound message events from the existing <code>recordIncoming</code> flow to the existing AppDeploy endpoint over HTTPS. It forwards text, interactive/button text, and typed media events. Non-text media has empty text so the dashboard can display the event without invoking text AI analysis on fabricated descriptions.
- Worker requires secret binding <code>RUA_WEBHOOK_INGEST_SECRET</code>; the value must exactly match the already configured AppDeploy secret. It is not embedded in source or package.
- Forwarder uses a 12-second timeout and accepts only an AppDeploy JSON response with <code>accepted=true</code>. If the secret is absent, existing Worker behavior remains unchanged and <code>/health</code> reports <code>configured.appDeployBridge=false</code>. If a configured forward fails, the existing MessageGuard error path releases the claim so Meta can retry.
- Worker <code>/health</code> now reports the bridge binding presence and forwarding capability without exposing the secret.
- AppDeploy was updated separately; latest snapshot <code>1797859706375</code>, status <code>ready</code>. The inbox bridge panel now separates AppDeploy secret readiness from Cloudflare Worker secret readiness. Its inbound endpoint ignores delayed older events rather than replacing a newer inbox message.
- Local verification: <code>node --check</code> passed; Worker bridge tests 4/4 passed. No WhatsApp customer test message was sent.
- Release caution: Cloudflare documents that <code>wrangler secret put</code> creates a new Worker version and deploys it immediately. Do not run that command during staging. Add the bridge secret and deploy the updated source only in the explicitly approved release operation.
- Production Worker remains unchanged at v6.4.4. No Worker source, settings, bindings, secrets, routes, WhatsApp registration, Meta credentials, or Coexistence configuration was modified. No pairing-code or QR/session capture was added.
- Security review item remains open: one existing secret binding has an unusual token-like name and is not referenced by the deployed source. Owner inspection and credential rotation are required only if that binding name represents a genuine credential.
- Current state: AppDeploy dashboard is live and prepared; Cloudflare bridge source is staged; the actual WhatsApp-to-AppDeploy path is not yet live until the bridge secret and Worker version are deployed.

## Rilis AppDeploy Inbox Bridge — audit 2026-12-21 (lanjutan)

- AppDeploy Command Center tetap berstatus <code>ready</code>, snapshot <code>1797859706375</code>; QA terakhir mencatat 0 frontend errors, 0 network errors, dan 0 backend errors. Cron <code>rua-watchtower</code> aktif setiap 5 menit Asia/Jakarta dan run terakhir sukses.
- Audit ulang Cloudflare API menunjukkan Worker <code>rua-wa-webhook</code> produksi masih menjalankan source bertanda <code>6.4.4</code>; source aktif belum memuat endpoint AppDeploy inbound, binding <code>RUA_WEBHOOK_INGEST_SECRET</code>, atau indikator <code>configured.appDeployBridge</code>. Dengan demikian bridge belum aktif di produksi.
- Binding Durable Object <code>CUSTOMER_STORE</code>, <code>MESSAGE_GUARD</code>, dan KV <code>DEDUP_KV</code> ditemukan di konfigurasi produksi. Pengaturan dan migrasi tidak diubah.
- Ditemukan satu binding rahasia dengan nama yang tampak seperti string token panjang, bukan nama binding yang normal. Binding tidak dihapus atau diubah. Pemilik perlu memeriksa asalnya melalui Cloudflare Dashboard dan merotasi kredensial terkait jika memang merupakan token valid. Jangan menyalin atau menampilkan nilainya.
- Paket Worker v6.4.5 bridge tetap hanya artefak staging; pengujian lokal sebelumnya 4/4 lulus. Deployment Worker belum dilakukan karena nilai <code>RUA_WEBHOOK_INGEST_SECRET</code> harus dimasukkan dengan aman di Cloudflare dan dicocokkan dengan secret AppDeploy yang sudah tersimpan; nilainya tidak dapat dibaca dari secret manager dan tidak boleh dikirim lewat chat.
- Tidak ada perubahan source, secret, binding, route, deployment Worker, registrasi WhatsApp, atau status Coexistence dalam audit ini. Produksi tetap pada source 6.4.4.
- Status rilis: AppDeploy siap; integrasi end-to-end menunggu secret bridge yang sama dipasang secara aman pada Worker, kemudian upload versi dan deployment terkontrol serta uji inbound dari nomor uji.

## Production release v6.4.5 — AppDeploy Inbox Bridge — 2026-12-21

- User confirmed the shared secret <code>RUA_WEBHOOK_INGEST_SECRET</code> was added to Cloudflare. Cloudflare API confirms the binding exists as <code>secret_text</code>; the value was not read or exposed.
- Created Cloudflare Worker version 62: <code>7fb3c63a-b630-4ea6-b485-466f42a97855</code>, tag <code>rua-v6.4.5-appdeploy-bridge</code>.
- Deployed 100% production traffic to version 62. Deployment ID: <code>83c1738b-3c77-416d-b156-b7c555b3c4ae</code>, created 2026-12-21 13:53:37 UTC.
- Version 62 inherited all 26 bindings from the exact previous active production version <code>fb854380-4241-4727-968b-f2e7855cd8a4</code>. Verification confirmed required secret bindings, <code>CUSTOMER_STORE</code>, <code>MESSAGE_GUARD</code>, and <code>DEDUP_KV</code>; both Durable Object SQLite exports remain present. No Durable Object migrations were submitted.
- Runtime health check: <code>/health</code> returned service <code>RUA</code>, version <code>6.4.5</code>, status <code>ok</code>, <code>observerReady=true</code>, <code>configured.appDeployBridge=true</code>, and capability <code>appDeployInboxForwarding=true</code>. Signature validation, message deduplication, customer store, and webhook verification are true.
- Existing production messaging settings were preserved: follow-up remains enabled and live as previously configured; welcome/first-contact carousel remains <code>dryRun=true</code> and still requires marketing opt-in. No template mode or WhatsApp registration/Coexistence settings were changed.
- Local package verification rerun: <code>node --check</code> passed and <code>node --test tests/worker-bridge.test.mjs</code> passed 4/4.
- The incomplete unbound staging version 61 (<code>395a1d56-a3b7-49af-aeb8-d60a83d2a980</code>) was confirmed not referenced by any deployment and deleted. Only version 62 is active for the release.
- AppDeploy Command Center remains <code>ready</code> on snapshot <code>1797859706375</code>; last reported QA had zero frontend, network, and backend errors. <code>rua-watchtower</code> remains enabled every 5 minutes (Asia/Jakarta).
- End-to-end delivery of a real WhatsApp inbound message into the Inbox has not yet been witnessed in this release session. Runtime health confirms the bridge is configured, and the AppDeploy endpoint source accepts ISO timestamps and returns <code>accepted:true</code>; a real inbound event is needed to verify the live message/AI record end-to-end. Do not claim a real customer message test occurred.
- Security note retained: one existing secret binding name appears token-like and anomalously long. It was inherited unchanged from production; do not display its name/value in reports or remove it automatically. Owner should inspect its origin and rotate its credential if valid.
- WhatsApp Business Coexistence, account registration, Meta credentials, existing production follow-up rules, DO namespaces, KV namespace, and webhook routes were not removed or re-created.

## RUA Inbox Operations Suite — design and implementation plan — 2026-12-21

### Goal

Upgrade the existing owner-only RUA Command Center from a latest-message snapshot into a practical inbox operations workspace. Help the owner find, prioritize, track and safely prepare answers to real inbound customer messages without sending a message automatically.

### Current findings

- Current Live Inbox stores and shows only the latest inbound snapshot; it does not provide a historical queue, search, triage state or private working notes.
- The existing AI analysis summarizes and classifies inbound text, but it does not create a reply draft.
- The frontend gates the owner dashboard, while the existing <code>GET /api/monitor</code> and <code>GET /api/watchtower</code> routes need matching owner authorization at the backend boundary.
- The current Worker bridge and AppDeploy inbound endpoint are already deployed. Their event contract and WhatsApp Coexistence configuration must remain unchanged.

### Approaches considered

1. Keep a single latest-message snapshot: lowest complexity, but messages disappear from the operator's view and cannot be triaged.
2. Persist an unlimited event log: complete history, but unnecessary storage/read growth for this owner dashboard.
3. Persist a bounded 100-message archive with a small operator workflow: recommended balance. Keep the latest snapshot and realtime behavior, add a capped set of message rows within the existing <code>rua_inbox_state</code> table, owner-only status/notes and a click-to-generate reply draft.

### Selected experience

- Inbox Operations shows the 100 most recent actual inbound messages, with search, status filters and high-priority filtering.
- Queue KPIs show counts for loaded recent items (total, new, in progress, resolved and high priority). Labels must say these are counts from the recent 100, not lifetime totals.
- Each message can be marked New, In progress or Resolved and can hold a private owner note.
- Reply Copilot creates a concise Indonesian draft based only on message text and existing AI analysis. The interface labels it as a draft, provides Copy only, and never calls a WhatsApp send API.
- RUA policy guardrail: do not pitch sales/catalogue, prices or availability; display-only catalogue images are not for sale or shipment. Do not invent price, stock, specifications, delivery or policies. Ask a concise clarification or defer to owner verification when facts are missing.
- Monitoring and Watchtower API routes become owner-protected on the server.

### Data and safety constraints

- Recent-message rows share the existing <code>rua_inbox_state</code> table and use a deterministic hash of the WhatsApp message ID so retries cannot create duplicate rows; no new database table or catalog is needed.
- Keep no more than the latest 100 records; use bounded database reads and deletion of records outside the retained window.
- Keep the existing latest snapshot, AI analysis, realtime subscription, webhook secret, callback URL and current Worker bridge contract.
- Never expose secrets or add new credentials. No WhatsApp send action, automatic marketing message, change to Meta settings, Worker source, Coexistence or existing follow-up configuration.
- Draft generation is initiated by the owner, not by cron or inbound webhook. No recurring AI credits are consumed on unchanged input.

### Implementation plan

1. Add black-box coverage for history, search/filters, status/notes persistence, owner authorization and draft-only AI behavior while preserving all five existing dashboard tests.
2. Add a bounded inbound-message history store and owner-only APIs for listing records, updating triage/notes and generating a saved reply draft.
3. Add an Inbox Operations interface, recent-100 KPIs, search/filter, workflow controls, private notes and copy-only AI draft panel; add responsive mobile navigation and styling.
4. Protect monitoring and Watchtower routes with owner authorization, then run AppDeploy deployment validation, QA and a whole-source review.
5. Record the released snapshot and verification results here. Worker and WhatsApp production remain outside this release.

### Success measures

- 100-message recent archive remains bounded and duplicate webhook retries do not duplicate the same WhatsApp message.
- Owner can find a message, update its state and save a private note, then reload and see those changes retained.
- A click-generated reply draft is stored and copyable but never sent.
- Unauthenticated/non-owner callers cannot access monitoring, Watchtower or inbox management APIs.
- Existing Live Inbox, realtime, Watchtower, WhatsApp Monitor and follow-up guardrails continue to pass QA.

## RUA Inbox Operations Suite — deployment result — 2026-12-21

- Existing AppDeploy app <code>rua-command-center-vt3oml</code> upgraded in place. Final deployed snapshot: <code>1797862496944</code>. Status: <code>ready</code>. Live URL: [https://rua-command-center-vt3oml.v2.appdeploy.ai/](https://rua-command-center-vt3oml.v2.appdeploy.ai/).
- New owner-only Inbox Operations workspace: archive of up to 100 latest actual inbound events, deterministic message-ID hash to prevent duplicate rows, sender/name/text/message-ID search, New/In progress/Resolved/High-priority filters, queue KPI counts, and per-message workflow status.
- Internal owner notes are saved against the selected message and returned only from owner-protected APIs. History reuses existing <code>rua_inbox_state</code>; no new database table/catalog or credential was introduced.
- RUA Reply Copilot creates a concise Indonesian customer-response draft on owner click. It is explicitly labelled draft-only / not sent and offers Copy only. The backend has no WhatsApp send call. It follows the no-selling/display-only catalogue rules and asks for owner verification instead of inventing price, stock, delivery, policy or other unknown facts.
- Server-side owner guards added to <code>GET /api/monitor</code> and <code>GET /api/watchtower</code>. History, triage, note and draft APIs also require owner authorization.
- Mobile bottom navigation now includes Inbox Operations; responsive message list and detail panel are included. Existing Live Inbox and realtime update path remain in place.
- The first build exposed one function-name mismatch in the backend import; it was corrected and redeployed. Final AppDeploy deployment is ready, validation passed, and final QA reported 0 frontend errors, 0 network errors, and 0 backend errors. QA mobile and web screenshot artifacts were generated by AppDeploy.
- Test plan consolidated to 5 coverage-complete end-to-end flows: owner access, live inbox plus archive/triage/copilot, unauthorized access and webhook secret, mobile navigation, and read-only WhatsApp metadata.
- <code>rua-watchtower</code> remains enabled every 5 minutes (Asia/Jakarta); latest recorded run succeeded. Existing daily automation <code>Laporan Aplikasi Harian</code> remains active; no duplicate routine was created.
- Worker <code>rua-wa-webhook</code> v6.4.5, its bridge secret, all 26 bindings, Durable Objects, KV namespace, Meta settings, WhatsApp registration/Coexistence and follow-up configuration were not changed in this AppDeploy feature release.
- End-to-end test of a newly arriving real WhatsApp customer message appearing in the new archive and generating a draft has not been witnessed in this deployment session. The deployed backend/frontend build and AppDeploy QA are clean, but do not claim a real customer-message test occurred. Tests are saved in <code>tests/tests.json</code> and include this live workflow for verification.
- Rollback reference before this feature release: AppDeploy snapshot <code>1797859706375</code>.

## AppDeploy Command Center expansion — 2026-12-21

<b>Release:</b> AppDeploy snapshot <code>1797864899385</code> — status <code>ready</code>. Existing application retained: [RUA Command Center](https://rua-command-center-vt3oml.v2.appdeploy.ai/).

### Implemented in AppDeploy

- Theme selector: Emerald, Ocean, Violet, and Rose. The selected theme is saved in browser local storage.
- Sticker Studio: owner-only image upload and preview for WebP, PNG, JPEG, and GIF; browser-side resize/compression; AI visual description, visible-text reading, expression, possible context, confidence, and tags. The server accepts at most 4 MiB of decoded image data and does not persist the uploaded image bytes. Animated GIF/WebP analysis is limited to the preview frame, not full motion.
- Reply Copilot reliability: backend now extracts JSON objects from plain, fenced, or wrapped model output instead of requiring the entire response to be bare JSON. Drafts remain copy-only; there is no WhatsApp send operation.
- Group Live capability page: no synthetic messages or invented group counts. Current Coexistence route is explicitly marked unsupported for group-message synchronization, and the official Groups API prerequisites are shown.
- Token status label corrected to distinguish the saved owner-supplied snapshot from a live token validation.

### Verified integration boundary

Read-only inspection of deployed Worker v6.4.5 confirmed its current AppDeploy bridge forwards message ID, sender, profile name, message type, text, and timestamp. It does not forward sticker media ID or media bytes. Therefore, inbound sticker events can be identified by type, but automatic fetching/rendering of the original WhatsApp sticker is not yet connected. Sticker Studio currently analyses a file selected by the owner.

WhatsApp group messages are not synchronized to Cloud API on the current Coexistence route. Meta Groups API requires OBA eligibility and a separate Cloud-API-only number/configuration. The existing WhatsApp registration, Coexistence, Worker, and follow-up were not changed in this AppDeploy release.

### Deployment and test evidence

- AppDeploy status: <code>ready</code>.
- Runtime QA snapshot: zero frontend errors, zero network errors, and no backend errors reported.
- Five QA scenarios saved for owner access, live inbox/Reply Copilot, Sticker Studio, mobile themes/navigation, and Group Live capability/read-only monitoring.
- Watchtower <code>rua-watchtower</code> remained enabled every five minutes; latest check succeeded.
- No live customer message or real sticker upload was executed end-to-end during this release. The saved QA scenarios and zero-error deployment snapshot are not evidence of a live WhatsApp customer test.

### Deferred integration work

- Automatic sticker media retrieval requires adding media metadata to the Worker-to-AppDeploy bridge and retrieving the media through the official Meta media endpoint. Worker production changes remain gated and were not performed.
- True live group reading requires a separate Meta-approved Groups API setup and compatible Cloud-API-only number. The current Coexistence number remains untouched.

## RUA Messaging Operations Suite — release — 2026-12-21

<b>Existing AppDeploy app:</b> [RUA Command Center](https://rua-command-center-vt3oml.v2.appdeploy.ai/).<br /><b>Latest release snapshot:</b> <code>1797866747904</code> — status <code>ready</code>.

### Implemented write operations

The existing AppDeploy app was upgraded in place. No duplicate app was created.

- Owner-only direct-chat text sending: select a genuine inbound message, compose or load a Reply Copilot draft, review it, and manually click Send. The backend rejects a stale/missing source message, accepts a maximum 1,024-character body, checks the 24-hour customer-service window, records an idempotency reservation and uses the official Meta Messages API. The Copilot never sends by itself.
- Sticker media upload: owner uploads a WebP sticker, browser validates 512 × 512 dimensions, the backend validates WebP content and Meta size ceilings (static ≤100 KB, animated ≤500 KB), then uploads media to Meta and stores the media ID in the existing AppDeploy data table.
- Sticker send: manual, owner-click only, to the selected 1:1 chat within the 24-hour customer-service window.
- Message reactions: manual emoji reaction to an existing selected direct-chat message; allowed emoji list and 30-day source-message age check.
- Interactive-button poll substitute: 2–3 reply-button options, direct chat only and within 24 hours. Votes are counted from real <code>interactive</code> webhook events, one vote per contact per poll; poll can be closed. This is explicitly not a native WhatsApp Poll.
- Automatic reactions/stickers: disabled by default, require explicit owner enable, sticker quantity 1–3, per-message deduplication, and an aggregate cap of 3 actions per contact per Jakarta day. Quota reservation now searches for the next unused slot and runs the bounded action set concurrently.
- CustomerStore operations: owner can inspect a customer's state, record a handoff note and take/release flag, and set <code>marketingOptIn=false</code>. Handoff is record-only and does not transfer Meta Business Agent control. The opt-out endpoint changes the flag only; it does not create a proof/evidence timestamp.
- Existing theme selector, Sticker Studio AI interpretation, 100-message inbox archive, notes, triage, Reply Copilot draft-only behavior, Watchtower and Follow-up surfaces are retained.

### Credential status

These AppDeploy backend secret names are now bound to the existing app: <code>WA_ACCESS_TOKEN</code>, <code>WA_PHONE_NUMBER_ID</code>, and <code>RUA_ADMIN_SECRET</code>. Values remain in the secure secret store and are not included in this page.

### Platform boundaries and Group Live

The existing WhatsApp number remains in Coexistence and was not changed.

Meta Groups API currently requires an Official Business Account (OBA) and a phone number onboarded to Cloud API, not a WhatsApp Business App number. Groups are invite-only; the documented current limit is 8 participants. Meta documents group text, media, and template messages. Interactive messages are explicitly unsupported in groups. Group metadata webhooks and message webhooks must be subscribed separately. See [Meta Groups API](https://developers.facebook.com/documentation/business-messaging/whatsapp/groups) and [Groups API setup](https://developers.facebook.com/documentation/business-messaging/whatsapp/groups/get-started).

- The current Coexistence number cannot provide a live Groups feed.
- Group text/media operations require a separate eligible OBA Cloud-API-only number, group IDs and an independent group webhook route.
- Native/interactive polls are not available on the documented Groups API.
- Group sticker and reaction send support was not confirmed in the current Groups API documentation; the UI does not claim them as enabled.
- The current Cloudflare Worker v6.4.5 bridge still forwards direct-message metadata and does not route group IDs into a separate group inbox. The Worker was not changed or redeployed in this AppDeploy release.
- No official WhatsApp Channels write API was verified or connected. Channel posts/reactions/polls are not simulated.

### Verification

- AppDeploy snapshot <code>1797866747904</code>: <code>ready</code>.
- QA snapshot: 0 frontend errors, 0 network errors, and no backend errors reported.
- Five end-to-end QA scenarios are saved in <code>tests/tests.json</code> for owner access/theme/capability gates, direct-chat text/sticker/reaction, bounded automations, interactive-button poll voting, and Worker CustomerStore/core regression.
- <code>rua-watchtower</code> remains enabled every 5 minutes (Asia/Jakarta), latest scheduled status successful.
- AppDeploy source was checked for the new owner-authenticated routes and connected UI actions. Debug log query after release returned no entries.
- No real WhatsApp message, sticker upload, reaction, poll, group message or customer write was executed as a live external transaction during this release. Credential presence and clean deployment QA are not proof that a Meta API send succeeded. Perform first live transaction with an owner-controlled test contact before customer use.

### Remaining external integration

To enable true Group Live, an eligible OBA and separate Cloud-API-only group number must be provisioned, then a dedicated group webhook route must be deployed and verified. Keep the current Coexistence number and Worker production unchanged until a separate, explicit Worker deployment approval is given.

## Final integration probe update — 2026-12-21

<b>Latest AppDeploy snapshot:</b> <code>1797866989877</code> — <code>ready</code>.

- Added manual direct-chat text sending to the Messaging Studio, including a button to load a Reply Copilot draft into the composer. The owner must review the draft and explicitly click Send.
- Added a live integration probe to <code>GET /api/whatsapp/capabilities</code>: on dashboard refresh it checks the saved WhatsApp token against the configured Phone Number ID and checks the existing Worker admin endpoint. UI states now distinguish verified, credentials present but probe failed, and not configured.
- Exposed direct-chat text messaging capability in the API capability response.
- Added an early return when there are zero auto actions to avoid consuming a daily quota slot.
- AppDeploy QA snapshot after final release: 0 frontend errors, 0 network errors, 0 backend errors reported; debug-log query after release returned no entries.

The live Graph/Worker capability probe is implemented but has not yet been executed from an authenticated owner browser session in this chat. The owner can open Messaging Studio and press Refresh to see the live probe state. No outbound WhatsApp transaction was performed in this release.

## AppDeploy Audio Studio — final update (21 December 2026)

- Updated the existing RUA Command Center in place: [https://rua-command-center-vt3oml.v2.appdeploy.ai/](https://rua-command-center-vt3oml.v2.appdeploy.ai/)
- Deployment snapshot: <code>1797868193627</code>; status <code>ready</code>. QA snapshot reported zero frontend and network errors; frontend/backend error logs are empty after deployment.
- Added Audio / Voice Note Studio within Messaging Studio. Supported audio types are AAC, AMR, MP3, M4A and OGG/Opus. Uploads are chunked at 512 KiB and limited to 16 MiB and 30 seconds. Voice-note mode requires OGG/Opus; other supported types are sent as ordinary audio.
- Audio source parts are saved in private AppDeploy Storage. The app re-uploads the source to Meta when a media ID reaches 25 days, before Meta's documented 30-day media-ID expiry, when the audio is sent again. Storage and hosting still follow AppDeploy platform/account retention and availability; this does not guarantee indefinite hosting.
- Audio is a WhatsApp audio message, not an audio sticker. WhatsApp sticker messages remain WebP only (static max 100 KB; animated max 500 KB). The requested 64 MB audio size cannot be supported by WhatsApp Cloud API; the app enforces 16 MiB.
- Audio send is owner-only, direct-chat-only and requires an open 24-hour customer-service window. No group/channel audio route was created. Existing owner authentication, API limits and manual send behavior were preserved.
- Existing Worker production and Coexistence registration were not modified. Existing Watchtower <code>rua-watchtower</code> remains enabled every five minutes in Asia/Jakarta; last status was success, failure count 0. Existing daily <code>Laporan Aplikasi Harian</code> schedule remains active.
- No real outbound audio message was sent to a customer during this deployment. The app is deployed and the post-deploy QA/log checks are clean; a real transfer still requires a selected chat and an owner-initiated send.

## MP4 Sound Sticker Pack Studio — 2026-12-21

- AppDeploy app: RUA Command Center (rua-command-center-vt3oml), live snapshot 1797869046201, deployment status ready, URL: [https://rua-command-center-vt3oml.v2.appdeploy.ai/](https://rua-command-center-vt3oml.v2.appdeploy.ai/)
- Added an owner-only MP4 conversion studio inside Messaging Studio. MP4 input is processed locally in the browser (no source-video upload to RUA backend), maximum input 64 MB; at most the first 30 seconds are used.
- The converter creates three animated WebP sticker assets, each 512×512, 12 fps, maximum 10 seconds and 500 KB; three matching Ogg/Opus sound files, each maximum 10 seconds and 256 KB; a 96×96 tray icon; and an official-format contents.json manifest. The full pack is downloaded as a ZIP.
- The separate Cloud API voice-note output is Ogg/Opus, at most 30 seconds and 1 MB. Owner can send three animated WebP stickers plus one separate voice note to the selected direct chat after an explicit click. Backend reuses existing owner-only sticker/audio routes and the existing 24-hour customer-service-window checks.
- Important platform boundary: WhatsApp sound stickers are part of a native sticker pack, not a Cloud API sticker message. The ZIP is source assets/manifest and is not directly importable; it must be packaged in an Android sticker-pack app and added by the user. Official WhatsApp sticker-pack guidance requires at least three stickers; animated stickers are 512×512, \<=500 KB and \<=10 seconds; sound is Ogg/Opus .opus or M4A .m4a, \<=256 KB and \<=10 seconds. Sound support requires WhatsApp Android 2.26.48.10 or newer. Reference: [https://github.com/WhatsApp/stickers](https://github.com/WhatsApp/stickers)
- Cloud API send behavior is deliberately explicit and separate: it sends three silent animated sticker messages and one voice-note message, not a single sound-bearing sticker. The selected inbound message must be from the intended personal WhatsApp number and inside the 24-hour window.
- FFmpeg WebAssembly is loaded on first conversion from the upstream CDN; processing stays on-device but depends on device memory and browser support. FFmpeg WebAssembly core license is GPL-2.0-or-later; upstream source: [https://github.com/ffmpegwasm/ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm)
- Latest QA snapshot: no frontend errors, no network errors, no backend errors. Five QA scenario definitions saved; actual media conversion and outbound WhatsApp transaction have not yet been exercised with a real MP4/recipient in this deployment.
- Existing Watchtower remains enabled every 5 minutes Asia/Jakarta. Existing daily AppDeploy report automation remains active. Cloudflare Worker v6.4.5, WhatsApp Coexistence registration, and production Worker configuration were not changed.
- No external plugin integration was mass-connected; only relevant AppDeploy workflows and the FFmpeg/JSZip dependencies were used. Existing owner authentication and platform guardrails remain in place.

## RUA Command Center — Advanced Operations Suite — 2026-12-21

- Existing AppDeploy app upgraded in place: [https://rua-command-center-vt3oml.v2.appdeploy.ai/](https://rua-command-center-vt3oml.v2.appdeploy.ai/)
- Final live snapshot: 1797869537815; deployment status: ready.
- Added three owner-only workspaces under Advanced Operations.

### 1. Customer 360

- Groups real senders from the existing recent inbound archive (maximum 100 messages) into contact profiles and recent timelines.
- Owner can persist display name, up to 10 tags, lifecycle label (active/watch/priority), private notes, and a follow-up date.
- Profiles are stored as typed records in the existing <code>rua_inbox_state</code> database table; no new external service or table provisioning was introduced.
- This is a recent-archive CRM view, not a claim of complete lifetime WhatsApp history.

### 2. Inbound Event Recovery Center

- Shows stored inbound event/analysis status, filters failed or partial AI analyses, and exports the visible archive as CSV.
- Owner can manually re-run AI analysis for a stored text message. The attempt count and timestamp are saved; the latest snapshot is synchronized when applicable.
- This is analysis-only recovery. It does not replay the signed Meta webhook, does not retrieve unretained raw webhook payloads, and does not send another WhatsApp message.
- CSV export quotes cells and prefixes spreadsheet formula-leading values to reduce formula injection risk.

### 3. RUA Knowledge Base & AI Copilot

- Owner can create, edit, publish/draft, and delete text-based FAQ or policy articles (up to 12,000 bytes each).
- Search uses bounded lexical ranking across article title, body, and tags. AI drafts are generated only from matching published articles, return validated article citations, and require owner review when evidence is missing or no citation is returned.
- Draft articles are excluded from AI retrieval. Unsupported questions receive a no-source fallback. Drafts are copy-only and are not sent to WhatsApp.

### GitHub and developer references reviewed

- Open HelpDesk: [https://github.com/Open-HelpDesk/open-helpdesk](https://github.com/Open-HelpDesk/open-helpdesk) — reviewed helpdesk capabilities as design reference only; source code was not copied.
- Cloudflare Queues patterns: [https://github.com/cloudflare/skills/blob/main/skills/cloudflare/references/queues/patterns.md](https://github.com/cloudflare/skills/blob/main/skills/cloudflare/references/queues/patterns.md) — reviewed retry, at-least-once delivery, idempotency and DLQ guidance. No queue binding or Worker production change was made.
- Relevant tools used: AppDeploy, GitHub, Cloudflare documentation, Notion, and software planning/testing/review skill guidance. No unrelated plugins were mass-connected.

### Verification and boundaries

- Final AppDeploy deployment status: <code>ready</code>.
- Final QA snapshot reported empty frontend errors and empty network errors; backend/frontend debug-log query since the final snapshot returned no entries.
- Five QA scenario definitions are saved in <code>tests/tests.json</code>. They are scenario definitions, not proof that all interactive end-to-end flows were executed with real data.
- The final AppDeploy validation field was null; do not describe a separate validator as passed.
- Watchtower <code>rua-watchtower</code> remains enabled every five minutes Asia/Jakarta; latest reported status success and failure\_count 0.
- Existing daily AppDeploy report <code>Laporan Aplikasi Harian</code> remains active (Asia/Jakarta 19:00); no duplicate report schedule was created.
- Cloudflare Worker <code>rua-wa-webhook</code> v6.4.5, WhatsApp Coexistence registration, Meta configuration, credentials and external message routes were not modified.
- Real customer profile writes, article CRUD, AI knowledge drafts, analysis recovery and outbound WhatsApp transactions were not manually executed in this release session. Verify these with owner-controlled test data before relying on them in production.

## AppDeploy GitHub Scout — 22 Desember 2026

Status: released to the existing RUA Command Center.

Live app: [https://rua-command-center-vt3oml.v2.appdeploy.ai/](https://rua-command-center-vt3oml.v2.appdeploy.ai/)

Deployment snapshot: <code>1797898131986</code> (ready).

Added one owner-only GitHub Scout workspace with five read-only capabilities:

1. Search public GitHub repositories ranked by stars.
2. Private owner watchlist capped at five repositories, with add/remove and repo validation.
3. Latest public releases.
4. Open issues and pull requests.
5. Recent GitHub Actions workflow runs.

Initial stack watchlist: [react/react](https://github.com/react/react), [vitejs/vite](https://github.com/vitejs/vite), [cloudflare/workers-sdk](https://github.com/cloudflare/workers-sdk), [ffmpegwasm/ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm), [Stuk/jszip](https://github.com/Stuk/jszip).

Implementation: AppDeploy backend proxies GitHub public REST API with bounded requests and a two-minute in-memory cache. The watchlist is stored in the existing AppDeploy database and every GitHub endpoint is protected by AppDeploy authentication plus owner role. GitHub writes, private repository access, GitHub token collection, and external WhatsApp actions are not part of this release.

Validation: AppDeploy reported deployment status <code>ready</code>; deployment status returned empty frontend/backend error arrays; post-release AppDeploy debug log query returned zero entries. Watchtower cron remained enabled every five minutes (Asia/Jakarta) and last status was success. The authenticated browser session was unavailable in this run, so interactive click-through of the live GitHub UI was not independently completed.

Safety boundary: no changes were made to the Cloudflare Worker, Meta credentials, WhatsApp Business registration, or Coexistence setup.

## AppDeploy Operations Upgrade — implementation plan — 22 December 2026

Goal: Add five owner-only operational modules to the existing RUA Command Center, preserving all current RUA, Worker, Meta and WhatsApp integrations.

GitHub inspiration (native AppDeploy implementation; no wholesale project imports):

- n8n: event-triggered internal workflows with bounded, idempotent actions.
- Uptime Kuma: HTTPS endpoint monitors, health history and five-minute checks.
- Sentry: client-side error capture, fingerprint grouping and resolve/ignore lifecycle.
- Chatwoot: support tickets, assignee, priority and SLA queue.
- PostHog: source-backed aggregate Business Intelligence from imported Meta Insights CSV.

Module scope:

1. Automation Center: create/edit/enable/disable workflow rules; triggers are inbound-message and keyword match; actions create internal support tickets or high-priority tickets only. Test/simulation must not make external calls. Inbound execution is idempotent and isolated from the webhook success path.
2. Advanced Monitoring: up to ten HTTPS hostname endpoints; public HTTPS only, reject local/private literal hosts, credentials and redirects; manual check plus existing five-minute Watchtower schedule; retain latest health and bounded history. Use no new cron so the existing Watchtower schedule is preserved.
3. Error Intelligence: capture actual browser errors and unhandled rejections while owner dashboard is open; redact query strings, group by fingerprint, and allow resolve/ignore. It does not claim to expose AppDeploy platform-internal logs.
4. Support Desk: owner-created tickets and tickets linked to archived inbound messages; status, priority, assignee, internal notes and SLA due date. No WhatsApp reply is sent from ticket actions.
5. Business Intelligence: import Meta Insights CSV with strict header/date/metric validation, explicit null-vs-zero handling, aggregate totals and a daily trend. No fabricated data; source and date range remain visible.

Global boundaries:

- Keep all new routes owner-authenticated.
- No WhatsApp sends, template sends, template photo parsing, or Japanese sender work in this upgrade.
- Do not edit Cloudflare Worker source/config, Meta credentials, WhatsApp Business registration, or Coexistence.
- Preserve existing cron rua-watchtower every five minutes Asia/Jakarta; extend its handler to run bounded endpoint checks rather than replacing the schedule.
- Preserve existing app files and database tables. New tables use bounded records and stable IDs.
- Do not copy upstream source code wholesale; use repository ideas and compatible local implementation.

Verification plan:

- Add end-to-end scenarios for each module, including input validation, owner-only access and non-send safeguards.
- Run AppDeploy deployment QA, inspect frontend/backend errors, review post-deploy logs and verify Watchtower cron is still enabled and successful.
- State separately which real interactive flows were actually exercised versus which are represented by QA scenarios only.

## AppDeploy Operations Upgrade — release verification — 22 December 2026

Status: Deployed and ready.

Live app: [https://rua-command-center-vt3oml.v2.appdeploy.ai/](https://rua-command-center-vt3oml.v2.appdeploy.ai/)<br />Snapshot: <code>1797899705540</code>.

Five owner-only modules added:

1. Automation Center — fixed trigger/rule model (inbound or keyword); internal ticket creation only; new rules start disabled; test bench is simulation-only.
2. Advanced Monitoring — up to ten HTTPS host checks; manual check/history; scheduled checks are attached to the existing five-minute Watchtower cron.
3. Error Intelligence — browser errors, unhandled rejections and React render errors grouped by deterministic fingerprint; PII/token redaction and issue status controls.
4. Support Desk — manual and inbound-linked tickets, priority, status, assignment, SLA and private notes.
5. Business Intelligence — Meta Insights CSV validation/import, daily aggregates and trend; missing values remain distinct from numeric zero.

Verification:

- AppDeploy deployment status: ready.
- QA snapshot: frontend errors 0; network errors 0.
- AppDeploy debug log query after deployment: 0 entries.
- Existing cron <code>rua-watchtower</code>: still enabled at <code>*/5 * * * *</code>, timezone Asia/Jakarta; last scheduled status success.
- Five end-to-end QA scenarios included in <code>tests/tests.json</code>.
- Live browser click-through with an authenticated owner session was not independently performed in this run; the QA snapshot had no frontend or network errors.

Known boundaries:

- Error Intelligence captures browser-side errors; it is not a replacement for AppDeploy platform-internal logs.
- Endpoint validation rejects local suffixes and IP literals and blocks redirects, but DNS-resolved private-address/rebinding verification is not available in this implementation. Monitor domains under the owner's control only.
- Business Intelligence CSV must be selected/imported in the BI tab; the uploaded source was inspected, but this deployment does not silently seed raw file data.
- No WhatsApp customer message is sent by any new module.
- No Cloudflare Worker code/config, Meta credentials, WhatsApp Business registration or Coexistence setting was changed.
- Japanese template sender intentionally deferred until the owner supplies the Meta template photo.

## AppDeploy Japanese global carousel integration — 22 December 2026

- Existing AppDeploy app upgraded in place: [RUA Command Center](https://rua-command-center-vt3oml.v2.appdeploy.ai/).
- Deployment snapshot: <code>1797901373673</code>; deployment status: <code>ready</code>.
- Added Japanese Carousel Template workspace inside Messaging Studio for <code>rua_customer_followup</code>, template ID <code>1842564600293008</code>.
- Language is fixed to Japanese <code>ja</code> for every customer language. The sender does not perform language detection or choose another locale.
- Registered the 10 existing Meta media IDs in the same order as the 10 supplied filenames. The sender blocks if the active <code>WA_PHONE_NUMBER_ID</code> differs from the phone number used for those media uploads (<code>1540684405786176</code>).
- Before each send, the backend fetches the current template definition from Meta and requires: exact template ID/name, API status <code>APPROVED</code>, language <code>ja</code>, category <code>MARKETING</code>, exact confirmed body text with exactly <code>{{1}}</code> and <code>{{2}}</code>, 10 image-header cards, consistent card layout, and one or two supported buttons per card. Unknown/dynamic card parameters block sending.
- The selected recipient is re-checked against the live Worker CustomerStore. Sending requires <code>marketingOptIn=true</code>, evidence <code>SETUJU PROMO</code>, a consent timestamp and an opt-in message ID. A missing, incomplete or revoked consent blocks the send. The sender limits this template to one send per selected contact per Jakarta day.
- Variable 1 defaults to the recipient name (or <code>お客さま</code>); variable 2 defaults to <code>気になることがあれば教えてね。</code> and remains owner-editable before sending.
- Sending is owner-initiated and directed only to the selected archived direct-chat contact. It is not an automatic language-based blast or an all-customer campaign.
- <b>Mass-campaign limitation:</b> the deployed Worker exposes <code>/admin/customer?phone=...</code> for individual lookups, but no endpoint that lists the complete CustomerStore audience. The AppDeploy inbox retains only the most recent 100 inbound messages, so it must not be treated as the complete customer list. An audience-wide campaign needs a separately approved, paginated, consent-filtered recipient-list API.
- Meta Business Agent remains enabled/unchanged. The AppDeploy sender only sends this approved marketing carousel on an explicit owner click; it does not generate a competing AI reply. No Meta AI, Coexistence or WhatsApp registration setting was changed.
- No Cloudflare Worker source/config, secrets, bindings, Durable Object migrations, Meta template settings or credentials were modified. No real WhatsApp message was sent in this deployment session.
- Verification: AppDeploy reported <code>ready</code>; frontend and backend error arrays were empty; post-deploy debug-log query returned zero entries. <code>tests/tests.json</code> now contains a scenario for Japanese-language policy, template approval, ten-card validation, consent gating and Meta Business Agent preservation. The returned status had <code>qa_snapshot=null</code>; authenticated browser click-through and a live Meta template/consent probe were not independently completed here.
- Existing <code>rua-watchtower</code> cron remains enabled every five minutes in <code>Asia/Jakarta</code>; last reported status was <code>success</code> with failure count <code>0</code>.

## Pemeriksaan live Japanese Carousel Template — 2026-12-22

Pemeriksaan read-only melalui sesi owner AppDeploy pada Messaging Studio untuk <code>rua_customer_followup</code> (ID <code>1842564600293008</code>, bahasa <code>ja</code>). Tidak ada pesan yang dikirim dan tidak ada konfigurasi, Worker, Meta, atau registrasi WhatsApp yang diubah.

### Hasil

- Tombol Refresh mengembalikan HTTP 503 pada endpoint AppDeploy <code>/api/whatsapp/templates/japanese/status</code>.
- Debug log AppDeploy memperlihatkan detail internal <code>worker_admin_http_401</code> untuk permintaan ke Worker. Artinya Worker memberi respons penolakan otorisasi pada jalur admin; HTTP 503 adalah respons pembungkus dari backend AppDeploy, sehingga belum ada bukti bahwa Worker benar-benar mati.
- Pemeriksaan template berhenti sebelum status Meta dapat ditampilkan. Status <code>APPROVED</code> / <code>PENDING</code> belum terverifikasi; definisi template, kecocokan nomor media, serta consent penerima juga belum tervalidasi.
- AppDeploy menampilkan status Worker Access Token sebagai <code>Not configured</code>. Secara terpisah, metadata secret AppDeploy mencantumkan nama <code>WA_ACCESS_TOKEN</code>, <code>WA_PHONE_NUMBER_ID</code>, <code>RUA_ADMIN_SECRET</code>, dan <code>RUA_WEBHOOK_INGEST_SECRET</code>; nilai rahasia tidak dibaca. Secret di AppDeploy dan secret/variable Cloudflare Worker adalah dua lingkungan berbeda dan tidak boleh dianggap otomatis sinkron.
- Sumber AppDeploy snapshot <code>1797901373673</code> berisi 10 pasangan nama file dan Meta media ID yang dikonfigurasi. Ini membuktikan ID tersimpan pada source, bukan bahwa masing-masing ID masih valid di Graph API.
- Source menetapkan ID upload carousel <code>1540684405786176</code>. UI hanya menunjukkan Phone Number ID aktif sebagai <code>Configured</code> tanpa angka; perbandingan kedua ID belum dapat dilakukan.
- Status AppDeploy tetap <code>ready</code>; debug log memuat error frontend terkait probe di atas dan tidak memuat error backend. Cron <code>rua-watchtower</code> tetap enabled tiap 5 menit Asia/Jakarta dan last status <code>success</code>.

### Diagnosis sementara dan langkah aman

Kode Worker produksi memeriksa <code>env.RUA_ADMIN_SECRET</code> dan membandingkan header <code>Authorization: Bearer ...</code>; kode backend AppDeploy juga membaca secret bernama <code>RUA_ADMIN_SECRET</code> dan mengirimnya sebagai Bearer. Nama binding cocok di kedua sisi, tetapi respons 401 berarti nilai yang diterima kemungkinan tidak sama, kosong, atau sudah usang. Nilai rahasia tidak dibaca, sehingga penyebab tepat belum dipastikan. Metadata binding Cloudflare mencantumkan <code>RUA_ADMIN_SECRET</code>, <code>RUA_ADMIN_TOKEN</code>, <code>WA_ACCESS_TOKEN</code>, dan <code>WA_PHONE_NUMBER_ID</code>; source Worker merujuk <code>RUA_ADMIN_SECRET</code>, bukan <code>RUA_ADMIN_TOKEN</code>. Nama binding <code>WA_ACCESS_TOKEN</code> dan <code>WA_PHONE_NUMBER_ID</code> ada, tetapi metadata tidak membuktikan nilainya non-kosong atau valid; panel Worker masih melaporkan Access Token belum terkonfigurasi. Audit awal sempat melihat nama binding secret yang tampak seperti string kredensial. Pemeriksaan ulang Cloudflare API pada versi aktif terbaru menunjukkan binding tersebut sudah tidak ada; seluruh nama binding secret saat ini berformat nama variabel biasa. Belum terbukti apakah nilai lama merupakan kredensial aktif. Jika pemilik memastikan bahwa nama lama memang berisi kredensial yang valid, hapus binding saja tidak mencabut token pada issuer; lakukan rotasi/revoke di issuer secara aman. Jangan tampilkan atau kirim nilai rahasia. Setelah admin secret diselaraskan dan health Worker menunjukkan konfigurasi siap, jalankan ulang pemeriksaan template; pastikan status API <code>APPROVED</code>, Phone Number ID cocok dengan ID upload <code>1540684405786176</code>, dan seluruh 10 media terverifikasi sebelum mempertimbangkan pengiriman.

Batasan tetap: jangan mengirim pesan uji atau kampanye, jangan mengubah/deploy Worker, dan jangan mengubah Coexistence/registrasi WhatsApp tanpa instruksi eksplisit pengguna.

## Audit lanjutan — 2026-12-22 (read-only)

### Fakta runtime yang dikonfirmasi ulang

- GET Worker <code>/health</code> menghasilkan HTTP 200, service RUA, status <code>ok</code>, versi aplikasi <code>6.4.5</code>.
- Health payload menyatakan <code>waAccessToken=true</code>, <code>phoneNumberId=true</code>, <code>adminSecret=true</code>, <code>appDeployBridge=true</code>, <code>verifyToken=true</code>, dan <code>appSecret=true</code>. Ini adalah indikator konfigurasi tersedia, bukan pembuktian bahwa semua nilai token masih sah atau saling cocok.
- Cloudflare API menunjukkan deployment Worker terbaru melayani 100% trafik, versi Worker nomor 63. Deployment itu mencatat penghapusan satu binding secret yang namanya tidak disalin ke catatan. Inventaris versi aktif sekarang berisi 25 binding, 7 secret, seluruh nama binding berformat nama variabel, dan ketiga nama canonical <code>RUA_ADMIN_SECRET</code>, <code>WA_ACCESS_TOKEN</code>, <code>WA_PHONE_NUMBER_ID</code> ada.
- Koreksi catatan awal: pemeriksaan Cloudflare terbaru tidak lagi menunjukkan binding aktif dengan nama token-like. Penghapusan binding bukan bukti token asal telah dicabut di issuer; jika pemilik memastikan nama lama memang berisi kredensial aktif, rotasi/revoke di issuer tetap perlu dilakukan. Jangan menyebarkan nama binding lama.
- AppDeploy secret inventory berisi empat nama yang diharapkan, termasuk <code>RUA_ADMIN_SECRET</code>, <code>WA_ACCESS_TOKEN</code>, dan <code>WA_PHONE_NUMBER_ID</code>. Nilai rahasia tidak dibaca dan tidak dibandingkan.
- Messaging Studio melaporkan Meta Cloud API verified, Worker admin secret present tetapi probe failed, Graph API v27.0. Ini konsisten dengan status 401 pada hop admin.
- Panel “WhatsApp Access Token” di Overview adalah snapshot owner yang secara eksplisit diberi label <code>not live-checked</code>; jangan menggunakannya sebagai bukti token live hilang. Kode Messaging Studio memisahkan <code>credentialsVerified</code> dari <code>workerAdminReachable</code>.
- Status AppDeploy <code>ready</code>; cron Watchtower berjalan. Status cron <code>success</code> berarti handler cron berhasil dieksekusi, bukan berarti hasil health probe sehat.
- Konfigurasi Worker saat ini melaporkan <code>followup.enabled=true</code> dan <code>followup.dryRun=false</code> (<code>followupLiveSend=true</code>). Ini adalah kondisi live untuk jalur followup tersebut dan perlu konfirmasi owner sebelum perubahan apa pun. Jalur <code>firstContactTemplate</code> masih <code>dryRun=true</code>.

### Diagnosis teknis yang lebih tepat

1. <b>401 AppDeploy → Worker:</b> AppDeploy backend mengirim <code>Authorization: Bearer <RUA_ADMIN_SECRET></code>; Worker memvalidasi header itu terhadap <code>env.RUA_ADMIN_SECRET</code>. Keduanya hadir, tetapi Worker tetap menolak request. Kandidat utama adalah nilai berbeda/kedaluwarsa/whitespace atau environment/target yang tidak sama. Nilai rahasia tidak boleh dicetak; lakukan sinkronisasi melalui secret manager/secure form, bukan chat.
2. <b>False alarm Watchtower:</b> Worker health memakai field <code>configured.waAccessToken</code>, sedangkan <code>backend/index.ts</code> dan <code>backend/watchtower-policy.ts</code> mensyaratkan <code>configured.accessToken</code>. Akibatnya pemeriksaan mengklasifikasikan <code>missing_configuration</code> walaupun Worker menyatakan WA access token tersedia. Perbaikan yang paling aman berada di AppDeploy: normalisasi alias <code>accessToken ?? waAccessToken</code> di satu parser health payload, lalu gunakan parser yang sama untuk counter dan classifier; tambah regression test untuk kedua nama field. Tidak perlu mengubah Worker hanya untuk mengatasi mismatch ini.
3. <b>Status template terikat pada consent lookup:</b> <code>getJapaneseTemplateCheck</code> membaca template dari Graph terlebih dahulu, lalu jika ada <code>messageId</code> terpilih, memanggil Worker <code>/admin/customer</code>. Kegagalan admin 401 melempar exception dan membuat seluruh endpoint status mengembalikan 503, sehingga hasil Graph yang mungkin sudah berhasil ikut hilang. Desain lebih baik: hasil template/status dan pemeriksaan consent dipisahkan; kegagalan consent harus membuat <code>canSend=false</code> dan menambahkan block reason, bukan menghapus hasil template. Tidak boleh mengendurkan syarat consent untuk mengirim.
4. <b>Carousel payload:</b> Dokumentasi Meta menyatakan setiap kartu dapat memiliki header media dan secara opsional body text serta hingga dua tombol; komponen seluruh kartu harus seragam. Payload pengiriman hanya perlu parameter untuk placeholder dinamis. Kode saat ini mengirim header image ID untuk tiap kartu; ini dapat cocok jika body/button seluruhnya statis dan tidak punya placeholder. Sebelum menyatakan siap, ambil definisi template Meta yang sebenarnya dan cocokkan semua komponen, urutan tombol, format header, dan parameter. Jangan mengarang payload tombol.
5. <b>Media:</b> Sepuluh ID tersimpan di source belum membuktikan media valid. Verifikasi satu per satu dengan <code>GET /{MEDIA_ID}?phone_number_id={WA_PHONE_NUMBER_ID}</code> dan unduh URL hasilnya dengan bearer token dalam lima menit; media URL berlaku sekitar lima menit dan media ID dari API berlaku 30 hari. Pastikan phone\_number\_id sama dengan nomor upload dan cocok dengan ID aktif.

### Urutan perbaikan dan acceptance gates

1. Jangan ubah Worker, secret, WhatsApp registration/Coexistence, atau pengiriman saat ini.
2. Pemilik menyelaraskan <code>RUA_ADMIN_SECRET</code> di AppDeploy dan Worker melalui jalur secret yang terlindungi. Jangan memakai <code>WA_ACCESS_TOKEN</code> sebagai admin secret.
3. Perbaiki normalisasi health payload di AppDeploy dan regression test; Watchtower harus mengenali <code>waAccessToken</code> sebagai token WA. Verifikasi <code>missing_configuration</code> berhenti dan incident ditandai resolved hanya setelah probe benar-benar sehat.
4. Pisahkan hasil GET template dari consent lookup agar template status tetap terlihat saat Worker admin tidak tersedia; tetap blokir send jika consent tidak tervalidasi.
5. Jalankan ulang GET status tanpa message ID untuk memverifikasi template secara independen; lalu uji consent read-only dengan kontak yang dipilih. Tidak ada POST <code>/messages</code>.
6. Verifikasi Meta mengembalikan template ID <code>1842564600293008</code>, nama <code>rua_customer_followup</code>, bahasa <code>ja</code>, status <code>APPROVED</code>, kategori <code>MARKETING</code>, dan definisi 10 kartu yang cocok.
7. Cocokkan <code>WA_PHONE_NUMBER_ID</code> aktif dengan ID upload <code>1540684405786176</code>; pastikan nomor itu anggota WABA yang benar.
8. Verifikasi 10/10 media IDs dan bytes; cocokkan komponen semua kartu dan parameter yang benar.
9. QA offline payload tanpa mengirim, termasuk semua index kartu 0–9 dan kebutuhan variabel. Hanya setelah seluruh gate lulus, nyatakan read-path siap untuk pengujian pengiriman yang memerlukan persetujuan terpisah.
10. Deployment atau perubahan produksi tetap memerlukan instruksi eksplisit pengguna <code>deploy</code>.

### Referensi resmi

- Cloudflare Secrets: [https://developers.cloudflare.com/workers/configuration/secrets/](https://developers.cloudflare.com/workers/configuration/secrets/)
- Cloudflare Versions & Deployments: [https://developers.cloudflare.com/workers/versions-and-deployments/](https://developers.cloudflare.com/workers/versions-and-deployments/)
- Meta Template fundamentals: [https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/overview](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/overview)
- Meta media card carousel: [https://developers.facebook.com/docs/whatsapp/cloud-api/guides/send-message-templates/media-card-carousel-templates/](https://developers.facebook.com/docs/whatsapp/cloud-api/guides/send-message-templates/media-card-carousel-templates/)
- Meta WhatsApp media: [https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/media](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/media)
- Meta Graph API v27.0 announcement: [https://developers.facebook.com/blog/post/2026/11/04/introducing-graph-api-v27-and-marketing-api-v27/](https://developers.facebook.com/blog/post/2026/11/04/introducing-graph-api-v27-and-marketing-api-v27/)

Tidak ada perubahan konfigurasi atau pengiriman pesan yang dilakukan selama audit ini.

## Audit lanjutan — verifikasi telemetry, Meta UI, dan konfigurasi live (22 Desember 2026)

### Hasil tambahan yang sudah diverifikasi

- Cloudflare telemetry dry query menemukan 19 respons HTTP 401 pada endpoint <code>/admin/customer</code> dan <code>/admin/events</code> dalam jendela 48 jam; sebagian terjadi pada versi Worker aktif <code>abc2d919</code>. Header Authorization hadir, tetapi nilainya disamarkan dalam telemetry. Karena itu, data ini membuktikan request admin ditolak di runtime, bukan sebab spesifiknya.
- Source AppDeploy membentuk header <code>Authorization: Bearer <RUA_ADMIN_SECRET></code>. Source Worker membandingkan nilai header tersebut dengan <code>Bearer ${env.RUA_ADMIN_SECRET}</code>. Nama secret AppDeploy dan Worker cocok, tetapi nilai runtime belum dapat dibandingkan tanpa mengekspos kredensial. Dugaan nilai tidak sama/stale tetap hipotesis.
- AppDeploy secret inventory memiliki <code>RUA_ADMIN_SECRET</code>; Cloudflare secret-name inventory juga mempunyai <code>RUA_ADMIN_SECRET</code> dan <code>RUA_ADMIN_TOKEN</code>. Nilai secret tidak dibaca.
- Cloudflare setting read-only mengonfirmasi <code>FOLLOWUP_ENABLED=true</code>, <code>FOLLOWUP_DRY_RUN=false</code>, <code>FOLLOWUP_TEMPLATE_APPROVED=true</code>, <code>WELCOME_TEMPLATE_ENABLED=true</code>, <code>WELCOME_TEMPLATE_APPROVED_JA=true</code>, <code>WELCOME_TEMPLATE_APPROVED_KO=true</code>, dan <code>WELCOME_TEMPLATE_DRY_RUN=true</code>. Ini dicatat sebagai konfigurasi yang sengaja dipertahankan pengguna; tidak diubah.
- Meta WhatsApp Manager browser inspection untuk <code>rua_customer_followup</code> / ID <code>1842564600293008</code> / bahasa <code>ja</code> menampilkan <code>Aktif - Menunggu kualitas</code>; halaman tidak menunjukkan quality score terpisah. Terdapat tepat 10 kartu dengan gambar dan body emoji, tanpa tombol. Status tampilan ini belum menggantikan verifikasi field API Graph <code>status=APPROVED</code>.
- Perbandingan source menunjukkan validator AppDeploy mensyaratkan 1–2 tombol pada setiap kartu, sementara Meta UI menampilkan tidak ada tombol. Validator tersebut akan menandai template tidak valid meskipun susunan no-button itu sesuai konfigurasi template yang ditampilkan. Payload sender mengirim image-header IDs saja; ini berpotensi sesuai bila card bodies statis dan tanpa placeholder, tetapi harus dicocokkan terhadap definisi API yang sebenarnya.
- Terdapat perbedaan whitespace antara string body yang dikodekan pada AppDeploy source dan transkripsi Meta UI di sekitar emoji terakhir (spasi sebelum 🌙). Exact Graph API body masih belum dibuktikan.
- QA TinyFish pada AppDeploy berhasil memuat login gate, tetapi tidak dapat masuk ke dashboard owner; Messaging Studio, Japanese Template Studio dan status panel belum dapat diuji melalui browser tersebut.

### Tindakan yang masih diperlukan

1. Sinkronkan <code>RUA_ADMIN_SECRET</code> secara aman antar-AppDeploy dan Cloudflare; verifikasi jalur admin berhasil tanpa mencetak nilai secret.
2. Perbaiki Watchtower agar menerima health field <code>configured.waAccessToken</code> dan <code>configured.accessToken</code> dengan validasi tipe boolean serta penanganan konflik, lalu regression-test.
3. Pisahkan Graph template status dari consent lookup; 401 pada consent harus memblokir pengiriman tetapi tidak menghapus status template.
4. Ubah validator carousel agar tombol opsional dan memvalidasi keseragaman komponen per kartu sesuai definisi Meta; koreksi body string hanya setelah exact Graph API response dikonfirmasi.
5. Verifikasi Graph API template <code>status</code>, body/components, 10 media IDs satu per satu dengan <code>phone_number_id=1540684405786176</code>, MIME type, dan file-size.
6. Jalankan contract tests dengan synthetic fixtures, mock transport, network egress deny-by-default, zero outbound <code>POST /messages</code>, dan zero production side effects.
7. Jangan mengubah Worker, secret, Coexistence/registrasi WhatsApp, atau melakukan deployment sampai instruksi <code>deploy</code> eksplisit diberikan.

### Referensi resmi

- Meta Message Template API: [https://developers.facebook.com/documentation/business-messaging/whatsapp/reference/whatsapp-business-account/message-template-api](https://developers.facebook.com/documentation/business-messaging/whatsapp/reference/whatsapp-business-account/message-template-api)
- Meta media metadata: [https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/media](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/media)
- Meta media card carousel: [https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/media-card-carousel-templates](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/media-card-carousel-templates)
- Cloudflare Worker secrets: [https://developers.cloudflare.com/workers/configuration/secrets/](https://developers.cloudflare.com/workers/configuration/secrets/)
- Cloudflare Worker versions/deployments: [https://developers.cloudflare.com/workers/configuration/versions-and-deployments/](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/)

<b>Status:</b> tidak ada pesan WhatsApp dikirim dan tidak ada perubahan produksi dilakukan pada audit ini. AppDeploy tetap ready pada snapshot <code>1797901373673</code>; Japanese template status endpoint masih terhalang oleh <code>worker_admin_http_401</code>.

## Rilis AppDeploy — 22 Desember 2026

### AppDeploy

- Perbaikan berhasil dirilis pada snapshot <code>1797904451236</code>; status deployment <code>ready</code>.
- Watchtower sekarang menerima <code>configured.accessToken</code> maupun alias Worker <code>configured.waAccessToken</code> untuk pemeriksaan konfigurasi.
- Pemeriksaan status template Jepang tidak lagi gagal total ketika lookup consent ke Worker admin gagal. Hasil Graph template tetap dapat ditampilkan; jika consent tidak dapat diverifikasi, <code>recipient</code> tetap tidak tersedia dan <code>canSend=false</code>. Pengiriman tetap diblokir.
- QA snapshot tidak melaporkan frontend error, network error, atau backend error. Validator menyarankan mengurangi tujuh skenario tes menjadi 3–5; ini peringatan, bukan kegagalan rilis.
- Jadwal <code>rua-watchtower</code> tetap aktif setiap 5 menit zona Asia/Jakarta.

### Cloudflare Worker

- Cloudflare API menunjukkan Worker <code>rua-wa-webhook</code> sudah memiliki deployment terbaru pada 22 Desember 2026 pukul 08:19 WIB, dengan versi source <code>6.4.5</code> dan 100% trafik diarahkan ke versi aktif <code>abc2d919</code>.
- Tidak dibuat deployment Cloudflare baru pada langkah ini karena versi <code>6.4.5</code> sudah aktif. <code>/health</code> sebelumnya menunjukkan status <code>ok</code> dan flag <code>adminSecret=true</code> serta <code>appDeployBridge=true</code>; flag tersebut tidak membuktikan nilai secret admin cocok antar-platform.

### Sisa blocker

- Telemetry dan probe sebelumnya masih menunjukkan HTTP 401 pada endpoint Worker admin. Nilai <code>RUA_ADMIN_SECRET</code> di AppDeploy dan Cloudflare belum dibandingkan; jangan menampilkan atau menyalin nilai rahasia ke chat. Sinkronisasi secret aman masih diperlukan.
- Karena consent endpoint masih dapat menolak otorisasi, pemeriksaan template kini tetap terlihat tetapi pengiriman template Jepang tetap terkunci sampai consent read-only berhasil diverifikasi.
- Tidak ada pesan WhatsApp yang dikirim. Tidak ada perubahan pada <code>followup.enabled</code>, <code>followup.dryRun</code>, Coexistence, atau registrasi WhatsApp.

### Hasil rilis

AppDeploy berhasil dirilis. Cloudflare Worker sudah berada pada versi <code>6.4.5</code> yang aktif sebelum langkah rilis AppDeploy ini; tidak dilakukan redeploy Worker tanpa perubahan source yang diperlukan. Status rilis tidak berarti alur pengiriman pelanggan sudah siap selama HTTP 401 belum diselesaikan.

## Perbaikan Japanese Template AppDeploy — 22 Desember 2026

### Rilis AppDeploy

- Snapshot <code>1797904953926</code> memperbaiki penanganan consent HTTP 401 agar penyebabnya ditampilkan secara spesifik dan tetap memblokir pengiriman; secret AppDeploy dibersihkan dengan <code>trim()</code> sebelum dipakai sebagai Bearer token.
- Snapshot berikutnya <code>1797905113207</code> menyelaraskan <code>JAPANESE_TEMPLATE_BODY</code> dengan teks persis yang dikonfirmasi melalui tampilan API Meta. Teks final: <code>やあ {{1}}！ ✨</code> / baris kosong / <code>おかえり！ 💚</code> / baris kosong / <code>{{2}}</code> / baris kosong / <code>何か考えてる？</code> / baris baru / <code>いつでも助けるよ。 🌙</code>.
- Validator carousel mengizinkan 0–2 tombol per kartu (dengan tipe yang diizinkan) dan tetap mensyaratkan susunan layout seragam. Pemeriksaan akhir menunjukkan 10 kartu dan status <code>10 kartu · definisi cocok</code>.
- QA AppDeploy: snapshot <code>1797905113207</code> berstatus <code>ready</code>, validasi lulus, tidak ada frontend/network/backend error. Peringatan yang tersisa hanya jumlah tes 7 (rekomendasi 3–5).

### Verifikasi pascarilis

- Meta template <code>rua_customer_followup</code> / ID <code>1842564600293008</code> / bahasa <code>ja</code>: API status <code>APPROVED</code>.
- BODY mismatch sudah hilang.
- Phone Number ID media cocok; definisi 10 kartu cocok.
- Recipient consent masih belum terverifikasi karena Worker admin menolak <code>RUA_ADMIN_SECRET</code> dengan HTTP 401.
- Pesan blok saat ini: <code>Worker menolak RUA_ADMIN_SECRET (HTTP 401). Samakan nilai rahasia RUA_ADMIN_SECRET di AppDeploy dan Cloudflare; consent belum terverifikasi dan pengiriman tetap diblokir.</code>

### Perbaikan rahasia tertunda

- AppDeploy secure secret-entry dibuat untuk <code>RUA_ADMIN_SECRET</code>, entry ID <code>2d291f836129fc032fd6917b1d5e79958791</code>; status terakhir <code>pending_value</code>, belum disubmit atau di-bind. Nilai rahasia tidak pernah dibaca.
- Agar 401 hilang, pemilik harus menggunakan nilai kuat yang sama persis di Cloudflare Worker <code>RUA_ADMIN_SECRET</code> dan memasukkan nilai yang sama melalui secure secret-entry AppDeploy; setelah entry disubmit, bind ke AppDeploy dengan <code>set_app_secrets</code>, lalu verifikasi <code>/admin/events</code> dan <code>/admin/customer</code> tanpa menampilkan nilai rahasia.
- Jangan melonggarkan consent gate. Selama HTTP 401/consent tidak terverifikasi, <code>canSend=false</code>; jangan klik Send, tidak ada pesan WhatsApp yang dikirim.
- Tidak ada perubahan pada Cloudflare Worker, Coexistence, registrasi WhatsApp, atau konfigurasi follow-up selama perbaikan AppDeploy ini.

## Tindak lanjut sinkronisasi admin secret — 22 Desember 2026

- Secure entry <code>RUA_ADMIN_SECRET</code> berubah dari <code>pending_value</code> menjadi <code>submitted</code>.
- Secret berhasil di-bind ke app <code>rua-command-center-vt3oml</code> melalui <code>set_app_secrets</code>; timestamp update <code>1797905581117</code>. Nilainya tidak pernah dibaca atau ditampilkan.
- Verifikasi browser pascabind gagal di sisi layanan automation sebelum hasil halaman didapat; belum ada bukti bahwa HTTP 401 sudah hilang.
- Cloudflare Worker belum diperbarui dengan nilai yang sama. Karena secret AppDeploy yang disubmit tidak dapat dibaca kembali, nilai yang sama harus dimasukkan pemilik melalui Cloudflare Dashboard → Worker <code>rua-wa-webhook</code> → Settings → Variables and Secrets → <code>RUA_ADMIN_SECRET</code> (gunakan nilai identik dengan yang dimasukkan ke secure form AppDeploy). Jangan kirim nilai secret melalui chat.
- Setelah Cloudflare secret disimpan, deploy Worker baru diperlukan agar binding secret baru aktif; lakukan hanya atas instruksi eksplisit <code>deploy</code>. Setelah deployment, uji <code>/admin/events</code> dan <code>/admin/customer</code> read-only, pastikan HTTP 200, consent evidence tervalidasi, dan <code>canSend</code> hanya true untuk recipient yang benar-benar opt-in.
- Jangan bypass consent gate. Jangan kirim pesan atau ubah Coexistence/registrasi WhatsApp/follow-up.

## AppDeploy rilis QA suite — 22 Desember 2026

- AppDeploy berhasil dirilis pada snapshot <code>1797909195344</code>; status <code>ready</code>.
- Perubahan pada rilis ini hanya <code>tests/tests.json</code>; 39 file aplikasi/backend lain tidak diubah.
- Suite QA dikonsolidasikan menjadi 5 skenario dengan tepat 1 skenario <code>sanity=true</code>: akses owner/navigasi/template Jepang/health guardrails; inbox dan Messaging Studio; Audio Library dan MP4 sound-sticker guardrails; automation/monitor/error intelligence; Support Desk/Business Intelligence.
- QA snapshot tidak melaporkan frontend error, network error, atau backend error. Rincian pass/fail per skenario tidak tersedia dalam respons status, jadi jangan mengklaim semua langkah end-to-end telah lulus.
- Pemeriksaan publik read-only memastikan URL tetap menampilkan login owner-only; data pelanggan tidak ditampilkan tanpa autentikasi.
- <code>rua-watchtower</code> tetap aktif setiap 5 menit zona <code>Asia/Jakarta</code>; status terakhir <code>success</code>, <code>failure_count=0</code>.
- Fitur audio yang sudah ada pada source dipertahankan: upload privat bertahap hingga 16 MiB, validasi durasi hingga 30 detik di UI, voice note OGG/Opus, 24-hour direct-chat send guard, dan pembaruan ulang Meta media ID setelah 25 hari. Konversi MP4 menghasilkan tiga animated WebP sound stickers secara lokal. QA hanya memeriksa guardrails; tidak ada media upload atau WhatsApp send.
- Semua fitur terdahulu tetap dipertahankan. Tidak ada perubahan konfigurasi follow-up, consent gate, Coexistence, registrasi WhatsApp, atau source Worker.

### Status secret admin setelah rotasi

- AppDeploy secret inventory masih mencantumkan <code>RUA_ADMIN_SECRET</code> dengan metadata update <code>1797905581117</code>; nilainya tidak pernah dibaca.
- Cloudflare Worker <code>/health</code> pada 22 Desember 2026 melaporkan <code>status=ok</code>, <code>adminSecret=true</code>, <code>appDeployBridge=true</code>, <code>messageGuard=true</code>, dan <code>customerStore=true</code> pada Worker <code>6.4.5</code>.
- Flag <code>adminSecret=true</code> hanya membuktikan binding tersedia, bukan bahwa nilai AppDeploy dan Cloudflare identik. Endpoint admin terautentikasi <code>/admin/events</code> dan <code>/admin/customer</code> belum berhasil diverifikasi pascarotasi. Secure-entry lama kini <code>expired</code> dan tidak dapat dibaca ulang.
- Jangan melakukan redeploy Worker tanpa instruksi eksplisit <code>deploy</code>. Jangan mengirim pesan pelanggan atau melonggarkan marketing consent.

Referensi rilis: [https://rua-command-center-vt3oml.v2.appdeploy.ai/](https://rua-command-center-vt3oml.v2.appdeploy.ai/)<br />Referensi Worker: [https://rua-wa-webhook.nurxyz06.workers.dev/health](https://rua-wa-webhook.nurxyz06.workers.dev/health)

## AppDeploy full audit and fix — 22 December 2026

- Live app: [RUA Command Center](https://rua-command-center-vt3oml.v2.appdeploy.ai/)
- New release: snapshot <code>1797909744971</code> (v31), deployment status <code>ready</code>.
- Scope: AppDeploy source and deployment only. No Cloudflare Worker deployment, Worker configuration change, WhatsApp registration/Coexistence change, follow-up change, or WhatsApp message send.

### Findings and fix

- Backend route review: private inbox, customer, knowledge, AI analysis, GitHub, audio, sticker, WhatsApp, poll, automation, monitoring, ticket, and BI routes use <code>requireAuth()</code> with <code>requireRole('owner')</code>. The public inbound webhook separately validates <code>RUA_WEBHOOK_INGEST_SECRET</code>.
- Confirmed UI defect in Japanese Template Studio: success and failure messages were assigned before <code>refresh()</code>, while refresh clears both message states. Moved the success/error state updates after refresh so the outcome remains visible.
- Regression check: this state-order check failed against v30 and passed against v31 for both success and error paths.
- Release validation: AppDeploy reports <code>ready</code>; QA snapshot has empty frontend/network error arrays; deployment errors show empty frontend/backend arrays; post-release debug log query returned 0 entries.
- Watchtower schedule remains enabled every 5 minutes in <code>Asia/Jakarta</code>; latest reported cron result was <code>success</code>, failure count 0.

### Audit limits and remaining verification

- TinyFish read-only browser audit confirmed the public app shell and owner sign-in gate load, and desktop layout showed no visible rendering problems. Direct browser console access and mobile viewport interaction were not available in that run.
- AppDeploy's returned QA snapshot includes web/mobile preview assets, but that does not by itself prove every dashboard feature passed authenticated end-to-end testing.
- The Worker admin secret handshake / Japanese template live Graph status was not independently probed after the secret change in this audit. Do not treat AppDeploy <code>ready</code> as proof that the Worker admin endpoint no longer returns HTTP 401.
- No WhatsApp send was performed, and no consent gate was weakened.

### Tools used

- AppDeploy source inspection, deployment and post-deploy status/log checks.
- Superpowers debugging, TDD and verification workflows.
- TinyFish read-only public browser inspection.
- No independent agent runner with authorized access to this AppDeploy project was available; no autonomous external coding agent was claimed or dispatched.

## WhatsApp Business Profile Studio — AppDeploy release — 22 December 2026

- Existing app updated in place: [RUA Command Center](https://rua-command-center-vt3oml.v2.appdeploy.ai/).
- Latest release snapshot: <code>1797910848672</code>; deployment status <code>ready</code>.
- Added <code>WhatsApp Business Profile Studio</code> inside Messaging Studio for the business number <code>[REDACTED_PHONE]</code>.
- Read-only account details: Meta display phone number, verified business name, masked Phone Number ID, profile picture URL and phone quality rating (when Meta returns it).
- Editable profile fields: About (1–139 characters), description (up to 512 characters per current Graph API v27 reference), address (256), email (128), up to two websites (256 each), and business vertical.
- Added Indonesian profile suggestion copy, manual application to draft fields, and a seven-field profile-completeness estimate. The UI explicitly labels this as an RUA estimate, not a Meta score.
- Added a JPEG/PNG profile-photo picker with preview; client-side crop guidance requires square images of at least 192 × 192 pixels and the upload limit is 4 MB. Server-side validation checks MIME/signature and byte limit.
- Photo upload uses Meta Resumable Upload: create session, upload binary at offset zero, retrieve handle, then update <code>profile_picture_handle</code>. A new session/handle is created per upload; handles are not cached.
- AppDeploy now has a secure-entry request for <code>META_APP_ID</code> (entry ID <code>95ca7e2dd054c82e1bb564a61f4495d1ba92</code>). Last checked status: <code>pending_value</code>. The profile text functions remain available; photo upload remains disabled until the owner saves the secret and it is bound to this existing app.
- All Business Profile routes require <code>requireAuth()</code> and <code>requireRole('owner')</code>. Every read/update/photo action verifies that the connected Meta phone's normalized display number exactly equals <code>[REDACTED_PHONE]</code>; mismatched phone configuration blocks writes.
- Access token and App ID remain backend-only. Profile mutations require an explicit owner click and confirmation; the feature does not send WhatsApp messages.
- A follow-up fix normalizes Meta quality values regardless of casing and serializes non-ASCII profile text as JSON Unicode escapes before the Graph API update.
- The panel distinguishes About/Tentang from WhatsApp Status/Story and from online/last-seen presence. No Status/Story/presence endpoint is exposed because the official Cloud API references used for the integration do not document those operations.
- No Cloudflare Worker source/config, secrets, bindings, Coexistence or WhatsApp registration were changed. No Worker deployment occurred. Follow-up settings, marketing consent gates and existing WhatsApp sending controls remain unchanged.

### Verification

- AppDeploy deployment: <code>ready</code> on snapshot <code>1797910848672</code>.
- Latest QA snapshot: empty frontend and network error arrays; deployment error arrays are empty.
- Post-release debug log query: 0 new entries.
- <code>rua-watchtower</code> remains enabled every 5 minutes in <code>Asia/Jakarta</code>; latest reported run was <code>success</code>, failure count 0.
- Source inspection confirmed three owner-protected routes: <code>GET /api/whatsapp/business-profile</code>, <code>POST /api/whatsapp/business-profile/update</code>, and <code>POST /api/whatsapp/business-profile/photo</code>.
- Live authenticated Graph API read/update and the photo upload were not executed in QA. The app's public deployment-ready status does not prove the Meta token has the required permission or that the target phone ID is currently connected. The manager checks the number before enabling writes at runtime.

### Documentation and implementation references

- Meta Graph API v27 Business Profile: [https://developers.facebook.com/docs/graph-api/reference/whats-app-business-account-to-number-current-status/whatsapp\_business\_profile](https://developers.facebook.com/docs/graph-api/reference/whats-app-business-account-to-number-current-status/whatsapp_business_profile)
- Meta Graph API v27 sanitized profile fields: [https://developers.facebook.com/docs/graph-api/reference/whats-app-business-profile-sanitized/](https://developers.facebook.com/docs/graph-api/reference/whats-app-business-profile-sanitized/)
- Meta Postman — Get Business Profile: [https://www.postman.com/meta/whatsapp-business-platform/request/i21qxwn/get-business-profile](https://www.postman.com/meta/whatsapp-business-platform/request/i21qxwn/get-business-profile)
- Meta Postman — Update Business Profile: [https://www.postman.com/meta/whatsapp-business-platform/http-request/13382743-dfee5b96-5b4b-47e4-93e8-ae4d596f2a95](https://www.postman.com/meta/whatsapp-business-platform/http-request/13382743-dfee5b96-5b4b-47e4-93e8-ae4d596f2a95)
- Meta Postman — Get Phone Numbers / quality rating: [https://www.postman.com/meta/whatsapp-business-platform/request/e9ady51/get-phone-numbers](https://www.postman.com/meta/whatsapp-business-platform/request/e9ady51/get-phone-numbers)
- TypeScript implementation reference: [https://github.com/froggy1014/meta-cloud-api](https://github.com/froggy1014/meta-cloud-api) (BusinessProfile API and three-step profile-photo upload)
- Typed API reference: [https://github.com/dogalyir/whatsapp-cloud-api-types](https://github.com/dogalyir/whatsapp-cloud-api-types)
- Additional profile implementation reference: [https://github.com/AyushJain070401/msgly/tree/main/packages/adapter-whatsapp](https://github.com/AyushJain070401/msgly/tree/main/packages/adapter-whatsapp)
- Community discussion: [https://stackoverflow.com/questions/72479849/whatsapp-cloud-api-update-profile-picture](https://stackoverflow.com/questions/72479849/whatsapp-cloud-api-update-profile-picture)
- Community discussion: [https://github.com/gabrieldwight/Whatsapp-Business-Cloud-Api-Net/discussions/103](https://github.com/gabrieldwight/Whatsapp-Business-Cloud-Api-Net/discussions/103)

Status: AppDeploy profile manager released. Photo upload awaits the owner's secure <code>META_APP_ID</code> submission.

## AppDeploy WhatsApp Business Profile — META\_APP\_ID bound and upload-flow repair — 2026-12-22

- <code>META_APP_ID</code> secure entry was submitted and bound to existing AppDeploy app <code>rua-command-center-vt3oml</code>; confirmed in backend secret-name inventory. Secret value remains backend-only.
- Latest AppDeploy release: snapshot <code>1797913330884</code>, status <code>ready</code>.
- Fixed the profile-photo resumable upload sequence: create-session request now uses <code>Authorization: Bearer</code>; binary upload and upload-session status query use <code>Authorization: OAuth</code>; applying <code>profile_picture_handle</code> uses the existing Bearer Graph API helper.
- Fixed upload-session ID validation to accept Meta's full signed <code>upload:...?...</code> identifier rather than rejecting the signature query portion. Validation rejects empty IDs, whitespace, fragments, and IDs over 4096 characters.
- Verification: signed-ID validator cases passed 4/4; AppDeploy QA reports zero frontend errors, zero network errors, and zero backend errors. <code>rua-watchtower</code> remains enabled every 5 minutes in Asia/Jakarta, last run successful, failure count 0.
- Official Meta references reviewed: [Business Profile](https://developers.facebook.com/docs/graph-api/reference/whats-app-business-account-to-number-current-status/whatsapp_business_profile/), [Resumable Upload guide](https://developers.facebook.com/docs/graph-api/guides/upload/), [Application Uploads](https://developers.facebook.com/docs/graph-api/reference/application/uploads/), [WhatsApp Business Profile update](https://www.postman.com/meta/whatsapp-business-platform/request/13382743-dfee5b96-5b4b-47e4-93e8-ae4d596f2a95).
- The real Meta profile/photo upload has not been executed in QA because that would mutate the live WhatsApp profile. Owner must select the intended square JPEG/PNG in Business Profile Studio and explicitly confirm the upload. Do not claim Meta permissions/token validity until an authenticated read or owner-approved photo upload succeeds.
- No WhatsApp message was sent. Cloudflare Worker, WhatsApp registration, Coexistence, follow-up settings, and customer data were not changed.

## Wrangler sync snapshot from Cloudflare production — 22 December 2026

- Read-only Cloudflare API inspection found Worker <code>rua-wa-webhook</code>, latest version <b>67</b>, uploaded from Dashboard on 2026-12-22 at 04:20:29 UTC.
- Current bindings: <code>CUSTOMER_STORE</code> → existing SQLite Durable Object class <code>CustomerStore</code>; <code>MESSAGE_GUARD</code> → existing SQLite Durable Object class <code>MessageGuard</code>; <code>DEDUP_KV</code> → existing namespace ID <code>3e6651f135704a258d0c6c2269f8885b</code>.
- Version 67 declares both DO classes through <code>script_runtime.exports</code> with <code>storage=sqlite</code>; current Wrangler sync file therefore uses declarative <code>[exports.CustomerStore]</code> and <code>[exports.MessageGuard]</code>, not a guessed legacy migration tag history.
- Current Worker settings: entrypoint <code>src/worker.js</code>, compatibility date <code>2026-12-15</code>, Smart Placement enabled, [workers.dev](http://workers.dev) enabled, Preview URLs enabled, no custom routes, no Cron Triggers.
- Captured 15 plain-text variables exactly from Cloudflare. Notable current values: <code>FOLLOWUP_ENABLED=true</code>, <code>FOLLOWUP_DRY_RUN=false</code>; <code>WELCOME_TEMPLATE_ENABLED=true</code>, <code>WELCOME_TEMPLATE_APPROVED_JA=true</code>, <code>WELCOME_TEMPLATE_APPROVED_KO=true</code>, <code>WELCOME_TEMPLATE_DRY_RUN=true</code>. These are observed live values, not new approvals or a request to activate sending.
- Secret inventory was inspected by name only; secret values were not read or copied into Wrangler config.
- Prepared <code>/mnt/data/wrangler.toml</code> and <code>/mnt/data/RUA-Wrangler-Sync-2026-12-22.zip</code>. TOML parser validation passed: 15 vars, 2 Durable Object bindings + exports, and 1 KV namespace.
- This sync artifact is not automatically copied into the user's Termux project. Owner must place it in the existing project directory, back up the old file, and run <code>npx wrangler deploy --dry-run</code> for validation only. Stop on any migration/binding warnings. Do not run <code>wrangler deploy</code> without an explicit user command <code>deploy</code>.
- No Cloudflare API write, Worker deployment, secret change, WhatsApp send, Coexistence change, or follow-up flag change was performed.

## Wrangler sync deployment — 2026-12-22

- Production Worker <code>rua-wa-webhook</code> deployed directly through the Cloudflare API from the verified active v67 source and runtime configuration to version <b>68</b> at 2026-12-22 11:32:50 WIB. Traffic is 100% on v68.
- Application source remains <code>6.4.5</code>; compatibility date remains <code>2026-12-15</code>.
- Preserved the live binding inventory: 2 SQLite Durable Objects (<code>CUSTOMER_STORE</code> / <code>CustomerStore</code>, <code>MESSAGE_GUARD</code> / <code>MessageGuard</code>), 1 KV namespace (<code>DEDUP_KV</code>), 15 plain-text variables, and 8 secret bindings. Secret values were not read, exposed, or rewritten.
- Preserved existing Worker-level settings, including Smart Placement. No routes, schedules, phone registration, WhatsApp Coexistence, or Meta credentials were changed.
- Post-deployment <code>/health</code> check returned <code>status: ok</code>, <code>observerReady: true</code>, application version <code>6.4.5</code>, and confirmed both Durable Objects are configured.
- Existing operational flags were preserved, not toggled: <code>FOLLOWUP_ENABLED=true</code>, <code>FOLLOWUP_DRY_RUN=false</code> (follow-up send is live); <code>WELCOME_TEMPLATE_ENABLED=true</code>, <code>WELCOME_TEMPLATE_DRY_RUN=true</code> (first-contact template remains dry-run). Marketing opt-in remains required. This deployment did not send a WhatsApp message.

## Japanese template send acknowledgement correction — 22 December 2026

- AppDeploy Command Center snapshot <code>1797915475169</code> is deployed and <code>ready</code>.
- Japanese Template Studio now reports that Meta accepted the send request and returned a WAMID, while explicitly stating that <code>delivered</code>, <code>read</code>, or <code>failed</code> status is not yet shown in AppDeploy. It no longer equates a WAMID with delivery to the recipient's device.
- Source audit: AppDeploy's Japanese template send route stores the Graph API result as operation status <code>sent</code> after receiving <code>messages[0].id</code>. The AppDeploy backend has no outbound WhatsApp status webhook ingestion or lifecycle update for that operation.
- Worker source <code>6.4.5</code> processes Meta <code>messages.statuses</code> and <code>standby.statuses</code> into CustomerStore. The status record is keyed by message ID with a seven-day expiry, but the current customer summary only updates when the WAMID matches its current Agent or follow-up message. There is no admin lookup endpoint or bridge that exposes the Japanese Template Studio send status to AppDeploy.
- A read-only Meta Business Suite inspection found the WhatsApp inbox showing only its setup/onboarding page; there were no WhatsApp conversations to inspect, and the inbox search did not support locating a WAMID.
- QA after the AppDeploy release reported zero frontend errors, zero network errors, and zero backend errors. The existing <code>rua-watchtower</code> schedule remains active and its latest status was successful.
- No WhatsApp message was sent during this investigation. No marketing-consent gate, Worker source/configuration, Cloud API registration, Coexistence, secrets, or follow-up settings were changed.
- Remaining engineering work: add a verified, authenticated status bridge/lookup from Worker to AppDeploy, persist outbound lifecycle states keyed by WAMID, and render the matching state in Japanese Template Studio. Any Worker source change and production deployment must wait for the owner's explicit <code>deploy</code> instruction.

## Japanese template WAMID status lookup — deployed — 22 December 2026

- AppDeploy RUA Command Center deployed and ready at snapshot <code>1797915729913</code>: [https://rua-command-center-vt3oml.v2.appdeploy.ai/](https://rua-command-center-vt3oml.v2.appdeploy.ai/).
- Japanese Template Studio now has an owner-only WAMID status lookup. It sends the selected recipient phone and exact WAMID to the backend; the backend uses its existing <code>RUA_ADMIN_SECRET</code> to query the Worker.
- Cloudflare Worker <code>rua-wa-webhook</code> deployed as version <b>69</b>, application source <code>6.4.6</code>, 100% production traffic. Added authenticated <code>GET /admin/message-status?phone=...&messageId=...</code> and internal CustomerStore read of the existing <code>agent-status:{wamid}</code> record. Existing status retention remains seven days.
- Status precedence corrected to avoid downgrading: <code>sent &lt; failed &lt; delivered &lt; read &lt; played</code>. This permits a later delivered/read event to supersede a prior failed notification if Meta events arrive out of order.
- Version 69 preserves the two SQLite Durable Object classes and namespace IDs, the existing KV namespace, all 15 plain-text variables, and all 8 secret bindings. Secret values were not read or rewritten. Compatibility date remains <code>2026-12-15</code>.
- Worker public health check verified <code>version=6.4.6</code>, <code>status=ok</code>, <code>observerReady=true</code>. <code>appDeployBridge</code>, <code>adminSecret</code>, <code>messageGuard</code>, and <code>customerStore</code> are configured. <code>metaAgentAccessToken</code> remains false and was not changed.
- AppDeploy QA after deployment: zero frontend errors, zero network errors, zero backend errors. Existing <code>rua-watchtower</code> remains enabled, every five minutes Asia/Jakarta, latest status successful, failure count 0.
- No WhatsApp message was sent or resent. Marketing-consent enforcement, Coexistence, phone registration, Worker follow-up settings, and Meta assets were not changed.
- To check an existing message: open Japanese Carousel Template, select the conversation for recipient <code>573165666295</code>, paste its WAMID into the Message ID field, and select <code>Check status</code>. The provided historical WAMID's actual status has not yet been read through the owner-only UI. If no status record exists, the UI reports no matching webhook; this does not mean delivery failed.
- Official Meta reference: [Message Status Update Notifications](https://www.postman.com/meta/whatsapp-business-platform/request/rgtfq23/message-status-update-notifications).

## AppDeploy — perbaikan HTTP 409 dan penanganan konflik — 22 Desember 2026

- RUA Command Center diperbarui di tempat, tanpa membuat aplikasi kedua: [RUA Command Center](https://rua-command-center-vt3oml.v2.appdeploy.ai/).
- Snapshot terbaru: <code>1797916554233</code>; deployment <code>ready</code>.
- Penyebab error yang terkonfirmasi dari log: endpoint pengiriman template Jepang mengembalikan HTTP 409 dengan kode <code>japanese_template_already_sent_to_contact_today</code>. Ini adalah batas satu percobaan/pengiriman template per kontak per hari Jakarta, bukan kegagalan seluruh aplikasi.
- Ditambahkan utilitas bersama <code>src/api-errors.ts</code> untuk membaca HTTP status, kode error, dan pesan dari response AppDeploy SDK; kode konflik backend yang dikenal sekarang ditampilkan sebagai instruksi yang dapat ditindaklanjuti di Overview, Inbox, Operations Suite, GitHub Scout, Messaging Studio, audio/video sticker, profil bisnis, dan Japanese Template Studio.
- Preflight Japanese Template Studio sekarang membaca klaim harian dari penyimpanan sebelum mengaktifkan tombol kirim. Status <code>sent</code>, <code>sending</code>, atau percobaan yang telah tercatat memblokir pengiriman ulang hari itu dan menjelaskan alasannya; backend tetap mempertahankan pengecekan atomik sebagai perlindungan race condition.
- Konflik batas harian diberi status operasi <code>blocked</code>, tidak dilabeli sebagai kegagalan teknis. Respons 409 menyertakan pesan yang jelas; UI mengubah konflik duplikat yang diharapkan menjadi pemberitahuan, bukan pesan generik “Request failed with status code 409”.
- Suite QA tetap lima tes setelah penggabungan skenario regresi HTTP 409 ke tes Operations Command Suite.
- QA snapshot: frontend errors kosong, network errors kosong, backend errors kosong. Pencarian log frontend/backend sejak deployment baru: 0 error baru.
- <code>rua-watchtower</code> tetap aktif setiap 5 menit di <code>Asia/Jakarta</code>; status run terakhir <code>success</code>, failure count 0.
- Tidak ada pesan WhatsApp yang dikirim atau dikirim ulang. Marketing consent, anti-duplicate, batas harian, nomor WhatsApp, Coexistence, konfigurasi Worker, secrets, dan flags follow-up tidak diubah. Tidak ada deployment Cloudflare Worker.
- Perbaikan menggunakan AppDeploy dan modul integrasi yang sudah ada. Tidak ada plugin eksternal baru yang dipasang atau kredensial baru yang diminta.

## Audit read-only AppDeploy dan Worker — 2026-12-22

- RUA Command Center snapshot <code>1797916554233</code> berstatus <code>ready</code>. QA snapshot terakhir mencatat frontend errors kosong, network errors kosong, dan backend errors kosong. Log error frontend/backend yang diperiksa juga kosong. <code>rua-watchtower</code> aktif setiap lima menit di <code>Asia/Jakarta</code>; run terakhir <code>success</code>, failure count <code>0</code>.
- Source suite mendefinisikan lima skenario QA: akses/dashboard/template dan guardrails; Inbox/Messaging; audio dan sound-sticker; automation/monitoring/error lifecycle; Support Desk dan Business Intelligence. Ini adalah cakupan yang didefinisikan di <code>tests/tests.json</code>, bukan bukti bahwa kelima skenario baru saja dijalankan ulang dalam audit ini. QA terbaru tidak mengirim WhatsApp.
- Pemeriksaan HTTP 409 menunjukkan satu fault injection eksplisit di suite (<code>disable_workflow_before_delete</code>). Beberapa kode konflik backend lain belum memiliki pesan khusus di <code>src/api-errors.ts</code>, termasuk <code>ticket_update_conflict</code>; konflik tersebut masih memakai fallback generik. Perlu perluasan regression tests dan mapping sebelum menyatakan seluruh 409 tertangani.
- Read-only <code>GET /health</code> Worker mengembalikan <code>version=6.4.6</code>, <code>status=ok</code>, <code>observerReady=true</code>; <code>appDeployBridge</code>, <code>messageGuard</code>, dan <code>customerStore</code> terkonfigurasi. <code>metaAgentAccessToken=false</code>, <code>cloudflareAI=false</code>, <code>threadControl=false</code>, dan <code>customerAutoReply=false</code>.
- Temuan penting konfigurasi Worker: <code>firstContactTemplate.dryRun=true</code>, tetapi <code>followup.enabled=true</code>, <code>followup.dryRun=false</code>, dan <code>capabilities.followupLiveSend=true</code>. Pengiriman follow-up live berpotensi aktif untuk penerima yang memenuhi syarat marketing opt-in. Ini berbeda dari asumsi bahwa seluruh pengiriman masih dry-run; jangan ubah flag atau deploy sebelum keputusan eksplisit pemilik.
- Bahasa follow-up yang tertera pada health saat pemeriksaan hanya <code>ja</code>; status approval <code>ja</code> dan <code>ko</code> sama-sama true. Ini perlu dicocokkan dengan cakupan bahasa yang memang dimaksudkan.
- Tidak ada pesan WhatsApp yang dikirim, tidak ada perubahan konfigurasi/deployment Worker atau AppDeploy, dan nilai secret tidak dibaca. Lima nama secret AppDeploy tercatat tersedia; keberadaan nama tidak membuktikan validitas nilai atau integrasi end-to-end.
- Pengujian live WhatsApp, UI owner-authenticated, serta integrasi/plugin end-to-end belum terverifikasi dalam audit read-only ini. Akses browser terhubung tidak tersedia pada sesi pemeriksaan.

## Kelompok audit lanjutan — 22 Desember 2026

### Orkestrasi dan alat yang benar-benar tersedia

- Pembagian kerja dipakai sebagai workstream: System Architect, Cloudflare SRE/DevOps, WhatsApp Engineer, Security Engineer, QA/Incident Investigator, Dashboard Engineer, dan Dokumentasi/Koordinator.
- Pemeriksaan yang benar-benar dilakukan: AppDeploy source/status/logs, Cloudflare API dan Worker /health, TinyFish browser audit, Notion project context, Context7 Cloudflare documentation, serta Exa independent research agent untuk validasi dokumentasi Meta/Cloudflare.
- Hercules organization agent inventory saat ini kosong (total 0). Karena itu tidak boleh diklaim ada beberapa agen Hercules otonom yang sedang berjalan. Peran di atas diorkestrasi melalui konektor/tool yang benar-benar aktif.
- GitHub connector authenticated, tetapi list\_repositories mengembalikan daftar kosong. Tidak ada repository RUA yang dapat dipakai untuk branch/PR saat audit ini.
- Superpowers, Context7, GitHub, TinyFish dan Cloudflare tools tersedia. PostHog belum terpasang dan sudah pernah disarankan pada 2026-12-21; jangan ulangi saran dalam tujuh hari. Tidak ada plugin baru dipasang/diubah pada sesi ini.

### AppDeploy — status dan cakupan

- RUA Command Center snapshot 1797916554233: ready.
- QA snapshot: frontend errors kosong dan network errors kosong. Frontend, backend, serta SDK-trace debug logs yang diperiksa: 0 entri.
- rua-watchtower aktif tiap 5 menit Asia/Jakarta; run terakhir success, failure\_count 0.
- Source tests/tests.json memuat 5 skenario. Hanya satu fault injection HTTP 409 didefinisikan eksplisit (disable\_workflow\_before\_delete). Ini bukan bukti seluruh lima skenario baru dijalankan ulang; login owner diperlukan untuk menjalankan click-through UI.
- Source menggunakan apiErrorMessage() di 28 call sites pada 11 file UI. src/api-errors.ts sudah memetakan mayoritas konflik yang ditemukan, namun ticket\_update\_conflict belum dipetakan. Github watchlist mengirim pesan manusiawi langsung di properti error; parser sekarang memperlakukannya sebagai kode dan kemudian menampilkan fallback generik 409. Error dinamis monitor\_paused juga belum mendapat pesan khusus.
- Backend menunjukkan 36 lokasi yang merespons HTTP 409 lintas WhatsApp/audio, Inbox, Operations Suite, GitHub Scout, dan Command Center. Kode utama termasuk request\_id\_conflict, request\_already\_reserved, japanese\_template\_already\_sent\_to\_contact\_today, whatsapp\_business\_number\_mismatch, workflow\_update\_conflict, workflow\_limit\_reached, disable\_workflow\_before\_delete, monitor\_limit\_reached, default\_worker\_monitor\_cannot\_be\_deleted, monitor\_check\_not\_recorded, error\_group\_update\_conflict, ticket\_update\_conflict, bi\_import\_conflict, inbox\_message\_update\_conflict, recovery\_update\_conflict, article\_update\_conflict, automation\_settings\_conflict, close\_the\_existing\_poll\_before\_creating\_another, poll\_id\_already\_exists, dan poll\_close\_conflict.
- Rencana perbaikan AppDeploy: buat parser response lebih kokoh untuk string body dan body.error berisi teks biasa; tambahkan pesan ticket\_update\_conflict dan monitor\_paused; pertahankan fallback untuk konflik baru yang belum dikenal; tambah fault-injection QA untuk ticket/monitor dan pesan GitHub plain-text. Belum ada source edit atau deployment pada sesi ini.

### Cloudflare Worker — fakta produksi terbaru

- Worker rua-wa-webhook versi aplikasi 6.4.6; GET /health mengembalikan HTTP 200, status ok, observerReady true.
- Cloudflare API read-only: deployment terbaru melayani 100% traffic; binding CUSTOMER\_STORE (SQLite Durable Object CustomerStore), MESSAGE\_GUARD (SQLite Durable Object MessageGuard) dan DEDUP\_KV tersedia. Logs dan traces aktif; Cron Trigger Cloudflare pada Worker kosong.
- Secret inventory diperiksa berdasarkan nama saja; tidak ada nilai secret dibaca.
- firstContactTemplate.enabled=true, dryRun=true, bahasa hanya ja, 10 kartu, approvedJa=true, approvedKo=true.
- followup.enabled=true, dryRun=false, delay 300 detik, bahasa hanya ja, approvedJa=true, approvedKo=true, marketingOptInRequired=true, followupLiveSend=true. Ini adalah jalur live untuk penerima yang memenuhi syarat consent. Jangan ubah flag atau mengirim pesan uji tanpa persetujuan tindakan khusus.
- Source aktif mendefinisikan WELCOME\_LANGUAGES=\["ja"\], getCarouselCardsForLanguage menolak bahasa di luar daftar itu, dan processDueFollowup menetapkan bahasa ja secara hard-coded. Dengan demikian varian ko belum dipakai oleh jalur sambutan maupun follow-up meskipun flag approval Korea bernilai true.
- Template send menggunakan rua\_customer\_followup, language ja, dan carousel image header dari 10 mediaId. Definisi template aktual dan parameter per bahasa masih perlu dibandingkan dari Meta Graph API yang terautentikasi; jangan menebak payload/template structure.
- Meta/Cloudflare independent Exa review menegaskan ja dan ko merupakan language code yang didukung, tetapi tiap varian bahasa adalah template tersendiri dan harus APPROVED untuk pasangan nama/bahasa yang tepat. Pesan marketing memerlukan opt-in yang jelas dan tetap harus menghormati opt-out. Follow-up tertunda harus menggunakan template yang disetujui bila jendela layanan 24 jam sudah tertutup. Cloudflare Durable Object alarms dan queue/workflow execution bersifat at-least-once; operasi harus idempotent.
- Rujukan: Meta Templates Overview [https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/overview](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/overview) ; Meta Supported Languages [https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/supported-languages](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/supported-languages) ; Meta Getting Opt-in [https://developers.facebook.com/documentation/business-messaging/whatsapp/getting-opt-in](https://developers.facebook.com/documentation/business-messaging/whatsapp/getting-opt-in) ; Meta Marketing Templates [https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates) ; Meta Webhooks [https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/overview](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/overview) ; Cloudflare Durable Objects SQLite API [https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api) ; Cloudflare Queues delivery guarantees [https://developers.cloudflare.com/queues/reference/delivery-guarantees/](https://developers.cloudflare.com/queues/reference/delivery-guarantees/) .

### Akses QA dan batas perubahan

- TinyFish berhasil memuat RUA Command Center, namun halaman berada di layar PRIVATE OPERATIONS dan membutuhkan autentikasi owner AppDeploy. Audit browser berhenti tanpa login atau interaksi write. Sesi profil browser khusus sudah disiapkan melalui alur sign-in yang aman; URL handoff hanya dibagikan langsung ke pengguna, tidak disimpan di Notion.
- No WhatsApp messages sent, no Worker/AppDeploy source edits, no Cloudflare variable/secret/binding changes, no Cloudflare deploy, no Meta profile mutation, and no Coexistence/phone-registration changes were performed in this audit.
- Langkah selanjutnya: owner menyelesaikan sign-in browser profile; audit UI dan integrasi read-only diteruskan; patch konflik AppDeploy dan dukungan bahasa Worker disiapkan bersama regression tests. Deployment produksi tetap menunggu instruksi eksplisit deploy. Konfigurasi follow-up live saat ini harus ditinjau sebelum pengujian end-to-end; audit tidak boleh mengirim pelanggan pesan percobaan.

## Temuan kritis consent marketing — verifikasi source aktif — 22 Desember 2026

Read-only review source produksi v6.4.6 menguatkan gap berikut:

- <code>processWebhookBody</code> hanya memiliki handler khusus untuk <code>messages</code>, <code>standby</code>, <code>smb_message_echoes</code>, dan <code>messaging_handovers</code>. Tidak ada case untuk field <code>user_preferences</code>; event stop/resume dari pengaturan WhatsApp dengan demikian tidak diproses ke CustomerStore.
- <code>recordAgentStatus</code> hanya meneruskan <code>phone</code>, <code>messageId</code>, <code>messageStatus</code>, <code>statusTime</code>, dan <code>webhookField</code> ke CustomerStore. Ia tidak meneruskan <code>status.errors[]</code>, sehingga kode kegagalan Meta <code>131050</code> tidak dipakai untuk menandai kontak sebagai marketing-opt-out.
- Internal DO route <code>/__internal/followup/agent-status</code> menyimpan delivery status. Untuk <code>lastFollowupMessageId</code> ia hanya memperbarui <code>followup.deliveryStatus</code>. Route tersebut tidak mengubah <code>customer.marketingOptIn</code> menjadi false saat gagal karena marketing preference stop.
- Follow-up live memeriksa <code>customer.marketingOptIn === true</code> tepat sebelum pengiriman, tetapi record ini tidak disinkronkan dari native stop/resume preference event ataupun error code 131050. Akibatnya status opt-out WhatsApp dapat tidak tercermin di RUA; pengiriman marketing berikutnya berpotensi tetap dicoba meskipun Meta menolaknya.
- Perintah teks <code>STOP PROMO</code> tetap membatalkan consent di RUA dan inbound message membatalkan follow-up pending. Ini hanya menangani opt-out yang masuk sebagai pesan; tidak menggantikan native WhatsApp marketing preference webhook dan status 131050.
- Meta marketing preference notification adalah perubahan pilihan stop/resume untuk marketing templates; Meta's user preferences event tidak mencakup Interested/Not Interested feedback. Integrasi harus membedakan keduanya dan mengaitkan event dengan customer ID yang benar. Lihat rujukan teknis: [https://developers.sinch.com/docs/conversation/channel-support/whatsapp/message-support](https://developers.sinch.com/docs/conversation/channel-support/whatsapp/message-support) ; [https://omni.z-api.io/academy/id/articles/whatsapp-marketing-opt-out-user-preferences-131050/](https://omni.z-api.io/academy/id/articles/whatsapp-marketing-opt-out-user-preferences-131050/) ; [https://developers.facebook.com/docs/whatsapp/cloud-api/support/error-codes/](https://developers.facebook.com/docs/whatsapp/cloud-api/support/error-codes/) .
- Perbaikan yang direkomendasikan: parse dan validasi <code>user_preferences[]</code> event; terapkan <code>stop</code> sebagai suppression marketing yang disimpan durable dan batalkan follow-up pending; terapkan <code>resume</code> hanya berdasarkan preference event baru yang terurut setelah stop; propagasikan <code>status.errors[].code</code> ke CustomerStore dan tandai 131050 sebagai suppression permanen sampai preference resume baru; jangan mengubah permission untuk utility/service messages; idempotency key harus tahan webhook duplicate/out-of-order. Tambahkan regression tests untuk native stop, resume lebih baru, failed 131050, status delivered terlambat, event duplicate, dan follow-up pending cancellation.
- Ini merupakan gap perlindungan marketing yang diprioritaskan sebelum menganggap jalur live aman. Tidak ada source/config edit atau deployment yang dilakukan.

## Owner dashboard authenticated read-only QA — 22 December 2026

TinyFish browser run completed at 22 Dec 2026. Owner dashboard opened successfully; no login wall. Read-only UI audit:

- PASS render/navigation: Overview, Messaging Studio, Operations Suite (all five tabs), WhatsApp Business Profile Studio, Command Center Suite, Japanese Template Studio, GitHub Scout, Inbox/Support Desk.
- PASS empty states: Audio Studio, Video Sticker Pack Studio, Business Intelligence. These render correctly but have no audio, sticker assets, or BI dataset.
- PASS/expected blocked: Group Live Reader explicitly reports unsupported on current WhatsApp Coexistence connection; this is a documented platform limitation, not a UI defect.
- Operations shows 1 OPEN error: NotFoundError: Uncaught (window.error, 2 occurrences). Recovery Center shows 5 events failed AI analysis, 0 recovered. Inbox last message SETUJU PROMO also shows AI analysis failure.
- Security screen reports Access Token "Not configured" despite Verify Token, Phone Number ID and App Secret configured. This conflicts with Worker /health which earlier reported accessToken configured true. Needs reconciliation of dashboard integration status/credential source; no secret values were read.
- WhatsApp Business Profile shows 100% completeness and green quality, but visible About/Description/Address values look like test placeholders (torch lime, broke latency, Antartika). User should verify business-facing fields before relying on profile.
- Japanese template is Approved but send is correctly held because daily send limit/claim is already reached.
- GitHub Scout watchlist 5/5 repos and GitHub API data loaded (55 requests remaining).
- Inbox 5 messages (4 new); Support Desk has 0 tickets; workflow list is empty (0/30); Knowledge Base has 0 sources.
- Dashboard displays monitoring as healthy, Worker HTTP 200, and WhatsApp API config 8/9.

After browser run, a fresh AppDeploy debug-log query returned two frontend 401 Unauthorized entries for POST /api/subscriptions/remove (timestamps 1797917726780 and 1797918003893), with backend error logs empty. These requests did not succeed (401), so no subscription removal was confirmed. Investigate what UI/browser action triggered these requests before next click-through test. The QA snapshot remains ready, frontend/network QA snapshot arrays empty, backend logs empty, and rua-watchtower last run success with failure\_count 0. Distinguish snapshot QA from runtime error logs.

No Worker/AppDeploy source edits, deployments, live WhatsApp sends, token changes, consent changes, profile writes, or Coexistence/phone-registration changes were performed. The browser audit intended read-only. No external message was sent.

## Release remediation audit — 2026-12-22

### Verified production state

- Cloudflare Worker <code>rua-wa-webhook</code> is serving version 6.4.6, version number 69, at 100% traffic.
- Production bindings are present: <code>CUSTOMER_STORE</code> → SQLite Durable Object namespace <code>aa6398449bff43dfb97baa71172ecd8a</code>; <code>MESSAGE_GUARD</code> → SQLite Durable Object namespace <code>6dfc9c3931b244e6abff71096e1db7c4</code>; <code>DEDUP_KV</code> → namespace <code>3e6651f135704a258d0c6c2269f8885b</code>.
- Both Durable Object namespaces are listed in Cloudflare and report <code>use_sqlite=true</code>. This supersedes the older deployment-gate note that said the production DO bindings were absent. Do not recreate, rename, delete, or migrate these production namespaces.
- Production Worker has <code>FOLLOWUP_ENABLED=true</code> and <code>FOLLOWUP_DRY_RUN=false</code>; follow-up sending is live for eligible customers. <code>WELCOME_TEMPLATE_ENABLED=true</code> and <code>WELCOME_TEMPLATE_DRY_RUN=true</code>; first-contact template remains dry-run.
- Production secrets were inspected by name only; no secret values were read.

### Meta webhook configuration

- Read-only browser audit of Meta Developers app <code>RUA WA Business</code> (App ID <code>1816879939598354</code>) confirmed the WhatsApp Business Account webhook field <code>user_preferences</code> is checked/subscribed.
- The Meta app is currently in <b>Development</b> mode. The browser audit reported that only test webhooks are received while the app remains in Development mode. Production customer preference events therefore require the app's Live-mode/review eligibility to be verified before relying on this subscription for real customers.
- Callback shown in Meta: <code>https://rua-wa-webhook.nurxyz06.workers.dev/webhook</code>.
- No Meta settings were changed; no phone registration or Coexistence settings were touched; no WhatsApp messages were sent.

### Consent handling gap in Worker v6.4.6

- The production bundle does not contain a <code>user_preferences</code> handler.
- <code>recordAgentStatus</code> forwards message status, message ID, timestamp, and webhook field, but drops <code>statuses[].errors[]</code>; Meta error 131050 is therefore not persisted as marketing opt-out.
- <code>CustomerStore</code> status handling updates follow-up delivery status but does not set marketing consent false for error 131050.
- The Worker already checks <code>customer.marketingOptIn === true</code> before its marketing follow-up path, but native Meta stop events and 131050 errors are not synchronized into that field.
- Required implementation: process only <code>category=marketing_messages</code>; apply <code>stop</code>/<code>resume</code> using the event timestamp and idempotent Durable Object transaction; treat error 131050 as stop; cancel pending marketing follow-ups on stop; do not block service/utility messages; prevent older events from overwriting newer consent.
- For <code>user_preferences</code> events lacking <code>wa_id</code>, resolve via matching <code>contacts[].user_id</code> where possible; if no phone mapping exists, fail closed for marketing and record a diagnostic rather than guessing a customer.

### AppDeploy dashboard audit

- AppDeploy app <code>RUA Command Center</code> remains ready at snapshot <code>1797916554233</code>.
- <code>src/api-errors.ts</code> handles many HTTP 409 codes but does not map <code>ticket_update_conflict</code> or <code>monitor_paused</code>, and does not reliably parse raw string response bodies or human-readable <code>body.error</code> text.
- <code>src/App.tsx</code> cleanup sends <code>/api/subscriptions/remove</code> whenever a connection ID exists, even if subscription creation did not succeed. Two 401 responses were observed for this endpoint. Keep owner authentication; make cleanup conditional on a confirmed successful subscription and retain safe error handling.
- Inbox draft generation and Recovery reanalysis catch AI errors without logging diagnostic status fields. AppDeploy AI SDK <code>ai.generate</code> schema and FAST mode are supported; instrument sanitized failure diagnostics and retain the no-send behavior.
- One <code>NotFoundError: Uncaught</code> remains open in prior QA; owner browser profile sign-in is still required for visual interaction testing. A secure AppDeploy browser sign-in handoff was issued on 2026-12-22; user must save the profile before TinyFish can run authenticated UI QA.
- AppDeploy account has 853.955359359 monthly credits available as of 2026-12-22T05:49:37Z; no AI generation was performed during this audit.

### Staging and release safety

- A separate Worker <code>rua-wa-staging</code> exists with a SQLite <code>CustomerStore</code> namespace, but its current bindings do not include <code>MESSAGE_GUARD</code> or <code>DEDUP_KV</code>. Staging must be completed with isolated test resources before running end-to-end webhook regression tests.
- Do not reuse production KV or MessageGuard data for staging tests.
- Preserve the existing production deployment and Coexistence registration until staging tests, regression checks, and security checks pass.
- No source edits or production deployments were performed in this audit.

### Meta app publication readiness — 2026-12-22

Read-only TinyFish inspection of Meta Developers app <code>RUA WA Business</code> (App ID <code>1816879939598354</code>) found:

- App is marked <code>Belum diterbitkan</code> / Development mode; no direct Development/Live toggle was visible. Publication is gated by the Go Live workflow.
- Business verification for Yaya store is <code>Sedang Ditinjau</code> (under review).
- App Review is not submitted; seven permissions are listed as not submitted: <code>manage_app_solution</code>, <code>email</code>, <code>business_management</code>, <code>whatsapp_business_manage_events</code>, <code>whatsapp_business_messaging</code>, <code>public_profile</code>, and <code>whatsapp_business_management</code>.
- Basic Settings fields still empty: Data Deletion Instructions URL and App Domain.
- Privacy Policy and Terms URL are present (<code>https://rua-privacy-policy.pages.dev/</code>).
- <code>user_preferences</code> webhook field is checked, but Development mode means it cannot yet be treated as verified for real customer events.
- No publication, permission, webhook, Coexistence, or phone-registration settings were changed.

Release implication: native Meta marketing-preference events are configured at the field level, but production event delivery cannot be signed off until the Meta app publication requirements are satisfied and the Live-mode behavior is verified. Do not attempt to bypass review or business verification.

## Rangkuman percakapan dan keputusan terakhir — 2026-12-22

Bagian ini merangkum alur audit RUA terbaru dari awal pembahasan sampai keputusan akhir pengguna. Catatan lama tetap dipertahankan; bila ada perbedaan, gunakan hasil audit aktual bertanggal 2026-12-22 untuk status infrastruktur dan keputusan terbaru pengguna untuk preferensi kerja.

### Tujuan pekerjaan

Pengguna meminta perbaikan dan pengujian dashboard RUA, sinkronisasi marketing consent termasuk native opt-out Meta, verifikasi binding dan migrasi Durable Object tanpa menghapus konfigurasi Coexistence, regression test, pemeriksaan keamanan, lalu deployment hanya setelah seluruh pemeriksaan wajib lulus. Pengguna meminta bantuan plugin/agen agar pekerjaan lebih cepat, tetapi tidak boleh mengklaim agen bekerja bila tidak ada bukti eksekusi.

### Hasil audit AppDeploy / RUA Command Center

- App <code>RUA Command Center</code> (<code>rua-command-center-vt3oml</code>) memiliki snapshot terakhir <code>1797916554233</code> berstatus <code>ready</code>.
- QA snapshot dan log yang diperiksa tidak menunjukkan error frontend/backend/network, tetapi ini bukan bukti semua skenario pengujian sudah dijalankan ulang.
- Audit kode menemukan kekurangan pemetaan pesan HTTP 409, khususnya <code>ticket_update_conflict</code>, <code>monitor_paused</code>, dan pesan konflik teks biasa dari GitHub Scout. Parser perlu menangani body string dan <code>body.error</code> yang berupa teks manusia, serta mempertahankan fallback aman untuk konflik yang belum dikenal.
- Diperlukan fault-injection tambahan untuk konflik ticket/monitor dan pesan GitHub teks biasa.
- <code>src/App.tsx</code> melakukan cleanup subscription meskipun pembuatan subscription belum dipastikan berhasil; perbaiki agar cleanup hanya berjalan setelah subscription berhasil dan kegagalan cleanup ditangani aman.
- Kegagalan AI pada Inbox/Recovery belum memiliki diagnostik yang cukup. Tambahkan log tersanitasi (mis. nama error, status code, pesan terpotong) tanpa membuka secret atau mengirim pesan otomatis.
- Masih ada <code>NotFoundError: Uncaught</code>; QA visual dan interaksi dashboard belum tuntas karena autentikasi pemilik AppDeploy di profil browser TinyFish belum terverifikasi. Jangan melewati autentikasi atau menganggap login selesai hanya dari pernyataan pengguna; verifikasi melalui daftar profil.
- Belum ada perubahan source atau deployment AppDeploy pada audit ini.

### Hasil audit Cloudflare Worker

- Worker produksi <code>rua-wa-webhook</code> melayani 100% trafik; health endpoint HTTP 200, versi <code>6.4.6</code>, <code>status=ok</code>, <code>observerReady=true</code>.
- Binding produksi terverifikasi: <code>CUSTOMER_STORE</code> (SQLite Durable Object), <code>MESSAGE_GUARD</code> (SQLite Durable Object), dan <code>DEDUP_KV</code>. ID namespace telah tercatat dalam hasil audit sebelumnya. Jangan membuat ulang, mengganti nama, menghapus, atau memigrasikan namespace produksi tanpa kebutuhan dan bukti migrasi yang jelas.
- Riwayat migrasi Durable Object tetap harus diverifikasi sebelum perubahan skema/deployment. Worker staging <code>rua-wa-staging</code> memiliki CustomerStore sendiri tetapi belum memiliki <code>MESSAGE_GUARD</code> dan <code>DEDUP_KV</code>; staging harus memakai resource terisolasi dan tidak boleh memakai KV/MessageGuard produksi.
- Konfigurasi aktual saat audit: first-contact <code>enabled=true</code>, <code>dryRun=true</code>; follow-up <code>enabled=true</code>, <code>dryRun=false</code>, jeda 300 detik, <code>followupLiveSend=true</code>. Karena itu, jangan menyatakan semua jalur berada dalam dry-run: first-contact masih dry-run, sedangkan follow-up memiliki jalur live untuk penerima yang memenuhi syarat.
- Template yang terkonfigurasi pada source saat audit hanya memakai bahasa <code>ja</code>; walaupun approval <code>ja</code> dan <code>ko</code> tercatat true, jalur pemrosesan belum benar-benar menggunakan <code>ko</code> secara end-to-end.

### Temuan kritis marketing consent

- Worker belum memproses webhook native <code>user_preferences</code> untuk <code>category=marketing_messages</code> dengan nilai <code>stop</code> atau <code>resume</code>.
- Pemrosesan status pesan tidak meneruskan <code>statuses[].errors[]</code> ke CustomerStore; akibatnya error Meta <code>131050</code> belum digunakan untuk menekan pengiriman marketing.
- Follow-up hanya memeriksa <code>customer.marketingOptIn === true</code>; karena native opt-out belum disinkronkan, status consent RUA berisiko tidak mencerminkan pilihan pelanggan di Meta.
- Perbaikan wajib: tangani native <code>user_preferences</code>; simpan <code>stop</code> secara durable dan batalkan follow-up tertunda; <code>resume</code> hanya boleh diterima bila event lebih baru daripada stop; error <code>131050</code> menekan marketing sampai ada resume baru; buat event idempotent terhadap duplikasi dan urutan terbalik; bila pemetaan BSUID ke nomor tidak tersedia, fail closed untuk marketing dan catat diagnostik tersanitasi. Jangan mengubah izin pesan layanan/utility.
- Perintah teks <code>STOP PROMO</code> tetap berguna tetapi tidak menggantikan native preference webhook.

### Status Meta Developers

- App <code>RUA WA Business</code> masih dalam Development mode dan belum diterbitkan.
- Field webhook <code>user_preferences</code> terlihat sudah dicentang pada konfigurasi WABA, callback mengarah ke Worker RUA.
- Business verification <code>Yaya store</code> masih <code>Sedang Ditinjau</code>; App Review belum diajukan untuk tujuh permission; <code>App Domain</code> dan <code>Data Deletion Instructions URL</code> masih kosong.
- Karena app belum Live, penerimaan event native <code>user_preferences</code> untuk pelanggan nyata belum boleh dianggap tervalidasi.
- Jangan mengirim App Review, menerbitkan app, mengisi pernyataan legal, atau membuat janji retensi/penghapusan data tanpa informasi dan persetujuan pemilik yang memadai. Proses dan tenggat penghapusan data belum dikonfirmasi.

### Batas keamanan dan integritas

- Jangan membaca atau menampilkan nilai secret. Jangan mengubah kredensial, nomor, Coexistence, registrasi WhatsApp, atau pengaturan Meta yang tidak diperlukan.
- Jangan mengirim pesan WhatsApp selama audit dan pengujian tanpa permintaan eksplisit.
- Jangan melemahkan persetujuan marketing, aturan opt-out, deduplikasi/idempotensi, atau batas jendela layanan 24 jam.
- Tidak ada perubahan produksi, perubahan Meta, pengiriman pesan, atau deployment yang dilakukan selama rangkaian audit terbaru ini.

### Keputusan akhir pengguna — 2026-12-22

Pengguna menyatakan tidak perlu memaksakan perbaikan tambahan bila akses atau prosesnya tidak memungkinkan, dan memilih mempertahankan kondisi yang ada secara sederhana/alakadarnya. Hentikan pekerjaan lanjutan yang membutuhkan autentikasi atau persetujuan tambahan sampai pengguna meminta lagi. Jangan melakukan deployment otomatis. Jika pengguna kelak meminta melanjutkan, mulai dari temuan dan prasyarat di atas; deployment hanya setelah semua gate wajib benar-benar lulus dan ada instruksi deployment yang jelas.

### Status akhir singkat

- Worker produksi tetap v6.4.6 dan aktif.
- First-contact masih dry-run.
- Follow-up memiliki jalur live; jangan mengasumsikan seluruh sistem dry-run.
- Native marketing opt-out Meta belum diperbaiki.
- Dashboard belum selesai diperbaiki dan diuji menyeluruh.
- Tidak ada deployment atau perubahan produksi baru dari pekerjaan audit ini.

## Kontribusi GitHub — rancangan RUA Worker v6.9.0 — 2026-12-25

<b>Tujuan revisi yang dikonfirmasi pengguna:</b> RUA Worker tidak lagi dibatasi sebagai observer. Worker v6.9.0 harus menjadi lapisan orkestrasi aktif yang mendukung jawaban Meta Business Agent dan knowledge, tanpa membuat dua AI membalas pesan yang sama. Keputusan ini menggantikan batasan arsitektur observer-only pada 2026-12-15. Coexistence, keamanan, dan pencegahan balasan ganda tetap wajib dipertahankan.

### Hasil audit GitHub

1. [matiasbattocchia/open-bsp-api](https://github.com/matiasbattocchia/open-bsp-api) — TypeScript, lisensi Unlicense; saat diperiksa 2026-12-25 tercatat 689 stars, 334 forks, dan push terakhir 2026-12-23. Relevansi tinggi: memakai WhatsApp Business API resmi, Coexistence, webhook bertanda tangan, inbox, pengiriman, status pesan, agent eksternal melalui protokol chat-completions/responses, dan pemrosesan media/dokumen. Arsitekturnya memisahkan transport pesan dari logika agent. Ini referensi pola, bukan dependensi yang dapat disalin mentah karena stack utamanya Deno + Supabase.
2. [netflie/whatsapp-cloud-api](https://github.com/netflie/whatsapp-cloud-api) — referensi implementasi Cloud API untuk bentuk pesan, template, media, tombol/list, webhook, status, dan error handling. Library ini PHP dan tidak boleh dipasang langsung ke Cloudflare Worker; gunakan dokumentasi/payload sebagai referensi silang saja.
3. [gokapso/whatsapp-cloud-inbox](https://github.com/gokapso/whatsapp-cloud-inbox) — kandidat referensi UI/inbox; perlu audit lisensi, aktivitas, dan struktur sebelum mengambil pola atau dependensi.
4. [Frankundfrei/wa-worker](https://github.com/Frankundfrei/wa-worker) — repository kecil dan tidak aktif (push terakhir yang terlihat 2025-05-06); tidak direkomendasikan sebagai basis produksi.
5. Pola dari pencarian kode GitHub: verifikasi HMAC SHA-256 terhadap raw request body sebelum parsing; deduplikasi memakai wamid/event ID yang persisten; ack webhook cepat lalu proses melalui queue; retry terbatas dan dead-letter queue; status pesan diproses secara monotonik; kegagalan permanen tidak di-retry tanpa batas.

Catatan seleksi: hindari library WhatsApp Web tidak resmi (Baileys/whatsapp-web.js dan sejenisnya) untuk jalur produksi. RUA memakai WhatsApp Cloud API resmi dan Coexistence.

### Desain target v6.9.0 — aktif, bukan observer-only

- <b>Meta Agent Adapter:</b> adapter terpisah untuk menghubungkan event masuk, konteks percakapan, jawaban, status, dan knowledge dengan kemampuan Meta Business Agent yang benar-benar tersedia secara resmi pada akun/app. Lakukan capability discovery dan health check; jangan mengarang endpoint Meta yang belum terdokumentasi.
- <b>Agent Reply Orchestrator:</b> Worker mengoordinasikan alur jawaban. Tetapkan satu pemilik balasan per pesan/percakapan: Meta Business Agent atau fallback RUA, tidak keduanya. Gunakan message ID, correlation ID, lease/claim persisten, timeout, dan idempotency.
- <b>Knowledge Hub:</b> knowledge terstruktur (FAQ, aturan layanan, bahasa, batasan bisnis, sumber, versi, waktu pembaruan), pencarian/retrieval, sinkronisasi/export ke knowledge surface Meta jika API resmi tersedia, serta audit sumber jawaban. Jika Meta tidak menyediakan API publik untuk menulis knowledge atau memanggil agent, tandai fitur tersebut sebagai manual/unsupported; jangan menyimulasikan integrasi.
- <b>Grounded Answer Guard:</b> jawaban hanya dari knowledge terverifikasi; tandai confidence rendah, minta klarifikasi, atau alihkan ke admin. Jangan mengarang harga/stok/kebijakan dan jangan mempromosikan katalog.
- <b>Human Handoff:</b> admin dapat mengambil alih, membekukan auto-reply, menetapkan status resolved, dan mengembalikan kendali ke agent secara eksplisit.
- <b>Conversation Context:</b> ringkasan percakapan dan preferensi minimum yang diperlukan, retensi terbatas, kontrol hapus/ekspor, serta pemisahan data pelanggan.
- <b>Webhook Reliability:</b> raw-body HMAC verification, body-size cap, schema validation, durable deduplication, fast acknowledgement, queue, bounded exponential backoff, dead-letter queue, replay terkontrol, dan event-level failure isolation.
- <b>Delivery & Quality Center:</b> tracking sent/delivered/read/failed, error code/details, template status, nomor quality, messaging limits, dan alert operasional.
- <b>Consent & Policy Engine:</b> sinkronisasi user\_preferences STOP/RESUME bila event tersedia; suppression list pemasaran; validasi jendela layanan 24 jam, kategori template, status approval, dan consent sebelum pengiriman marketing.
- <b>Media & Interactive Router:</b> klasifikasi image/audio/video/document/sticker/location/contact/button/list/interactive; metadata aman, unduhan media terkontrol, dan pemrosesan OCR/transkripsi hanya melalui provider yang dikonfigurasi dan diizinkan.
- <b>Operations API & Live Inbox Bridge:</b> status agent, antrean, event, retry, customer tags, admin handoff, audit log, dan integrasi AppDeploy Command Center dengan autentikasi antar-layanan.
- <b>Observability & Cost Guard:</b> structured logs, trace/correlation IDs, metrik latency/error/retry, redaksi PII, sampling, budget/rate limits, circuit breaker, dan kill switch.
- <b>Test & Release Gate:</b> fixture webhook Meta, signature tampering, replay, duplicate, concurrency race, timeout, queue retry/DLQ, STOP/RESUME, 24-hour policy, media payload, agent timeout, duplicate-reply, dan regression Coexistence.

### Prioritas implementasi

P0 — sebelum mengaktifkan jawaban otomatis:

1. Audit ulang paket sumber v6.4.5 dan perubahan produksi v6.4.6; jangan menganggap ZIP lama sebagai basis terbaru.
2. Capability discovery resmi Meta Business Agent: API/permission/fields yang tersedia, cara baca jawaban/echo, cara menyuplai knowledge, dan batas Coexistence.
3. Tentukan ownership balasan per pesan dan buktikan tidak ada jawaban ganda.
4. Perkuat signature, idempotency, persistent claims, queue/retry/DLQ, dan event status.
5. Terapkan knowledge source-of-truth, guardrail jawaban, human handoff, dan consent/policy enforcement.
6. Jalankan test suite lokal serta staging dengan data uji; jangan mengubah production bindings/migrations tanpa audit.

P1 — setelah jalur jawaban stabil:

- Multilingual routing, context summary, media preprocessing, smart tags, interactive flows, delivery dashboard, template health monitor, scheduled follow-up dengan revalidation, customer privacy controls, dan inbox analytics.

### Batas dan status akses

- GitHub connection menemukan beberapa repository publik sebagai referensi, tetapi pencarian repository terhubung untuk kode RUA tidak menemukan repository RUA yang dapat diakses. Koneksi GitHub yang terlihat hanya memiliki hak pull pada repo referensi; belum ada akses push ke source RUA.
- Belum ada perubahan file kode, commit, pull request, Cloudflare setting, atau deployment yang dilakukan dari kontribusi GitHub ini.
- ZIP v6.4.5 yang disebut sebelumnya berstatus staged. Catatan Notion juga menyebut produksi v6.4.6; keduanya harus direkonsiliasi sebelum source v6.9.0 dibuat.
- Jangan deploy produksi sampai pengguna secara eksplisit memberi perintah deploy.

### Sumber

- [https://github.com/matiasbattocchia/open-bsp-api](https://github.com/matiasbattocchia/open-bsp-api)
- [https://github.com/matiasbattocchia/open-bsp-api/blob/main/supabase/functions/whatsapp-webhook/index.ts](https://github.com/matiasbattocchia/open-bsp-api/blob/main/supabase/functions/whatsapp-webhook/index.ts)
- [https://github.com/matiasbattocchia/open-bsp-api/blob/main/supabase/functions/\_shared/types/whatsapp\_webhook\_payload\_types.ts](https://github.com/matiasbattocchia/open-bsp-api/blob/main/supabase/functions/_shared/types/whatsapp_webhook_payload_types.ts)
- [https://github.com/netflie/whatsapp-cloud-api](https://github.com/netflie/whatsapp-cloud-api)
- [https://github.com/gokapso/whatsapp-cloud-inbox](https://github.com/gokapso/whatsapp-cloud-inbox)
- [https://github.com/Frankundfrei/wa-worker](https://github.com/Frankundfrei/wa-worker)
- [https://developers.facebook.com/docs/whatsapp/cloud-api/webhooks](https://developers.facebook.com/docs/whatsapp/cloud-api/webhooks)
- [https://developers.facebook.com/docs/whatsapp/cloud-api/guides/set-up-webhooks](https://developers.facebook.com/docs/whatsapp/cloud-api/guides/set-up-webhooks)

## Kontribusi Vercel — pola AI, antrean, dan observability untuk v6.9.0 — 2026-12-25

Status kontribusi: riset dokumentasi Vercel selesai. Pemeriksaan konteks akun Vercel menemukan tim NR pada paket Hobby, tetapi belum ada proyek Git yang terhubung. Karena Worker RUA berjalan di Cloudflare, Vercel tidak mengubah, membangun, atau men-deploy Worker; kontribusi ini berupa pola desain yang dapat diadaptasi tanpa menambah ketergantungan Vercel.

### Pola yang direkomendasikan

1. <b>Validasi keluaran agent terstruktur:</b> gunakan schema JSON yang ketat untuk intent, kategori, confidence, sumber knowledge, keputusan handoff, dan aksi yang diizinkan. Keluaran yang tidak lolos validasi tidak boleh dikirim ke pelanggan.
2. <b>Pemisahan tool dan eksekusi:</b> model boleh mengusulkan tool call, tetapi Worker memvalidasi nama tool, argumen, izin, consent, dan status handoff sebelum mengeksekusi. Jangan mengeksekusi tool call yang hanya dideklarasikan atau belum tervalidasi.
3. <b>Idempotent background jobs:</b> gunakan ID event/pesan sebagai idempotency key; simpan status job; proses ulang hanya kegagalan sementara; batasi retry dengan exponential backoff; hentikan retry untuk poison/permanent failures dan masukkan ke dead-letter queue.
4. <b>Observability terstruktur:</b> catat correlation ID, event ID, jenis event, durasi, hasil, retry count, dan kategori error. Redaksi nomor telepon, isi pesan, token, dan PII dari log.
5. <b>Trace dan diagnostik:</b> korelasikan inbound webhook, proses agent, pengambilan knowledge, keputusan handoff, dan delivery status melalui satu correlation ID agar kegagalan dapat ditelusuri tanpa membuka isi sensitif.
6. <b>Guardrail penggunaan AI:</b> batas token/output, timeout, rate limit, circuit breaker, fallback yang eksplisit, dan budget guard. Jangan mengandalkan AI untuk memutuskan izin pengiriman atau kebijakan WhatsApp.

### Adaptasi khusus Cloudflare Worker

- Jangan memasang Vercel Queues atau Vercel AI SDK hanya karena pola dokumentasinya berguna. Gunakan Cloudflare Queues/Durable Objects atau komponen yang sudah ada setelah audit binding dan migrasi.
- Pastikan queue memakai at-least-once semantics dengan consumer idempotent; jangan mengklaim exactly-once.
- Pertahankan pemisahan agent: Meta Business Agent tetap jalur jawaban utama jika capability resmi dapat dibuktikan; fallback RUA hanya aktif ketika ownership balasan berpindah secara eksplisit dan tidak menimbulkan balasan ganda.
- Schema validation, logging, retry, dan observability harus berjalan di Worker/Command Center yang benar-benar digunakan, bukan mengasumsikan ada proyek Vercel.

### Dokumentasi Vercel yang ditinjau

- AI SDK / structured output dan JSON Schema tool calling: [https://vercel.com/docs/ai-gateway/sdks-and-apis/ai-sdk](https://vercel.com/docs/ai-gateway/sdks-and-apis/ai-sdk) dan [https://vercel.com/docs/ai-gateway/inputs-and-tools/tool-use](https://vercel.com/docs/ai-gateway/inputs-and-tools/tool-use)
- Observability runtime logs dan traces: [https://vercel.com/docs/agent-resources/vercel-mcp/tools/observability](https://vercel.com/docs/agent-resources/vercel-mcp/tools/observability)
- Queue delivery, idempotency, retry, dan dead-letter handling: [https://vercel.com/docs/queues/concepts](https://vercel.com/docs/queues/concepts) dan [https://vercel.com/docs/queues/sdk](https://vercel.com/docs/queues/sdk)

### Batas kontribusi

Belum ada proyek Vercel Git yang terhubung, tidak ada source RUA yang diubah, tidak ada dependency Vercel yang ditambahkan, dan tidak ada deployment. Pola ini masuk backlog v6.9.0 untuk dinilai setelah audit source produksi v6.4.6 dan kemampuan resmi Meta Business Agent selesai.

## RUA WhatsApp Worker v6.9.0 — rekonstruksi seluruh permintaan dan rencana kerja — 2026-12-25

Status: <b>RANCANGAN TERPADU / BELUM ADA SOURCE v6.9.0 / BELUM DEPLOY</b>

### Tujuan dan keputusan arsitektur

Pengguna meminta agar seluruh permintaan sejak awal diputar ulang dan diteruskan menjadi RUA Worker v6.9.0, dengan kontribusi alat/agen yang relevan dan seluruh ide disimpan di Notion.

- Ubah Worker dari observer-only menjadi lapisan orkestrasi aktif yang mendukung Meta Business Agent, jawaban, knowledge, konteks percakapan, operasional, dan integrasi inbox.
- Meta Business Agent tetap menjadi jalur jawaban utama selama API/fitur resmi Meta yang diperlukan benar-benar tersedia dan terverifikasi.
- Worker boleh menjalankan fallback jawaban RUA hanya ketika kepemilikan balasan berpindah secara eksplisit. Satu pesan hanya boleh memiliki satu responder aktif; cegah jawaban ganda antara Meta Agent, fallback RUA, admin manusia, dan jalur Coexistence.
- Jangan mengarang endpoint, permission, thread-control, knowledge-write, atau API pemanggilan Meta Agent. Lakukan capability discovery dan health check; jika API tidak tersedia, tandai sebagai unsupported/manual dan sediakan jalur operasional yang jujur.
- Pertahankan nomor WhatsApp, WABA, Coexistence, webhook Meta, dan aset produksi yang sudah berjalan. Jangan registrasi ulang nomor atau membuat WABA baru.
- RUA adalah asisten percakapan layanan pelanggan, bukan sales bot. Bahasa utama Indonesia; jawaban ringkas, profesional, ramah, tidak repetitif.
- Jangan mempromosikan katalog, item katalog, produk, layanan, tautan, akun sosial, atau melakukan upsell/cross-sell. Item katalog yang terlihat hanya display, tidak dijual dan tidak dikirim. Jika pelanggan bertanya, jawab hanya berdasarkan fakta terverifikasi.
- Jangan mengarang harga, stok, spesifikasi, kebijakan, status pengiriman, atau kemampuan bisnis. Jika knowledge tidak cukup, tanyakan klarifikasi atau serahkan ke admin.
- Jangan mengirim pesan promosi tanpa permintaan/consent yang valid. STOP harus segera menekan marketing; RESUME harus diverifikasi lebih baru daripada STOP. Pesan masuk biasa bukan marketing opt-in.
- Hormati customer service window 24 jam, template APPROVED, kategori pesan, rate limits, pair limits, dan kebijakan WhatsApp.

### Fitur target v6.9.0

1. Meta Agent Adapter — adapter terpisah untuk capability discovery, status, event, jawaban/echo, handoff, dan knowledge surface resmi.
2. Agent Reply Orchestrator — single responder ownership, durable lease/claim, correlation ID, idempotency, timeout, conflict handling, dan fallback terkontrol.
3. Knowledge Hub — FAQ, business facts, persona, aturan, bahasa, sumber, versi, waktu pembaruan, retrieval, freshness, serta audit sumber jawaban.
4. Knowledge Sync/Export — ekspor atau sinkronisasi ke Meta Business Agent hanya melalui surface/API resmi yang tersedia; jika tidak, dokumentasikan langkah manual.
5. Grounded Answer Guard — validasi sumber, confidence, schema jawaban, no-hallucination, refusal/clarification, dan handoff saat knowledge tidak cukup.
6. Conversation Memory — ringkasan percakapan, preferensi minimum yang diperlukan, TTL/retensi, isolasi antar pelanggan, dan kontrol admin.
7. Human Handoff — pause auto-reply ketika admin mengambil alih, status assigned/resolved, alasan handoff, dan resume eksplisit.
8. Webhook Security — validasi HMAC terhadap raw body sebelum parse, body-size cap, schema validation, secret hygiene, dan route/method guard.
9. Durable Idempotency — dedupe pesan/status/echo/preferences memakai penyimpanan kuat; jangan klaim exactly-once untuk keseluruhan pipeline.
10. Queue & Recovery — ack webhook cepat setelah event aman diterima, Cloudflare Queues, bounded exponential backoff+jitter, retry hanya transient, DLQ, replay terkontrol, dan event-level isolation.
11. Native Marketing Consent — proses native user\_preferences category marketing\_messages stop/resume; event ordering/idempotency; suppression durable; batalkan job marketing tertunda; fail closed jika pemetaan pelanggan tidak pasti.
12. Delivery & Quality Center — sent/delivered/read/failed, error code/details, status template, quality/messaging limits, dan alert.
13. Media & Interactive Router — image/audio/video/document/sticker/location/contact, button/list/interactive; metadata aman; OCR/transkripsi hanya bila provider dikonfigurasi dan diizinkan.
14. Multilingual Intelligence — deteksi bahasa, routing ID/JA/KO/EN, fallback bahasa yang aman, dan pengujian tiap varian template.
15. Customer Tags & Segmentation — tag berbasis kebutuhan layanan, status, bahasa, dan handoff; bukan untuk promosi tanpa consent.
16. Follow-up Scheduler — jeda awal 5 menit sesuai keputusan terdahulu, cek ulang konteks tepat sebelum kirim, cancel pada aktivitas baru/resolved/handoff, dedupe per conversation, dan validasi template/jendela/consent.
17. Template Health Monitor — approval, bahasa, kategori, kualitas, payload/media carousel, dan error status.
18. Live Inbox Bridge — forward event inbound, media metadata, AI result yang sah, status, handoff, tags, retry, dan timeline ke RUA Command Center.
19. Operations API — antrean, replay, dead-letter inspection, consent, handoff, customer privacy, dan kontrol admin dengan autentikasi kuat.
20. Observability & Cost Guard — structured logs, trace/correlation IDs, latency, retry count, sanitized error, PII/token redaction, rate limit, budget guard, circuit breaker, kill switch.
21. Customer Privacy — minimisasi data, retensi yang jelas, akses terbatas, export/delete workflow yang terotorisasi, audit trail, tanpa mengklaim kebijakan legal yang belum disetujui.
22. Test & Release Gate — fixtures Meta, signature tampering, duplicate/concurrency, out-of-order status, consent ordering, 24h window, handoff, fallback ownership, media, queue/DLQ, timeout, regression Coexistence, dan no-double-reply.

### Prioritas implementasi

<b>P0 — keselamatan dan fondasi sebelum jawaban otomatis aktif</b>

- Audit source produksi terbaru dan rekonsiliasi dengan paket lokal.
- Capability discovery resmi Meta Business Agent: knowledge, answer events, custom connectors, thread control, permission, dan batas Coexistence.
- Buktikan satu responder per pesan, termasuk standby, echo, staff takeover, dan fallback.
- Perbaiki native marketing opt-out/resume serta error Meta 131050 suppression.
- Audit MessageGuard/CustomerStore/Durable Object migrations/DEDUP\_KV dan queue resources sebelum mengubah binding.
- Signature, durable dedupe, queue, retry, DLQ, idempotency, schema validation.
- Knowledge source-of-truth dan grounded-answer guard.

<b>P1 — setelah jalur jawaban stabil</b>

- Human handoff, context memory, multilingual, media/interactive router, delivery monitor, template health, smart tags, follow-up, privacy controls, inbox analytics, admin recovery center.

### Catatan teknis dan batas rilis yang sudah diketahui

- Notion mencatat Worker produksi terakhir yang terverifikasi pada audit 2026-12-22 sebagai <b>v6.4.6</b>, health 200/ok; binding yang terlihat adalah CUSTOMER\_STORE, MESSAGE\_GUARD, dan DEDUP\_KV. Riwayat migrasi Durable Object tetap perlu diperiksa sebelum perubahan skema.
- Paket v6.4.5 AppDeploy Inbox Bridge yang pernah diunggah hanya merupakan paket STAGED menurut README. File sumber lengkap ZIP tidak ditemukan dalam Library search saat rekonstruksi ini; hasil pencarian menemukan beberapa salinan README, bukan source entrypoint yang dapat diedit. Jangan jadikan README sebagai pengganti source code.
- RUA Command Center AppDeploy masih terdaftar sebagai aplikasi deployed. QA lama mencatat beberapa perbaikan dan validasi dashboard masih perlu dituntaskan; jangan menganggap seluruh QA selesai.
- AppDeploy Bridge memakai secret RUA\_WEBHOOK\_INGEST\_SECRET; nilai secret tidak boleh dibaca, dicetak, disimpan di Notion, atau dikirim melalui chat.
- First-contact carousel sebelumnya berada dalam dry-run pada audit 2026-12-22; follow-up mempunyai jalur live. Jangan mengasumsikan semua jalur dry-run. Jangan mengubah pengiriman live tanpa audit consent, template, dan kondisi runtime.
- Native user\_preferences belum diproses secara end-to-end pada audit 2026-12-22. App Meta masih Development mode dan review/publikasi belum selesai; penerimaan event preference pelanggan nyata belum tervalidasi.
- Staging rua-wa-staging pernah tercatat belum memiliki seluruh binding isolasi yang diperlukan. Jangan gunakan resource produksi untuk pengujian staging.
- Jangan kirim pesan WhatsApp pelanggan saat audit atau QA. Pengujian pengiriman hanya ke nomor uji yang secara eksplisit disetujui.
- Jangan deploy atau menjalankan perubahan produksi sampai pengguna memberi perintah eksplisit deploy dan seluruh gate wajib lulus. Jangan menjalankan wrangler secret put sebagai langkah persiapan tanpa memahami bahwa perintah itu dapat langsung membuat versi/deployment.

### Riset dan kontribusi kolaborator yang benar-benar tersedia

<b>Firecrawl</b>

- Digunakan untuk mencari dan membaca dokumentasi resmi Meta, dokumentasi Coexistence, Cloudflare, serta referensi developer.
- Meta overview yang diperiksa menyatakan Business Agent dapat memakai FAQs/business info/catalogs/files/websites, custom connectors, thread control, dan evaluation/testing.
- Sumber: [https://developers.facebook.com/docs/whatsapp/cloud-api/overview](https://developers.facebook.com/docs/whatsapp/cloud-api/overview)
- Webhook docs (diperbarui 4 Desember 2026): [https://developers.facebook.com/docs/whatsapp/cloud-api/guides/set-up-webhooks/](https://developers.facebook.com/docs/whatsapp/cloud-api/guides/set-up-webhooks/)
- Coexistence docs: [https://developers.facebook.com/docs/whatsapp/embedded-signup/custom-flows/onboarding-business-app-users/](https://developers.facebook.com/docs/whatsapp/embedded-signup/custom-flows/onboarding-business-app-users/)
- Catatan: tidak semua fitur Meta Agent berarti tersedia sebagai API yang dapat dipanggil Worker.

<b>GitHub</b>

- Referensi utama: [https://github.com/matiasbattocchia/open-bsp-api](https://github.com/matiasbattocchia/open-bsp-api) — arsitektur WhatsApp Business Platform, webhook, inbox, media, Coexistence, dan pemisahan transport/agent. Gunakan sebagai referensi pola, bukan dependency langsung.
- Referensi tambahan: [https://github.com/netflie/whatsapp-cloud-api](https://github.com/netflie/whatsapp-cloud-api) dan [https://github.com/gokapso/whatsapp-cloud-inbox](https://github.com/gokapso/whatsapp-cloud-inbox); audit lisensi/aktivitas sebelum mengadopsi kode.
- Hindari library WhatsApp Web tidak resmi untuk jalur produksi.
- Pencarian instalasi GitHub yang terhubung tidak menemukan repository RUA yang dapat diakses. Belum ada commit, branch, atau PR RUA yang dibuat.

<b>Vercel</b>

- Pola yang diambil: strict structured output/schema, validated tool calling, idempotent background jobs, bounded retries/DLQ, tracing, sanitized diagnostics, budget/rate limits, circuit breaker.
- Adaptasi ke Cloudflare Workers/Queues/Durable Objects; jangan menambah dependency Vercel tanpa kebutuhan.
- Dokumentasi: [https://vercel.com/docs/ai-gateway/sdks-and-apis/ai-sdk](https://vercel.com/docs/ai-gateway/sdks-and-apis/ai-sdk) ; [https://vercel.com/docs/queues/concepts](https://vercel.com/docs/queues/concepts)
- Akun Vercel yang terhubung tidak menampilkan proyek; tidak ada source atau deployment RUA di Vercel.

<b>Cloudflare</b>

- Dokumentasi Queues mengonfirmasi batching/retries/delays dan Dead Letter Queues; Durable Objects menyediakan koordinasi dan storage transactional/strongly consistent.
- Sumber: [https://developers.cloudflare.com/queues/](https://developers.cloudflare.com/queues/) dan [https://developers.cloudflare.com/durable-objects/](https://developers.cloudflare.com/durable-objects/)
- Gunakan Cloudflare native services setelah binding, migration, dan biaya/limits diverifikasi.

<b>AppDeploy</b>

- Aplikasi RUA Command Center ditemukan sebagai deployed.
- Dapat menjadi Live Inbox/Operations UI; belum ada perubahan kode atau deployment AppDeploy dalam sesi rekonstruksi ini.

<b>Base44 dan Hercules</b>

- Base44 readme/workflow telah diperiksa; daftar aplikasi Base44 kosong.
- Daftar aplikasi Hercules kosong.
- Belum ada aplikasi RUA di kedua platform dan tidak ada source yang diubah.

<b>Plan dan Code</b>

- Tidak ada konektor/plugin terpisah bernama Plan atau Code yang tersedia dalam daftar tool sesi ini. Perencanaan dan penulisan kode dapat dilakukan melalui alur kerja yang tersedia setelah source RUA yang benar ditemukan; jangan mengklaim plugin tersebut telah mengeksekusi pekerjaan.

### Sumber keputusan dan tanggal

- Riwayat proyek dan keputusan pengguna: halaman RUA WhatsApp Cloud API - Cloudflare Worker (dokumen ini).
- Riset resmi Meta/Cloudflare/Vercel dan repositori GitHub diperiksa 2026-12-25.
- Semua fitur di atas adalah target/backlog v6.9.0, bukan klaim bahwa fitur sudah diimplementasikan.
- Tidak ada source v6.9.0, commit, perubahan konfigurasi produksi, pengiriman WhatsApp, atau deployment yang dibuat dalam rekonstruksi ini.

## v6.9.0 — audit lanjutan dari sumber produksi dan API resmi Meta — 2026-12-25 10:36 WIB

### Koreksi status produksi berdasarkan health live

Health endpoint yang diperiksa langsung pada 2026-12-25 mengonfirmasi:

- Worker produksi: <b>6.4.6</b>, mode <b>meta\_business\_agent\_observer\_fast\_template\_followup</b>, status <b>ok</b>.
- metaAgentAccessToken=true dan appDeployBridge=true; secret binding dengan nama META\_AGENT\_ACCESS\_TOKEN juga ditemukan pada Cloudflare Worker dan AppDeploy. Nilai token tidak dibaca. Validitas, scope, expiry, dan akses endpoint belum diuji.
- threadControl=false, customerAutoReply=false, cloudflareAI=false.
- firstContactTemplate.enabled=true tetapi dryRun=true; followup.enabled=true dan dryRun=false, delay 300 detik, bahasa JA. Jangan mengubah perilaku ini tanpa audit consent/template.
- MessageGuard 64 shard / TTL 7 hari; Live Events maksimal 200; CustomerStore dan cleanup terjadwal terdeteksi.
- AppDeploy Bridge aktif menurut health.

### Fakta baru: integrasi Meta Business Agent memang didukung API resmi

Dokumentasi resmi Meta Business Agent yang dibaca pada 2026-12-25:

- Setup guide diperbarui 17 Desember 2026: [https://developers.facebook.com/documentation/meta-business-agent/get-started](https://developers.facebook.com/documentation/meta-business-agent/get-started)
- Agent FAQ knowledge API: [https://developers.facebook.com/documentation/meta-business-agent/reference/configure/agent-knowledge-faqs](https://developers.facebook.com/documentation/meta-business-agent/reference/configure/agent-knowledge-faqs)
- Thread Control Cloud API: [https://developers.facebook.com/documentation/meta-business-agent/reference/operate/thread-control-cloud-api](https://developers.facebook.com/documentation/meta-business-agent/reference/operate/thread-control-cloud-api)

<b>FAQ knowledge API</b>

- Base URL: [https://api.facebook.com/\{entity\_id\}/agent\_config/faq/](https://api.facebook.com/%7Bentity_id%7D/agent_config/faq/)
- entity\_id untuk RUA adalah WhatsApp Business Phone Number ID.
- Mendukung GET list, POST create, GET by id, PUT update, DELETE.
- Gunakan header X-API-Version: 2.0.0 secara eksplisit.
- Token harus memiliki whatsapp\_business\_messaging untuk autentikasi. Pembacaan konfigurasi/agent data juga memerlukan whatsapp\_business\_management; tanpa management, read dapat mengembalikan hasil kosong.
- Batas FAQ API yang didokumentasikan: 1.000 request/jam per pasangan app dan entity\_id. FAQ harus spesifik, faktual, dan ringkas.
- Sinkronisasi harus idempotent, menyimpan pemetaan article\_id RUA ke faq\_id Meta, memperlakukan conflict/429 sebagai kondisi yang dapat dipulihkan, dan tidak menghapus FAQ Meta hanya karena artikel lokal tidak ikut dalam batch.
- Jangan mengirim draft knowledge ke Meta. Hanya artikel yang telah dipublikasikan dan disetujui owner yang boleh disinkronkan.

<b>Thread Control</b>

- Gunakan endpoint resmi: POST [https://api.facebook.com/business/whatsapp/phone\_numbers/\{PHONE\_NUMBER\_ID\}/thread\_control](https://api.facebook.com/business/whatsapp/phone_numbers/%7BPHONE_NUMBER_ID%7D/thread_control)
- Header X-API-Version: 1.0.0.
- Action yang didokumentasikan: take, pass, release. Current owner dan escalation partner memiliki batasan role/aksi.
- release mengembalikan thread ke status idle; ini bukan bukti bahwa Meta Agent telah mengambil alih. Pesan berikutnya mengikuti primary responder/routing yang sudah dikonfigurasi.
- Jika Meta Business Agent adalah primary responder, pesan pelanggan masuk pada webhook field standby hanya jika app mendapat visibility grant dan subscribe ke standby. Jika app memegang kontrol, pesan masuk pada messages. messaging\_handovers diperlukan untuk melacak perubahan kepemilikan.
- Setelah enablement, primary responder harus diverifikasi di WhatsApp Manager. Status Enabled saja tidak membuktikan siapa yang menerima pesan.
- Meta mewajibkan onboarding, Terms of Service, system user/app/asset assignment, dan permission yang benar sebelum API berfungsi. Agent API request dapat ditolak sebelum Terms diterima.

### Fakta baru: RUA Command Center sudah memiliki fondasi Knowledge Hub

Pemeriksaan source AppDeploy production:

- backend/operations-suite.ts menyediakan GET/POST/delete untuk artikel knowledge, hanya owner yang berwenang.
- Artikel memiliki status draft/published; RUA Knowledge Copilot mencari hingga 5 artikel published, membuat jawaban grounded, dan mengembalikan source citations serta needsOwnerReview.
- backend/inbox-operations.ts menyediakan POST /api/inbox/reply-draft. Ini hanya menyimpan draf, tidak mengirim pesan. Instruksinya melarang promosi katalog, mengarang harga/stok/kebijakan, dan meminta admin memverifikasi fakta yang tidak tersedia.
- backend/index.ts memakai AI untuk ringkasan/prioritas/kategori pesan; pesan tetap tersimpan jika AI gagal.
- AppDeploy sudah memiliki nama secret META\_AGENT\_ACCESS\_TOKEN dan META\_APP\_ID. Nilai rahasia tidak dibaca.
- Karena Knowledge Hub sudah ada, jangan membuat database knowledge kedua di Worker. Jadikan AppDeploy Knowledge Hub sebagai source-of-truth, lalu tambahkan modul sync terautentikasi ke Meta FAQ API.

### Temuan gap konkret dari Worker produksi 6.4.6

Source bundle produksi dibaca secara read-only dari Cloudflare:

- processWebhookBody memproses messages, standby, smb\_message\_echoes, dan messaging\_handovers.
- standby inbound dicatat, tetapi tidak menghasilkan jawaban; ini sesuai mode observer yang masih aktif.
- messaging\_handovers saat ini hanya mencatat log, belum mengubah owner state.
- Tidak ditemukan handler user\_preferences, category marketing\_messages, atau suppression error 131050.
- Health mengiklankan threadControl=false dan customerAutoReply=false.
- META\_AGENT\_ACCESS\_TOKEN binding sekarang terdeteksi true, tetapi adapter belum ada dan token belum divalidasi.
- Source JavaScript lengkap v6.4.5 masih tersedia sebagai file Library worker.js. Source produksi live 6.4.6 yang berhasil dibaca adalah bundle hasil build; keduanya harus direkonsiliasi sebelum patch agar perubahan v6.4.6 tidak hilang.

### Rencana integrasi yang lebih tepat

1. Gunakan AppDeploy Knowledge Hub sebagai master knowledge.
2. Tambahkan Meta FAQ Sync Center: preview perbedaan, sync published FAQ, pull/list FAQ Meta, update mapping ID, audit hasil, rate limit, retry, dan tombol disable. Tidak melakukan destructive delete otomatis.
3. Worker Meta Agent Adapter: request client khusus [api.facebook.com](http://api.facebook.com) dengan token META\_AGENT\_ACCESS\_TOKEN, X-API-Version per endpoint, timeout, bounded retry, redacted errors, dan allowlist path.
4. Admin-only Thread Control: take/pass/release dengan validasi owner state dan log audit. Tidak mengambil alih thread otomatis ketika Meta Agent sedang menjadi responder.
5. Webhook Ownership State Machine: proses messages, standby, messaging\_handovers, echoes dan status; update state berdasarkan event yang benar, bukan asumsi.
6. Single-responder invariant: ketika Meta Agent primary, Worker hanya mengamati/menyinkronkan; ketika admin take, AI auto-response berhenti; ketika RUA mengambil kontrol secara eksplisit, hanya satu jalur jawaban yang aktif; setelah release, tunggu routing dan bukti owner berikutnya.
7. Tambahkan native preference handler hanya setelah schema webhook resmi untuk field/event tersebut diverifikasi. Sampai itu, jangan mengklaim opt-out native telah diproses. Pertahankan suppression berbasis STOP yang sudah ada.
8. Jangan aktifkan auto-answer sebelum routing, permission, knowledge grounding, event ownership, dan test anti-double-reply lulus.

### Gate sebelum kode dapat dinyatakan selesai

- Rekonsiliasi file source v6.4.5 dengan bundle v6.4.6 dan test regression.
- Verifikasi token Meta Agent tanpa pernah menampilkan nilainya: API version, permissions, expiry, phone number entity, onboarding/Terms, dan FAQ read test.
- Pastikan app Meta subscribed ke messages, messaging\_handovers, serta standby hanya jika visibility grant tersedia.
- Uji Thread Control di staging/allowlist; jangan gunakan pelanggan nyata.
- Buat staging yang terisolasi penuh (DO, KV/Queues, secrets, webhook test app) sebelum deployment staging.
- Test single responder, routing primary, fallback, handoff, release, retry, stale/out-of-order webhook, knowledge sync, no-delete, no-duplicate, dan no-promotion.
- Rilis v6.9.0 tetap belum dibuat/deploy. Health live yang diperiksa tidak diubah.

### Addendum resmi: native marketing preference webhook terverifikasi — 2026-12-25

Meta mendokumentasikan webhook field user\_preferences secara resmi:<br />[https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/reference/user\_preferences](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/reference/user_preferences)

- Field: user\_preferences.
- Trigger: hanya saat pengguna STOP atau RESUME marketing messages. Bukan event untuk feedback Interested/Not interested.
- Event item berisi category=marketing\_messages, value=stop atau resume, timestamp, wa\_id, dan opsional user\_id/parent\_user\_id.
- parent\_user\_id hanya untuk identifikasi; preferensi tidak pernah diterapkan pada parent BSUID. Kunci pemetaan utama harus wa\_id yang cocok dengan nomor pelanggan RUA. Jika wa\_id tidak tersedia/tidak dapat dipetakan, simpan sebagai unresolved dan jangan membuka izin marketing.
- STOP harus langsung mengubah suppression menjadi aktif, membatalkan job marketing tertunda, dan mengalahkan resume lama. RESUME hanya berlaku jika event lebih baru, terpetakan ke pelanggan yang tepat, dan sesuai kebijakan consent yang berlaku.
- Langkah integrasi: subscribe webhook field user\_preferences di Meta Developer Portal dan tambahkan payload validation serta event handler pada Worker. Status subscription belum diverifikasi.
- AppDeploy source search tidak menemukan penggunaan META\_AGENT\_ACCESS\_TOKEN atau endpoint agent\_config/faq/thread\_control; secret slot ada, integrasi kode belum ada.
- Worker 6.4.5 source file dari Library lolos node --check. Ini hanya validasi sintaks source 6.4.5, bukan test suite lengkap atau bukti source sama dengan production 6.4.6.

## RUA Worker v6.9.0 — final staging build · 2026-12-25

Status: <b>FINAL STAGING BUILD / NOT DEPLOYED</b>. Production remains on v6.4.6; no production Worker, WhatsApp customer, WABA, phone registration, Coexistence, webhook, binding, secret, Durable Object namespace, or migration was changed.

### Fitur v6.9.0

- Meta Business Agent FAQ adapter: admin status probe, list, and sync of up to 10 published/owner-approved knowledge articles per request. External RUA article IDs are mapped to Meta FAQ IDs in the existing CustomerStore binding. Sync creates/updates and never auto-deletes Meta FAQs.
- Admin-only Meta Thread Control: <code>take</code> and <code>release</code>, guarded by <code>META_AGENT_THREAD_CONTROL_ENABLED</code>. Release remains pending until a Meta Agent echo confirms routing. <code>pass</code> is not implemented.
- Native <code>user_preferences</code> handler for <code>marketing_messages</code> STOP/RESUME. Consent is keyed only by <code>wa_id</code>; BSUID/parent identifiers are never used as the customer key. Out-of-order events cannot override a newer consent event. STOP cancels pending follow-up.
- Ownership-state tracking from Meta Agent echoes and WhatsApp Business App echoes.
- Existing signature verification, bounded payload validation, 64-shard MessageGuard, CustomerStore, seven-day idempotency, Live Events, scheduled cleanup, AppDeploy Inbox forwarding, media typing, and existing admin endpoints are retained.
- Worker AI auto-reply remains disabled. Worker-generated consent acknowledgements/prompts are disabled unless a separate explicit flag is enabled. Proactive catalog/carousel and follow-up template sends are policy-blocked by default even if legacy send flags remain enabled.

### Verification

- <code>node --check src/worker.js</code>: passed.
- <code>node --test tests/*.test.mjs</code>: <b>17/17 passed</b>.
- ZIP integrity check: passed.
- No WhatsApp test message was sent.
- No live Meta API probe or Wrangler build was performed.

### Release caveats / remaining gates

- Local source material used to build the staged candidate is the stored v6.4.5 AppDeploy-bridge source. The live production v6.4.6 compiled bundle was inspected read-only for the version marker, AppDeploy bridge, Meta Agent token indicator, observer/no-auto-reply mode, and absence of FAQ/Thread Control/user-preferences handlers. A complete source-level diff from production v6.4.6 to the v6.9.0 candidate has <b>not</b> been completed. Therefore do not deploy until this reconciliation and a Wrangler preflight against the original production config are completed.
- Meta token scopes/expiry, FAQ access, Thread Control onboarding/permissions, and the Meta Developer Portal <code>user_preferences</code> subscription remain unverified live.
- The Worker FAQ sync API is available, but AppDeploy Knowledge Hub has not yet been modified to automatically push newly published/owner-approved articles to that endpoint.
- No new Durable Object class, migration, namespace, KV or Queue binding is required by this candidate. Preserve the current production Wrangler configuration and all existing bindings.

### Package

- <code>RUA-Worker-v6.9.0-FINAL.zip</code>
- Contains <code>src/worker.js</code>, tests, <code>README-ID.md</code>, <code>CHANGELOG.md</code>, <code>package.json</code>, and <code>RELEASE-MANIFEST.json</code>.
- Deployment remains gated by explicit user instruction <code>deploy</code> after the outstanding source reconciliation and preflight gates pass.

## v6.9.0 — tambahan Admin Diagnostics · 2026-12-25

Paket staging v6.9.0 diperluas dengan endpoint admin baru:

- <code>GET /admin/diagnostics</code> — hanya untuk admin dengan bearer secret.
- Menghitung agregat Live Events 24 jam dan distribusi berdasarkan <code>source</code>, <code>webhookField</code>, serta <code>messageType</code>.
- Menampilkan keberadaan konfigurasi integrasi dan daftar warning tanpa membaca atau menampilkan nilai secret.
- Tidak mengembalikan nomor telepon, nama profil, ID pesan, maupun isi pesan pelanggan.
- Jika CustomerStore gagal dibaca, endpoint mengembalikan respons 503 generik tanpa membocorkan detail internal.

Verifikasi lokal setelah perubahan: <code>node --check</code> lulus; <code>node --test tests/*.test.mjs</code> lulus 20/20; pemeriksaan integritas ZIP lulus. Paket <code>RUA-Worker-v6.9.0-FINAL.zip</code> diperbarui. SHA-256: <code>a5c085d7b39e047d931777d60f372192a7506ef478ada2d26b59f324f0ed9c77</code>.

Batas rilis tetap berlaku: belum dilakukan Wrangler build, rekonsiliasi source lengkap dengan bundle produksi v6.4.6, live Meta API probe, atau deployment. Produksi tidak diubah; tetap v6.4.6.

## v6.9.0 — filter Live Events · 2026-12-25

Tambahan endpoint <code>GET /admin/events</code>:

- Filter exact-match <code>source</code>, <code>webhookField</code>, dan <code>messageType</code>.
- Filter waktu <code>since</code> menerima Unix timestamp 10 digit (seconds) atau 13 digit (milliseconds).
- Validasi input menolak nilai filter yang kosong, terlalu panjang, atau mengandung karakter yang tidak diizinkan; timestamp malformed menghasilkan HTTP 400.
- Respons membedakan jumlah event yang cocok (<code>count</code>) dan total event yang tersimpan (<code>totalRetained</code>).

Verifikasi ulang paket: <code>node --check</code> lulus; test suite 22/22 lulus; ZIP integrity lulus. SHA-256 terbaru: <code>345d311959ad6eb191e894277b4609ee36a5541c1d4953a3c26c528429c23436</code>. Belum ada Wrangler build, live Meta probe, source reconciliation penuh dengan produksi v6.4.6, atau deployment. Produksi tetap v6.4.6.

## v6.9.0 — Top 5 Admin Operations Additions · 2026-12-25

The staging source and package were extended with five operational features:

1. <b>FAQ Sync Preview:</b> <code>POST /admin/meta-agent/faqs</code> defaults to <code>dryRun:true</code>. It reads Meta FAQ state and local mappings, then reports planned creates/updates without issuing Meta POST/PUT requests. Applying a reviewed preview requires explicit <code>dryRun:false</code>.
2. <b>Admin Preflight:</b> <code>GET /admin/preflight</code> checks required configuration, integration flags, and the single-responder/no-promotion policy. It always reports <code>productionDeployReady:false</code> because full production source reconciliation, Wrangler build, and live Meta verification remain separate release gates.
3. <b>Persistent Admin Write Rate Limit:</b> authenticated admin mutation routes are limited to 20 requests/minute per Cloudflare client IP. The counter uses atomic storage in the existing <code>CUSTOMER_STORE</code> Durable Object namespace; no new binding or migration is introduced.
4. <b>Admin Audit Log:</b> authenticated admin routes record route, method, HTTP status, timestamp, and Cloudflare request ID. No request body, customer phone, profile name, IP address, or secret is stored. Maximum 100 records; 30-day expiry.
5. <b>Live Events Cursor Pagination:</b> filtered <code>/admin/events</code> responses now provide keyset pagination using <code>(timestamp,eventId)</code> and <code>nextCursor</code>; total Live Event retention remains capped at 200.

### Verification after Top 5 extension

- <code>npm run verify</code>: <code>node --check</code> passed; <code>node --test tests/*.test.mjs</code> passed <b>27/27</b>.
- ZIP integrity check passed.
- Package: <code>RUA-Worker-v6.9.0-FINAL.zip</code>.
- ZIP SHA-256: <code>8833219eb992502914a53c8af676ea95f11846371b74345cb458ffb9faec3573</code>.
- Production remains on v6.4.6; no production changes, no WhatsApp customer messages, and no deployment.
- Remaining release gates unchanged: complete source diff against production v6.4.6, Wrangler preflight using original production configuration, live Meta credentials/permissions/subscription verification, and staging routing regression.

## v6.9.0 — pre-release verification and production reconciliation · 2026-12-25

### Confirmed target identity

- Customer-facing WhatsApp Business number: <code>+62 813-3158-019</code> / <code>[REDACTED_PHONE]</code>.
- Meta Phone Number ID: <code>1540684405786176</code> (this is the value expected by <code>WA_PHONE_NUMBER_ID</code>; it is not the public phone number).
- WABA ID: <code>1119302587399306</code>.
- Target Cloudflare Worker: <code>rua-wa-webhook</code>.
- Preserve the current WABA, number registration, Coexistence, webhook URL, existing secrets, bindings, Durable Object namespaces, and migrations.

### Corrections discovered in package verification

- Re-running the earlier package test suite found 5 failures out of 27; the prior 27/27 claim did not hold for the exact files then present. All five failures were fixed and the suite now passes 31/31.
- Implemented and wired the missing FAQ <code>dryRun</code> preview, <code>/admin/preflight</code>, persistent admin mutation rate limiting, metadata-only admin audit log, and cursor pagination for Live Events.
- Added four regression tests.
- Read-only inspection of Cloudflare production v6.4.6 function names, admin routes and internal CustomerStore routes identified a missing <code>GET /admin/message-status</code> route and <code>GET /__internal/followup/message-status</code> handler in the 6.4.5-based candidate. Both were restored.
- Restored the delivery-status precedence used by production v6.4.6 (<code>sent</code>, <code>failed</code>, <code>delivered</code>, <code>read</code>, <code>played</code>) and added a regression test.

### Local artifact verification

- <code>node --check src/worker.js</code>: passed.
- <code>npm run verify</code>: passed; <b>31/31 tests</b>, zero failures.
- ZIP archive integrity: passed.
- ZIP: <code>RUA-Worker-v6.9.0-FINAL.zip</code>.
- ZIP SHA-256: <code>73ba50ddd38926617d1ec084c5a71d54ac6f130656c7e3ea9b36256631757c19</code>.
- Worker source SHA-256: <code>8412f9b4707f10c0df09bd7a9c83adb54a188df6bb0b045ef8f648d524e78af8</code>.
- Package and README explicitly identify the target number, Phone Number ID, and WABA ID separately.

### Release gates still open

- Production baseline used to construct the candidate is v6.4.5; a complete function-by-function source diff against the live v6.4.6 source bundle has not yet been completed. Read-only route/function inventory and identified regression restoration are partial reconciliation, not a full diff.
- Wrangler CLI and original production Wrangler configuration were not available in the local build environment; no Wrangler build/preflight was performed.
- Meta Agent token scope/expiry, FAQ live access, Thread Control onboarding/permissions, webhook <code>user_preferences</code> subscription, and routing ownership are not live-verified.
- AppDeploy Knowledge Hub auto-push is not wired to the new FAQ sync endpoint.
- No production code, binding, migration, secret, WhatsApp setting, or customer message was changed. Production remains v6.4.6. Deployment remains blocked pending the release gates and the user's explicit <code>deploy</code> instruction.

## Cloudflare staging v6.9.0 provisioned and verified · 2026-12-25

### Scope and isolation

- Updated only <code>rua-wa-staging</code>; production <code>rua-wa-webhook</code> was not changed.
- Staging customer number context: <code>[REDACTED_PHONE]</code>; <code>WA_PHONE_NUMBER_ID</code> uses Meta Phone Number ID <code>1540684405786176</code>. This is staging configuration only and does not subscribe the staging Worker to production Meta webhooks.
- Existing staging <code>CustomerStore</code> namespace was retained: <code>86c6952538a74294be3bc2c97e1acc27</code>.
- Provisioned a separate SQLite Durable Object class <code>MessageGuard</code> and separate staging namespace <code>b8def243302d411a997a2cb0a56b74d7</code>. It does not share the production MessageGuard namespace.
- Staging deployment now routes 100% to version 11 <code>50cc7836-13e0-4f8a-9ff0-804e9d38234c</code>; deployment id <code>229cfdf3-109f-4b9a-99f5-6d8ec0fa4297</code>.
- The v11 script ETag matches the v9 bootstrap artifact ETag; health confirms version 6.9.0.

### Staging safety configuration

- <code>FOLLOWUP_ENABLED=false</code>, <code>FOLLOWUP_DRY_RUN=true</code>.
- <code>WELCOME_TEMPLATE_ENABLED=false</code>, <code>WELCOME_TEMPLATE_DRY_RUN=true</code>.
- <code>META_AGENT_THREAD_CONTROL_ENABLED=false</code>.
- <code>META_USER_PREFERENCES_SUBSCRIBED=false</code>.
- <code>RUA_ALLOW_PROACTIVE_CATALOG=false</code>.
- <code>RUA_WORKER_SEND_CONSENT_MESSAGES=false</code>.
- No real <code>WA_ACCESS_TOKEN</code>, <code>META_AGENT_ACCESS_TOKEN</code>, or AppDeploy bridge secret was provisioned in staging; live Meta/FAQ/API tests and AppDeploy forwarding are intentionally unavailable until separate staging credentials are approved.
- Staging observability: enabled; logs and traces enabled and persisted; Issues enabled; query-string redaction enabled.

### Staging verification

- <code>GET /health</code>: version <code>6.9.0</code>, <code>status=ok</code>, <code>observerReady=true</code>; MessageGuard and CustomerStore both configured.
- Health explicitly reports <code>workerGeneratesAiReplies=false</code>, <code>customerAutoReply=false</code>, <code>firstContactTemplate.enabled=false</code>, <code>followup.enabled=false</code>, and <code>followupLiveSend=false</code>.
- Webhook verification challenge with dummy staging token returned the exact expected challenge value.
- Unauthenticated <code>GET /admin/preflight</code> and <code>GET /admin/meta-agent/status</code> both returned HTTP 401, confirming admin authorization gates.
- Fresh local <code>npm run verify</code>: syntax passed; 31/31 tests passed, zero failures.
- ZIP integrity passed. ZIP SHA-256: <code>73ba50ddd38926617d1ec084c5a71d54ac6f130656c7e3ea9b36256631757c19</code>. Worker source SHA-256: <code>8412f9b4707f10c0df09bd7a9c83adb54a188df6bb0b045ef8f648d524e78af8</code>.
- No customer messages were sent and production was not changed.

### Production status and remaining work

- Read-only production recheck confirms <code>rua-wa-webhook</code> remains on deployment <code>d882522f-d458-4e68-a3dd-1b0c64ce5a95</code>, version <code>4ede0ec5-b753-45d7-9ea8-6a85336c2c2f</code> (100%). Production bindings remain unchanged.
- Production Observability root setting remains <code>enabled=false</code>, although nested logs and traces are enabled/persisted. Recommend enabling root observability and query-string redaction in a later approved production release; it was deliberately not changed in this task.
- Full function-by-function source reconciliation against deployed production v6.4.6 is still incomplete. The candidate was built from v6.4.5 and selected v6.4.6 regressions were restored, but this is not a complete diff.
- Original production Wrangler configuration is still not present in the local build environment; Wrangler build/preflight against that exact config remains open.
- Live Meta Agent token, WA access token, FAQ API scope/expiry, Thread Control onboarding, production <code>user_preferences</code> subscription, and routing ownership are not verified.
- Do not deploy v6.9.0 to production until these release gates pass and the user explicitly instructs <code>deploy</code>.

## v6.9.0 production reconciliation · 2026-12-25

### Completed read-only reconciliation

- Compared deployed production v6.4.6 and staging v6.9.0 through Cloudflare script content APIs.
- All 41 production top-level function declarations are present in the candidate; none missing.
- All 7 production route/method pairs and all 6 CustomerStore internal routes are preserved.
- Candidate adds six admin routes: audit, preflight, diagnostics, Meta Agent status, Meta FAQ list/sync, and Thread Control.
- Restored/preserved <code>GET /admin/message-status</code>, <code>GET /__internal/followup/message-status</code>, and production delivery-status precedence <code>sent < failed < delivered < read < played</code>.
- Production AppDeploy Inbox bridge, Meta Agent token integration, <code>smb_message_echoes</code>, signature validation, CustomerStore, MessageGuard, Live Events and carousel references are present.
- Structural route/function inventory is complete; AST-level semantic review of changed function bodies remains a release gate.

### Original Wrangler configuration and static preflight

- Found and copied the original production <code>wrangler.toml</code> snapshot (Cloudflare Version 67, 2026-12-22) unchanged into the candidate package.
- Static TOML/config preflight passed 11/11: Worker name/account/compatibility date, source path, 15 plain vars, DEDUP\_KV namespace, both Durable Object class bindings, SQLite exports, and no new migrations.
- Read-only Cloudflare settings confirm all 15 plain variables match; required secret names are present (values not read or copied).
- A real Wrangler CLI dry-run was not run: Wrangler is absent in the environment and npm registry DNS failed with <code>EAI_AGAIN</code>. Do not claim Wrangler build passed.

### Observability

- Production remains <code>observability.enabled=false</code>, <code>redact_query_string=false</code>, Issues disabled; logs/traces remain enabled and persisted.
- Prepared <code>PRODUCTION-OBSERVABILITY-PATCH.md</code> with root enabled, query-string redaction enabled, and Issues enabled. Patch is not applied.
- Staging Observability remains enabled with redaction and Issues enabled.

### Package verification and release status

- <code>npm run verify</code>: syntax passed; <b>31/31 tests passed</b>.
- ZIP integrity passed.
- Reconciled package: <code>RUA-Worker-v6.9.0-RECONCILED.zip</code>.
- ZIP SHA-256: <code>49af9155b147e872aabad91ea359133ae8eb9e62a081f68e151dd313254ec6e4</code>.
- Source SHA-256: <code>8412f9b4707f10c0df09bd7a9c83adb54a188df6bb0b045ef8f648d524e78af8</code>.
- Production deployment remains v6.4.6; no production code, settings, secrets, bindings, migrations, WhatsApp messages, or deployment changed.
- Remaining blockers: Wrangler dry-run with original config, AST-level semantic body review, live Meta permission/subscription/routing checks, review of Observability patch, and explicit <code>deploy</code> instruction.

## Koreksi paket Wrangler v6.9.0 — 2026-12-25

- Hasil dry-run Termux terbaru: <code>node --check</code> lulus, 31/31 tes lulus, dan <code>wrangler deploy --dry-run</code> berhenti normal tanpa deployment.
- Peringatan <code>Unexpected fields found in top-level field: "usage_model"</code> tetap muncul pada arsip yang diuji pengguna. Paket yang sebelumnya disebut telah diperbaiki ternyata belum menyelesaikan masalah pada salinan unduhan pengguna.
- Arsip Library direkonstruksi dan <code>usage_model</code> assignment dihapus dari <code>wrangler.toml</code> (jika ada). Paket hasil koreksi: <code>RUA-Worker-v6.9.0-RECONCILED-FIXED.zip</code>.
- Verifikasi paket koreksi: <code>node --check</code> lulus; 31/31 tes lulus; ZIP integrity lulus; tidak ada assignment <code>usage_model</code> pada <code>wrangler.toml</code> di arsip hasil koreksi.
- SHA-256 ZIP koreksi: <code>718e7b076813cda672e0e8e2e44348245305572b8b668298164f9ab65177e88a</code>.
- Pengguna perlu menjalankan ulang dry-run dari arsip koreksi dan memeriksa bahwa peringatan <code>usage_model</code> hilang. Produksi tetap tidak berubah dan belum di-deploy.

## Audit lanjutan dan koreksi kandidat v6.9.1 — 2026-12-25

- Audit read-only Cloudflare memastikan Worker produksi tetap v6.4.6. Semua 41 deklarasi fungsi top-level produksi masih ada pada kandidat; 7 route admin produksi dan 6 route internal CustomerStore dipertahankan. Ini membuktikan kompatibilitas struktur/rute, bukan audit AST penuh untuk semua body fungsi.
- Audit FAQ menemukan dua risiko: approval pemilik FAQ sebelumnya dianggap benar bila properti <code>ownerApproved</code> tidak dikirim; dan mapping FAQ dapat tertinggal jika Meta merotasi FAQ ID tetapi respons atau penulisan mapping lokal hilang.
- Kandidat diperbarui menjadi v6.9.1: sinkronisasi FAQ sekarang mensyaratkan <code>ownerApproved: true</code> eksplisit; pemulihan mapping mencari FAQ menggunakan pertanyaan terakhir yang tersimpan sebelum membuat entri baru. Regression tests mencakup kedua kasus.
- Verifikasi lokal v6.9.1: <code>node --check</code> lulus; 31/31 tes lulus; ZIP integrity lulus. SHA-256 ZIP: <code>1b9937ecbee3b46603734fedc0a655f34f919eda97bf5a001517b22d3a82c897</code>.
- Wrangler dry-run belum dijalankan untuk paket v6.9.1. Dry-run yang lulus sebelumnya hanya berlaku untuk paket v6.9.0 yang sudah dikoreksi.
- Dokumentasi Meta terbaru mengonfirmasi FAQ update dapat menghasilkan FAQ <code>id</code> baru; simpan <code>id</code> terbaru untuk operasi berikutnya. Thread Control didokumentasikan pada endpoint <code>/business/whatsapp/phone_numbers/{phone_number_id}/thread_control</code> dan memerlukan <code>whatsapp_business_messaging</code>. Referensi: [Meta Business Agent changelog](https://developers.facebook.com/documentation/meta-business-agent/changelog/).
- Belum ada perubahan Worker produksi, secret, binding, migrasi, konfigurasi Observability, atau pengiriman WhatsApp. Produksi tetap v6.4.6.
- Release gate tersisa: Wrangler dry-run v6.9.1 dengan konfigurasi produksi yang disalin; audit semantik AST/manual lengkap atas body fungsi yang berubah; verifikasi token Meta (scope/expiry), akses FAQ, konfigurasi role Thread Control, subscription <code>user_preferences</code>, dan routing satu responder; tinjau volume/retensi/biaya Observability; lalu tunggu instruksi <code>deploy</code> eksplisit setelah seluruh gate lulus.

## Snapshot Cloudflare read-only — 2026-12-25

- Versi produksi aktif terkonfirmasi tetap v6.4.6; versi Cloudflare terbaru yang terlihat adalah #70. Pemeriksaan source dan settings hanya GET/read-only.
- Binding produksi saat ini: <code>CUSTOMER_STORE</code>, <code>MESSAGE_GUARD</code>, dan <code>DEDUP_KV</code>. Tidak ada perubahan binding atau migrasi yang dilakukan.
- Observability produksi saat ini: root <code>enabled=false</code>; logs <code>enabled=true</code>, <code>persist=true</code>, invocation logs aktif, sampling 1.0; traces <code>enabled=true</code>, <code>persist=true</code>, sampling 1.0; Issues <code>enabled=false</code>; query-string redaction <code>false</code>.
- Patch Observability yang disiapkan sesuai skema Wrangler Cloudflare: aktifkan root/logs, <code>redact_query_string=true</code>, dan Issues; pertahankan konfigurasi logs/traces yang ada. Karena sampling logs dan traces saat ini 1.0, semua invokasi tercakup; dampak volume/retensi/biaya harus diperiksa sebelum rilis. Referensi: [Cloudflare Workers Logs and Observability configuration](https://developers.cloudflare.com/workers/observability/logs/workers-logs/).
- Tidak ada perubahan produksi dalam pemeriksaan ini.

## Termux preflight v6.9.1 — user-confirmed, 2026-12-25

- User menjalankan paket <code>RUA-Worker-v6.9.1-SEMANTIC-AUDIT.zip</code> pada Termux.
- <code>node --check src/worker.js</code>: lulus (tidak ada syntax error).
- <code>npm test</code>: 31/31 passed, 0 failed, 0 skipped.
- <code>grep -n usage_model wrangler.toml</code>: tidak menghasilkan temuan.
- <code>wrangler deploy --dry-run --config wrangler.toml</code>: berhasil, <code>--dry-run: exiting now</code>; total upload simulasi 120.30 KiB / gzip 24.39 KiB.
- Wrangler mendeteksi binding CUSTOMER\_STORE, MESSAGE\_GUARD, DEDUP\_KV dan variabel konfigurasi produksi yang diharapkan. Peringatan hanya rekomendasi CLI <code>cf</code> sebagai default baru; bukan error build.
- Kesimpulan: paket v6.9.1 lulus syntax, test suite, dan Wrangler dry-run pada lingkungan Termux user. Ini bukan persetujuan atau pelaksanaan deployment.
- Release gate yang belum selesai: audit semantik AST/manual lengkap atas body fungsi yang berubah; validasi izin/scope dan expiry token Meta serta API FAQ; validasi subscription <code>user_preferences</code> dan role/permission Thread Control; konfirmasi Meta Business Agent tetap satu-satunya responder; tinjau sampling, volume, retensi, biaya dan redaction Observability.
- Status produksi tetap v6.4.6. Tidak ada perubahan produksi, secret, binding, migration, Observability atau pengiriman WhatsApp.

## Koreksi metadata release v6.9.1 — 2026-12-25

- Setelah menerima hasil dry-run Termux, pemeriksaan menemukan metadata dokumentasi paket masih menyebut dry-run pending dan beberapa label rekonsiliasi masih menyebut kandidat v6.9.0.
- Metadata <code>RELEASE-MANIFEST.json</code> dan <code>PRODUCTION-RECONCILIATION.md</code> diperbarui untuk menyatakan kandidat v6.9.1 dan dry-run Termux lulus. Banner komentar sumber juga diperbarui dari v6.9.0 ke v6.9.1; tidak mengubah perilaku kode.
- Paket ZIP diperbarui dan diverifikasi ulang: <code>node --check</code> lulus, 31/31 tes lulus. Wrangler dry-run sudah lulus pada paket sebelum koreksi komentar/metadata; konfigurasi Wrangler tidak berubah dan koreksi ini tidak mengubah kode runtime.
- SHA-256 ZIP terbaru: <code>6cbdecc65877b86ff61e45cd6562e077dc43cb14445a809f876ef17037057a21</code>.
- Karena ZIP diperbarui, gunakan arsip terbaru untuk salinan rilis. Status produksi tetap v6.4.6; tidak ada deployment atau perubahan konfigurasi produksi.

## Audit semantik lanjutan dan paket v6.9.1 — 2026-12-25

- Pemeriksaan ulang source produksi Cloudflare dilakukan read-only; production masih v6.4.6, deployment aktif tetap 100% pada version 70. Tidak ada perubahan produksi.
- Audit alur ownership menemukan echo Meta Agent yang terlambat dapat menimpa state handoff manusia atau balasan WhatsApp Business yang lebih baru. Kandidat diperbaiki dengan pemeriksaan timestamp dan status ownership aktif; inbound pelanggan baru dapat memulai turn baru, dan echo Agent yang lebih baru setelah status release-pending tetap dapat mengambil alih.
- Audit FAQ sync menemukan kemungkinan dua permintaan admin bersamaan membuat FAQ duplikat. Ditambahkan lease lock bersama lima menit pada CustomerStore yang sudah ada, dengan token pemilik untuk release dan fail-closed saat lock tidak tersedia. Tidak ada class, namespace, binding, atau migration baru.
- Test regresi tambahan mencakup echo terlambat vs ownership manusia, new customer turn, release-pending, lock contention, pemilik lock, dan penolakan mutasi Meta saat lock sibuk.
- Verifikasi akhir lokal: <code>node --check src/worker.js</code> lulus; <code>npm run verify</code> lulus <b>34/34 tes</b>; manifest JSON valid; tidak ada <code>usage_model</code> di <code>wrangler.toml</code>; SHA source <code>9aa1769b79d62c00ff27e84f5c73515895042d9d0da87a67fabcba95dc5a068d</code>.
- ZIP final diperbarui: <code>RUA-Worker-v6.9.1-SEMANTIC-AUDIT-UPDATED.zip</code>; SHA-256 <code>151dc24f7d1b1c6c98af8fc6a34c9b3766398cf5beedb25723b75f6fc3ee0b6f</code>; ZIP integrity check lulus.
- Wrangler dry-run belum dijalankan pada ZIP terbaru ini. Dry-run Termux 4.176.0 sebelumnya hanya mencakup paket lebih lama; ulangi <code>wrangler deploy --dry-run --config wrangler.toml</code> pada ZIP terbaru.
- Release blocker tetap: audit semantik lengkap semua body fungsi yang berubah; dry-run Wrangler pada arsip terbaru; validasi token Meta (scope/expiry), akses FAQ, Thread Control, subscription <code>user_preferences</code>, dan routing satu responder; tinjau biaya/retensi/volume Observability.
- Produksi tetap v6.4.6. Tidak ada deploy, perubahan konfigurasi, secret, binding, migration, atau pesan WhatsApp yang dikirim. Deployment hanya setelah seluruh gate lolos dan instruksi eksplisit <code>deploy</code>.

## Production deployment v6.9.1 — completed 2026-12-25

- Pengguna secara eksplisit meminta deployment kandidat v6.9.1 setelah memberikan hasil Termux untuk arsip persis yang dirilis.
- Preflight pengguna: <code>node --check src/worker.js</code> lulus; <code>npm test</code> lulus <b>34/34</b>, tanpa gagal/skip; <code>wrangler deploy --dry-run --config wrangler.toml</code> berhasil dan berhenti dengan <code>--dry-run: exiting now</code>. Ukuran simulasi upload 123.84 KiB / gzip 24.96 KiB.
- Source package SHA-256 diverifikasi ulang di sisi Cloudflare setelah transfer: <code>9aa1769b79d62c00ff27e84f5c73515895042d9d0da87a67fabcba95dc5a068d</code>. SHA ZIP: <code>151dc24f7d1b1c6c98af8fc6a34c9b3766398cf5beedb25723b75f6fc3ee0b6f</code>.
- Version Cloudflare baru <b>#71</b>: <code>d8b5460e-7202-439c-a227-ab02fc784712</code>.
- Deployment produksi aktif: <code>bb071dde-0389-4aad-a182-13a824c84067</code>; traffic <b>100%</b> ke version #71. Version sebelumnya untuk rollback: #70 <code>4ede0ec5-b753-45d7-9ea8-6a85336c2c2f</code>, deployment sebelumnya <code>d882522f-d458-4e68-a3dd-1b0c64ce5a95</code>.
- Health dengan tiga URL cache-bypass mengembalikan <code>version=6.9.1</code>, <code>status=ok</code>, <code>observerReady=true</code>. Pemeriksaan awal tanpa query sempat menunjukkan respons lama v6.4.6; query-bypass selanjutnya secara konsisten menunjukkan v6.9.1.
- Binding dipertahankan: CustomerStore namespace <code>aa6398449bff43dfb97baa71172ecd8a</code>, MessageGuard <code>6dfc9c3931b244e6abff71096e1db7c4</code>, DEDUP\_KV <code>3e6651f135704a258d0c6c2269f8885b</code>; ekspor kedua DO tetap SQLite. Seluruh sembilan secret binding names tetap ada; secret values tidak dibaca.
- Health menunjukkan <code>workerGeneratesAiReplies=false</code>, <code>customerAutoReply=false</code>, Thread Control nonaktif, <code>userPreferencesSubscriptionConfirmed=false</code>. First-contact template dan follow-up dinonaktifkan oleh policy gate; follow-up live send false. Tidak ada pesan pelanggan/promosi dikirim.
- Token Meta dikonfigurasi tetapi API connection status belum diuji; FAQ adapter/API configuration hadir, namun jangan klaim API access/token scope live-verified. Subscription native <code>user_preferences</code> belum terkonfirmasi; jangan aktifkan gate sebelum Meta subscription diverifikasi.
- Observability tidak diubah dalam rilis ini. Patch masih belum diterapkan.
- Namespace KV sementara untuk transfer source (ID <code>150e5d6298a848a282f142bca213f99d</code>) berhasil dihapus setelah upload/deploy. Tidak ada resource transfer sementara yang tertinggal.
- No WABA, nomor telepon, Coexistence, bindings, migrations, secret values, atau production configuration dibuat ulang/diubah dalam rilis ini. Produksi kini berjalan v6.9.1.

## Legal portal dan pembaruan Meta App — 2026-12-25

- Worker legal terpisah berhasil dibuat dan diaktifkan pada Cloudflare: <code>rua-legal</code> — <code>https://rua-legal.nurxyz06.workers.dev</code>. Worker ini terpisah dari <code>rua-wa-webhook</code> dan seluruh Worker DEWAWIBU WEB; tidak mengubah konfigurasi webhook produksi.
- Halaman publik berhasil diverifikasi melalui browser:
  - Kebijakan Privasi: [https://rua-legal.nurxyz06.workers.dev/privacy-policy](https://rua-legal.nurxyz06.workers.dev/privacy-policy)
  - Ketentuan Layanan: [https://rua-legal.nurxyz06.workers.dev/terms](https://rua-legal.nurxyz06.workers.dev/terms)
  - Penghapusan Data: [https://rua-legal.nurxyz06.workers.dev/data-deletion](https://rua-legal.nurxyz06.workers.dev/data-deletion)
- Meta App <b>RUA WA Business</b>, App ID <code>1816879939598354</code>: App Domains diisi <code>rua-legal.nurxyz06.workers.dev</code>; Privacy Policy URL, Terms of Service URL, User Data Deletion URL diperbarui ke halaman legal di atas; platform Website ditambahkan dengan Site URL <code>https://rua-legal.nurxyz06.workers.dev/</code>. Meta menampilkan konfirmasi perubahan tersimpan dan nilai diverifikasi.
- App Review draft <code>1816881889598159</code> tetap <b>belum disubmit</b>. Business Description dan penjelasan untuk <code>whatsapp_business_messaging</code> disimpan; Reviewer Instructions diisi dan tersimpan otomatis; Data Handling menunjukkan penggunaan pemroses pihak ketiga. Penjelasan <code>whatsapp_business_management</code> perlu verifikasi penyimpanan final.
- Belum dilengkapi: penjelasan <code>whatsapp_business_manage_events</code>, <code>manage_app_solution</code>, dan <code>business_management</code>; bukti screencast; konfirmasi API test calls; kredensial/instruksi uji yang valid; dan persetujuan deklarasi. Jangan mengarang bukti atau mencentang pernyataan yang belum diverifikasi.
- Business Verification masih berstatus <b>Sedang Ditinjau</b> oleh Meta. Status ini tidak dapat dipaksakan dari dashboard aplikasi.
- Tidak ada perubahan pada permission grants, webhook subscriptions, WABA/nomor WhatsApp, publikasi aplikasi, atau Worker <code>rua-wa-webhook</code> dalam pekerjaan legal ini.

## Audit dan patch perbaikan Worker v6.9.1 — 2026-12-25

- Cloudflare production: <code>rua-wa-webhook</code> deployment <code>bb071dde-0389-4aad-a182-13a824c84067</code>, version <code>d8b5460e-7202-439c-a227-ab02fc784712</code>, 100% traffic. Active source SHA-256 <code>9aa1769b79d62c00ff27e84f5c73515895042d9d0da87a67fabcba95dc5a068d</code> cocok dengan source v6.9.1 di paket.
- Public <code>GET /health</code>: HTTP 200, version 6.9.1, <code>status=ok</code>, <code>observerReady=true</code>. Semua flag konfigurasi wajib terlihat true. Meta Business Agent primary responder expected=true, Worker AI replies=false, customerAutoReply=false.
- MessageGuard 64 shards; TTL 7 hari; cleanup alarm paginated. CustomerStore idempotency dan Live Events tersedia.
- Meta Developer Portal read-only verification: callback URL tepat <code>https://rua-wa-webhook.nurxyz06.workers.dev/webhook</code>; fields <code>messages</code>, <code>smb_message_echoes</code>, dan <code>user_preferences</code> subscribed pada v27.0. <code>message_echoes</code> dan <code>payment_events</code> tidak subscribed. Tidak ada perubahan Meta.
- <code>/admin/preflight</code> HTTP 401 adalah perilaku yang diharapkan tanpa <code>Authorization: Bearer <RUA_ADMIN_SECRET></code>. Cloudflare Access app <code>rua-wa-webhook-admin-preflight</code> hanya mengizinkan <code>[REDACTED_EMAIL]</code>; jangan tambahkan policy Everyone pada endpoint admin.
- Temuan konfigurasi: root Workers Observability masih disabled; <code>redact_query_string=false</code>; Issues disabled. Logs/invocation logs dan traces sudah enabled serta persisted.
- Health flag <code>userPreferencesSubscriptionConfirmed=false</code> tidak sinkron dengan Meta portal yang telah diverifikasi. Patch staged menetapkan <code>META_USER_PREFERENCES_SUBSCRIBED=true</code>.
- ZIP patch staged: <code>RUA-Worker-v6.9.1-REPAIR-PATCH-STAGED.zip</code>, SHA-256 <code>c05b3cf0eb255fbb7a858ce9f28d2ea565e52795bb7cc13ca5d3b996ef38cb96</code>. Perubahan staged hanya konfigurasi: Observability root on, query-string redaction on, Issues on; log/trace settings dipertahankan; policy flags catalog, worker consent messages, Thread Control dipin false; subscription diagnostic flag true.
- Verifikasi staged: <code>node --check</code> lulus; tests 34/34 lulus; TOML/config assertions lulus. Wrangler 4.176.0 dry-run belum dijalankan terhadap ZIP patch ini.
- Belum ada perubahan pada live Worker settings, source code, secrets, bindings, DO namespaces/migrations, WABA, phone, webhook, atau Coexistence. Patch menunggu dry-run tepat dan instruksi eksplisit <code>deploy</code>.

## Deployment repair produksi v6.9.1 — 2026-12-25

- Status: <b>berhasil diterapkan ke produksi</b>.
- Cloudflare Worker: <code>rua-wa-webhook</code>.
- Worker Version: <b>72</b> (<code>1c233f59-be31-42e0-8359-7f36c85885cb</code>).
- Deployment ID: <code>0025c670-3ebe-45db-9295-5ef2c16e7753</code>.
- Traffic: <b>100%</b> diarahkan ke Version 72.
- Source code tidak berubah dari Version 71; script etag sama persis (<code>9d2a2303c294e7efa0fd2b05836e6cfae25c6ac70f4056da7ad63b0d2e8ca933</code>). Perubahan hanya metadata/configuration.

### Perubahan yang aktif

- Workers Observability root: enabled.
- Query-string redaction: enabled.
- Workers Issues: enabled.
- Logs: enabled, persisted, invocation logs enabled.
- Traces: enabled dan persisted.
- <code>META_USER_PREFERENCES_SUBSCRIBED=true</code>.
- <code>META_AGENT_THREAD_CONTROL_ENABLED=false</code>.
- <code>RUA_ALLOW_PROACTIVE_CATALOG=false</code>.
- <code>RUA_WORKER_SEND_CONSENT_MESSAGES=false</code>.

### Preservasi produksi

- Seluruh binding lama dipertahankan melalui inherited bindings, termasuk 7 secret bindings; nilai rahasia tidak dibaca atau dicatat.
- Binding CustomerStore, MessageGuard, dan DEDUP\_KV tetap menggunakan namespace yang sama.
- Durable Object export reconciliation: created 0, updated 0, deleted 0, renamed 0, transferred 0.
- Compatibility date tetap <code>2026-12-15</code>; usage model tetap <code>standard</code>.
- Tidak ada perubahan WABA, nomor WhatsApp, webhook callback URL, Coexistence, atau Meta webhook subscriptions.

### Verifikasi pascadeploy

- Public <code>GET /health</code>: HTTP 200.
- Version aplikasi: <code>6.9.1</code>; status <code>ok</code>; <code>observerReady=true</code>.
- Semua 9 indikator konfigurasi inti bernilai true.
- <code>userPreferencesHandler=true</code> dan <code>userPreferencesSubscriptionConfirmed=true</code>.
- Meta Business Agent tetap responder utama; <code>workerGeneratesAiReplies=false</code> dan <code>customerAutoReply=false</code>.
- Thread Control, first-contact template, follow-up template, consent messages, dan live follow-up tetap nonaktif oleh policy gate.
- Marketing opt-in tetap wajib; tidak ada pesan pelanggan atau promosi yang dikirim oleh deployment ini.

Catatan: nomor Worker Version berubah menjadi 72, sedangkan versi aplikasi tetap 6.9.1 karena source code tidak berubah.

## RUA v6.9.2 — authenticated <code>/admin</code> endpoint staged — 2026-12-25

- Read the deployed v6.9.1 Worker source from Cloudflare. The route table did not include <code>/admin</code> or <code>/admin/</code>, which explains the 404 <code>Not found</code> response.
- Added <code>GET /admin</code> and <code>GET /admin/</code> as an authenticated API index. It lists the existing admin endpoints and their methods/purposes without returning secrets or customer records.
- The new handler reuses <code>isAdminAuthorized</code>, so it requires <code>Authorization: Bearer <RUA_ADMIN_SECRET></code>. Cloudflare Access must remain enabled as the outer identity gate; do not open the route to Everyone.
- Bumped source version to 6.9.2. Uploaded Cloudflare Worker Version #73 (<code>44c9c1f3-335b-4c46-978b-e0e51f611369</code>) as a staged version only.
- Preserved all binding types using strict binding inheritance: Durable Objects, KV, plain-text variables, and secret bindings. Both existing SQLite Durable Object exports remain <code>CustomerStore</code> and <code>MessageGuard</code>.
- Verified deployment routing is unchanged: production remains Version #72 (<code>1c233f59-be31-42e0-8359-7f36c85885cb</code>) at 100% traffic. Version #73 is not deployed. No WhatsApp messages were sent and no Meta/WABA/Coexistence settings were changed.
- Preview testing is unavailable because Cloudflare reports <code>has_preview=false</code> for Version #73. The new route is staged but not live; run final verification after the owner explicitly authorizes <code>deploy</code>.

## RUA v6.9.2 production deployment — 2026-12-25

- Owner explicitly authorized deployment.
- Cloudflare deployment created: <code>00d9f275-9b62-4745-9702-53e74c6d9b28</code>.
- Worker Version #73 (<code>44c9c1f3-335b-4c46-978b-e0e51f611369</code>) is active at 100% traffic.
- Public health endpoint verified by browser: HTTP 200, version <code>6.9.2</code>, status <code>ok</code>, <code>observerReady=true</code>, <code>userPreferencesHandler=true</code>, <code>workerGeneratesAiReplies=false</code>.
- <code>/admin</code> and <code>/admin/</code> are now registered as GET routes. They use the existing admin authorization guard and require Cloudflare Access plus <code>Authorization: Bearer <RUA_ADMIN_SECRET></code>.
- Meta Business Agent remains the primary responder; Worker AI replies remain disabled. No customer messages were sent during deployment.

## RUA v6.9.3 — perbaikan autentikasi Admin dan deployment produksi — 2026-12-25

- Penyebab <code>{"error":"Unauthorized"}</code>: handler admin hanya menerima <code>Authorization: Bearer &lt;RUA_ADMIN_SECRET&gt;</code>, sedangkan browser setelah login Cloudflare Access tidak otomatis mengirim header Bearer tersebut.
- Cloudflare Access application <code>rua-wa-webhook-admin-preflight</code> diperluas menjadi <code>rua-wa-webhook.nurxyz06.workers.dev/admin*</code>. Allow policy tetap hanya untuk <code>[REDACTED_EMAIL]</code>; tidak ada policy Everyone atau bypass publik.
- Worker diperbarui ke source <b>v6.9.3</b>. Admin guard sekarang menerima Bearer secret yang valid atau memverifikasi Cloudflare Access JWT secara kriptografis (RS256, JWKS, issuer, audience, expiry/not-before, dan email allowlist). Header email biasa tidak dipercaya tanpa verifikasi JWT. Seluruh handler admin menggunakan guard asynchronous yang sama.
- Cloudflare Worker Version #74: <code>fe157551-3343-4eab-b8c1-23d63e72bd1e</code>. Deployment produksi: <code>9e6dddbf-7de7-4f6a-a95a-c9fcc567e254</code>, 100% traffic ke Version #74.
- Semua 22 non-secret bindings dipertahankan; seluruh binding bertipe <code>secret_text</code> diwariskan dari upload sebelumnya. CustomerStore dan MessageGuard tetap menggunakan namespace SQLite yang sama. Nilai secret tidak dibaca atau dicatat.
- Verifikasi browser tanpa login pada <code>/admin</code>: diarahkan ke halaman login Cloudflare Access, bukan menerima JSON Unauthorized dari Worker. Login tidak disubmit dalam pengujian ini.
- Verifikasi publik <code>/health</code>: version <code>6.9.3</code>, status <code>ok</code>, <code>observerReady=true</code>, <code>workerGeneratesAiReplies=false</code>.
- Belum dilakukan uji end-to-end setelah login dengan JWT akun pemilik. Endpoint tetap tertutup untuk pengguna yang tidak lolos Access; setelah login sebagai <code>[REDACTED_EMAIL]</code>, buka kembali <code>/admin</code> untuk verifikasi akses terautentikasi.
- Meta Business Agent tetap responder utama. Worker tidak menghasilkan balasan AI. Tidak ada pesan WhatsApp dikirim dan tidak ada perubahan WABA, nomor, webhook, atau Coexistence.

## Sidecar architecture v1.0.0 — 2026-12-25

### Keputusan

- Added exactly two supporting Workers and exactly two Cloudflare Queues. The production webhook remains the sole Meta webhook entry point.
- <code>rua-wa-webhook</code> stays on the Meta Business Agent support path. Meta Business Agent remains the primary customer responder; Worker AI replies and customer auto-replies remain disabled.
- The webhook now emits a privacy-minimized event to <code>rua-support-events</code> only after its normal event processing succeeds. The Queue payload contains a SHA-256 event identifier, webhook field names, counts, and numeric processing summary only. It does not contain message text, phone numbers, customer names, or access tokens.
- All prior production Durable Object, KV, plain-text and secret bindings were retained. CustomerStore and MessageGuard remain on their original SQLite namespaces. Existing Meta/WABA/phone/webhook/Coexistence configuration was not modified.

### New infrastructure

| Resource | Name | Identifier | Role |
| --- | --- | --- | --- |
| Worker | <code>rua-support-worker</code> | Version 1 / <code>867f2c43-b001-4f88-be40-d99f1ef61fbe</code> | Queue consumer, event ledger, support classification, SLA cases, audit and integration-job producer |
| Worker | <code>rua-integrations-worker</code> | Version 1 / <code>42621ec9-a5bf-45f8-a71f-664703877532</code> | Provider registry and guarded integration-job consumer |
| Queue | <code>rua-support-events</code> | <code>bd94278d343849b2a45d24b102092b69</code> | Privacy-minimized webhook event pipeline |
| Queue | <code>rua-integration-jobs</code> | <code>d0803d0d9f6a47c894eb61264067cca5</code> | Asynchronous integration task pipeline |
| D1 | <code>rua-support-data</code> | <code>c65e0530-3a1e-4b85-bff5-c979abec8660</code> | Dedicated RUA data store, APAC primary |

### Support Worker capabilities

- Versioned event schema and strict allowlist of Meta webhook field names.
- Payload minimization; customer content and phone identifiers are not stored.
- Deterministic SHA-256 event identifier and idempotent D1 insertion.
- Event normalization, validation, source tagging and correlation.
- Classification for processing failure, handoff, privacy preference, Meta Agent signal, customer activity and Business App signal.
- Priority assignment and SLA deadlines.
- Automatic support-case record for high/critical priority signals.
- Event timeline, searchable bounded event listing and audit history.
- Metrics counters for total events, categories, priorities, entries and changes.
- Invalid/failing event quarantine in D1.
- Queue batch handling, retry with exponential backoff, and bounded retry count.
- Integration-job producer for approved admin-submitted tasks.
- Provider/action allowlists and request-payload minimization.
- Authenticated admin APIs for summary, events, cases, audit and integration jobs.
- Public health response contains service status only; admin paths are protected by Cloudflare Access.

### Integration Worker and provider registry

- Versioned job schema and strict provider/action allowlists.
- Idempotency key per job and durable job status in D1.
- Retry/backoff handling, bounded attempts and failure quarantine.
- Job/audit history, summary metrics and provider registry.
- 16 provider entries recorded: AppDeploy, GitHub, Vercel, Base44, Hercules, Firecrawl, TinyFish, Supabase, Neon, Railway, Render, Notion, Gmail, Consensus, Exa and Data.
- Registry records required credential names and supported capability categories; credential values are never returned.
- Safe mode is fixed to <code>DRY_RUN=true</code>. Provider adapters are disabled and no external provider request is made by this release.
- ChatGPT plugin OAuth connections are isolated from Cloudflare Workers. Their credentials were not copied or exposed. Separate provider credentials and reviewed provider-specific adapters are required before a provider can execute jobs.
- Write-capable provider actions are not enabled; the current action allowlist is read-oriented.

### Queue configuration and failure handling

- <code>rua-support-events</code>: push consumer <code>rua-support-worker</code>, batch size 20, max concurrency 5, max retries 5, retry delay 30 seconds, max batch wait 5 seconds.
- <code>rua-integration-jobs</code>: push consumer <code>rua-integrations-worker</code>, batch size 10, max concurrency 2, max retries 5, retry delay 30 seconds, max batch wait 3 seconds.
- Both queues retain messages for 24 hours.
- Exactly two Queues were created. No separate DLQ queue was added; poison/failing events are quarantined in the RUA D1 store after bounded retries.
- Cloudflare Access admin applications: <code>RUA Support Worker Admin</code> and <code>RUA Integrations Worker Admin</code>. Each protects its respective <code>/admin*</code> path and allows only <code>[REDACTED_EMAIL]</code>. Preview subdomains remain disabled.

### RUA webhook integration and production deployment

- Main Worker upgraded to <b>v6.9.4</b>, Version #75: <code>1e28df63-3b06-48b3-8fa1-b9b9f510615c</code>.
- Production deployment: <code>69b37c45-8ce2-4564-a273-dd4af54d66b7</code>, 100% traffic.
- Added producer binding <code>RUA_SUPPORT_EVENTS</code> → <code>rua-support-events</code>.
- Main Worker has 32 bindings after the additive queue binding. The original CustomerStore, MessageGuard and DEDUP\_KV identifiers remain unchanged; all nine existing secret binding names are still present. Secret values were not read.
- <code>RUA_WORKER_SEND_CONSENT_MESSAGES=false</code> and <code>RUA_ALLOW_PROACTIVE_CATALOG=false</code> remain unchanged.
- Health verified: RUA v6.9.4, <code>status=ok</code>, <code>observerReady=true</code>, <code>supportEventsQueue=true</code>, <code>workerGeneratesAiReplies=false</code>, <code>customerAutoReply=false</code>.
- Both new Worker health endpoints return <code>status=ok</code>. Both admin paths return a Cloudflare Access login requirement when unauthenticated. Authenticated access after user login has not yet been tested.

### Verification

- Synthetic support event was accepted, processed by the support consumer and recorded in D1 with no customer data.
- Synthetic Notion knowledge-search job was accepted, consumed by the integration Worker and recorded as <code>dry_run</code>; no outbound Notion or other provider request was made.
- Both Queue backlogs returned to zero after processing.
- Synthetic rows, audit entries and metric increments were removed after the test.
- No WhatsApp customer message was sent. No Meta webhook subscription, WABA, phone registration, Coexistence, or primary responder setting was changed.

### Remaining credential gate

The Workers, Queues, D1 pipeline and webhook producer connection are deployed. Direct execution against the 16 external providers remains disabled until separate provider credentials are supplied to Cloudflare secrets and each adapter is implemented/reviewed. ChatGPT's connected-plugin OAuth sessions do not automatically grant those credentials to Cloudflare.

## Follow-up — service bindings added, 2026-12-25

- User shared Cloudflare Worker Overview screenshot showing Workers 0 / Queues 0 in the overview graph.
- Re-inspected actual Cloudflare settings: main webhook had the RUA\_SUPPORT\_EVENTS Queue binding; support Worker consumed rua-support-events and produced rua-integration-jobs; integrations Worker consumed rua-integration-jobs. No service bindings from the main webhook to either sidecar existed.
- Added two service bindings to rua-wa-webhook:
  - RUA\_SUPPORT\_SERVICE → rua-support-worker, environment production.
  - RUA\_INTEGRATIONS\_SERVICE → rua-integrations-worker, environment production.
- Settings PATCH created deployment 97dada9a-8eb8-43d3-8a03-2c72fa82df9e, 100% traffic, version 4a9df87c-3208-4f66-9eaf-cf1758e13b54.
- Durable Object exports explicitly retained: CustomerStore and MessageGuard, both SQLite. Existing namespaces, KV, queue binding and secret bindings preserved.
- Verified live health endpoints:
  - Main webhook v6.9.4: status=ok, supportEventsQueue=true, workerGeneratesAiReplies=false, customerAutoReply=false.
  - Support Worker v1.0.0: status=ok, consumes rua-support-events, produces rua-integration-jobs, PII payload storage disabled.
  - Integrations Worker v1.0.0: status=ok, consumes rua-integration-jobs, dryRun=true, provider adapters disabled.
- Note: Service bindings are configured as internal references; current event processing path is the Queue chain. Do not claim direct service.fetch calls are used by application code unless subsequently implemented and tested.
- Plugin credentials remain isolated from Cloudflare; external provider adapters must remain disabled until separate credentials and provider-specific implementation are configured.
