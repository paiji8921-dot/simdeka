# SIMDEKA di GitHub + Cloudflare Worker + D1 (gratis, tanpa CLI)

Semua langkah lewat browser (dashboard GitHub dan Cloudflare).

## Isi folder

```
public/            halaman statis
  login/           halaman masuk            → /login/
  admin/           aplikasi pengelola       → /admin/  (hanya bisa dibuka setelah login)
  f/  u/  r/  p/   halaman publik          → /f/<id> (form & absensi), /u/<kode> (update data), /r/<id> (laporan), /p/<kode> (presentasi)
  js/ css/ img/    skrip, gaya, logo
src/index.js       backend Worker (API, login, sinkron data)
schema.sql         tabel database D1
drop-schema.sql    hapus semua tabel (hanya jika ingin mengulang dari nol)
wrangler.toml      konfigurasi (isi database_id di sini)
package.json
```

## Langkah 1 — Unggah ke GitHub
1. Buat repositori baru di github.com (boleh Private).
2. Ekstrak zip ini di komputer. Di halaman repositori: **Add file → Upload files**, lalu seret **isi** folder (public, src, schema.sql, wrangler.toml, dst.) ke jendela unggah. Pastikan struktur folder tetap sama seperti di atas. **Commit changes**.

## Langkah 2 — Buat database D1
1. Dashboard Cloudflare → **Storage & Databases → D1 SQL Database → Create database**. Nama: `simdeka-db`.
2. Buka database itu, salin **Database ID** (tampil di halaman ringkasan).
3. Tab **Console**: tempel **seluruh isi `schema.sql`** → **Execute**. Harus muncul tabel: users, sessions, kv, forms, responses, update_links, settings, login_attempts.

## Langkah 3 — Isi database_id
Di GitHub, buka `wrangler.toml` → ikon pensil → ganti `GANTI-DENGAN-DATABASE-ID-D1-ANDA` dengan Database ID tadi → **Commit changes**.

## Langkah 4 — Hubungkan GitHub ke Cloudflare
1. Dashboard → **Workers & Pages → Create → Import a repository** (Connect to Git), izinkan akses GitHub, pilih repositori.
2. **Project name harus `simdeka`** (sama dengan `name` di wrangler.toml). Jika ingin nama lain, ubah dulu `name` di wrangler.toml.
3. Build command: kosongkan. Deploy command: `npx wrangler deploy` (bawaan). **Save and Deploy**.
4. Setelah selesai, Anda dapat alamat `https://simdeka.<akun>.workers.dev`.

## Langkah 5 — Amankan akun awal (lakukan SEBELUM login pertama)
Worker simdeka → **Settings → Variables and Secrets → Add** → tipe **Secret**, nama `ADMIN_PASSWORD`, isi kata sandi awal pilihan Anda → Deploy.
Tanpa ini, akun awal adalah `admin` / `admin` (jangan dibiarkan terbuka di internet; segera login dan ganti).

## Langkah 6 — Masuk
Buka `https://…workers.dev/login/` → username `admin` + kata sandi awal. Aplikasi memaksa Anda mengganti nama, username, dan kata sandi.

## Langkah 7 — Pindahkan data lama
Di file HTML lokal lama: menu Pengaturan → **Penyimpanan → Cadangan Data → Unduh cadangan** (berkas .json; juga tersimpan ke Drive bila sudah terhubung). Di versi online: menu yang sama → **Pulihkan**. Data otomatis tersimpan ke D1.

## Link presentasi laporan
Menu Laporan → **Buat link presentasi**. Tombol ini membuat salinan data jurnal pengajian kelompok dan menampilkan link baru:
- `https://…/presentasi/laporankelompok` — link tetap, selalu menampilkan presentasi yang terakhir dibuat (tekan tombol lagi untuk memperbarui isinya, alamat tidak berubah);
- `https://…/p/<kode>` — salinan khusus periode itu yang tidak berubah.

Slide dengan transisi halus ala Morph, navigasi panah/geser, tombol F untuk layar penuh. Daftar link aktif ada di jendela yang sama dan bisa dimatikan. Semua PPT yang diunduh dari menu Laporan (gabungan maupun jurnal kelompok) memakai tema navy-emas yang sama dan transisi Morph di PowerPoint pada semua slide setelah sampul. Tidak ada perubahan skema database.

## Pembaruan
Jika Anda sudah menjalankan `schema.sql` sebelumnya, jalankan lagi seluruh isinya di Console D1 (aman diulang) agar tabel `presentations` terbentuk.

Ubah file di GitHub → Cloudflare men-deploy otomatis.

## Catatan penting
- Data tiap menu disimpan di D1 oleh `public/js/api.js` (pengganti localStorage). Jika dua orang mengedit data yang sama bersamaan, yang terakhir menyimpan yang tersimpan; aplikasi menampilkan pemberitahuan bila ada perubahan dari perangkat lain.
- Hak akses per menu (Tidak/Lihat/Edit) ditegakkan oleh tampilan aplikasi, bukan per-tabel di server. Akun yang punya login tetap bisa membaca data lewat API. Beri akun hanya kepada orang tepercaya.
- Kunci API Gemini (Pengaturan) disimpan di D1 dan tidak pernah dikirim ke browser. Kunci AI notulensi dan token Fonnte kini ikut tersimpan di server: isi sekali, otomatis terisi di semua perangkat setelah login. Catatan: akun mana pun yang bisa login bisa membacanya lewat API, jadi beri akun hanya ke orang tepercaya. Kunci/token yang sudah ada di satu perangkat diunggah otomatis saat perangkat itu membuka halaman admin.
- Batas paket gratis (cukup untuk pemakaian desa): D1 100 ribu tulis/hari, 5 juta baca/hari; Workers 100 ribu permintaan/hari.
- Login dibatasi 10 percobaan gagal per 15 menit per alamat IP.
- Alamat dan token Google Drive hanya bisa diubah Super Admin. Menu Pengaturan hanya tampil untuk Super Admin; akun admin desa hanya melihat menu yang dicentang di Pengguna. Token cadangan tidak dikirim ke akun selain Super Admin.
- Kunci AI dan token Fonnte juga hanya bisa diubah Super Admin. Kedua kunci tetap bisa dibaca akun admin desa, karena notulensi dan kirim WhatsApp dijalankan dari perangkat mereka.
- Hak per menu (Tidak / Lihat / Edit) sekarang ditegakkan di server, bukan hanya di layar. Akun yang tidak punya akses menu tidak menerima datanya di sinkronisasi, dan tidak bisa menulisnya. Aturan singkatnya:
  - Kelompok: dibaca semua menu konten, ditulis oleh menu Kelompok.
  - Data Generus: dibaca Generus dan Laporan, ditulis Generus.
  - KMM Desa, KMM Kelompok, Muballigh: dibaca dan ditulis menu masing-masing (dapukan dipakai bersama ketiganya); Laporan boleh membaca.
  - Absensi Pengajian: menulis absensi; Form dan Laporan boleh membaca tanggapan.
  - Musyawarah: menulis data musyawarah dan penerobos; Laporan boleh membaca.
  - Pengumuman: menulis pengumuman.
  - Form: menulis form dan tanggapan; Absensi KMM dan Laporan boleh membaca.
  - Laporan: menulis tautan presentasi.
  - Tautan pembaruan: dibatasi ke halaman yang akses Edit-nya dimiliki.
  - Kunci yang tidak terdaftar ditolak untuk akun selain Super Admin.
- Absensi publik: nama yang sudah tercatat (oleh petugas atau peserta lain) tidak bisa diisi lagi. Saat peserta menekan namanya, muncul notifikasi "telah diabsenkan oleh petugas" atau "sudah diabsen sendiri". Pengisi kelompok hanya mengirim nama yang belum tercatat, dan server melewati nama yang sudah tercatat tanpa menimpanya.
- Notifikasi di form publik sekarang tampil di atas layar form (sebelumnya tertutup).
- Absensi dan form publik menunggu balasan server sebelum menampilkan "berhasil". Kalau ada nama yang dilewati karena sudah tercatat, layar selesai menyebutkannya. Kalau sinyal putus, tanggapan tetap tersimpan di perangkat dan dikirim otomatis saat tersambung kembali, dan layar memberi tahu bahwa tanggapan belum terkirim.
- Mengganti kata sandi wajib memasukkan kata sandi lama. Tanpa itu, server menolak perubahan, sehingga orang yang memakai akun Anda dalam keadaan login tidak bisa mengunci Anda keluar.
- Usulan dari tautan pembaruan (pendaftaran baru dan perubahan data) disimpan di server. Usulan masuk otomatis ke dialog Usulan & Riwayat (tidak perlu klik apa pun). Pengaturan sinkron usulan tidak diperlukan lagi.
- Tabel antrean usulan (`update_inbox`) kini dibuat otomatis oleh Worker saat pertama dipakai, jadi tidak perlu menjalankan migrasi lewat CLI. Jika ingin membuatnya manual, tempel isi `migrasi_update_inbox.sql` di Console D1 (Storage & Databases → D1 → database → Console) lalu Execute.
- Usulan dari tautan pembaruan hanya diterima dan dapat dihapus oleh akun yang punya akses Edit ke halaman terkait (Generus, KMM Desa, KMM Kelompok, atau Muballigh). Pendaftaran baru selalu masuk ke antrean persetujuan, walau tautannya dibuat sebelum "Matikan link lama" ditekan. Jumlah usulan yang menunggu tampil sebagai lencana merah di menu samping dan di judul tab.
- Jika kiriman dari halaman publik gagal (sinyal/server), data disimpan di perangkat pengisi dan dikirim ulang otomatis; layar menampilkan alasan dan tombol Coba kirim ulang.
- Dashboard hanya menampilkan data menu yang diizinkan untuk akun tersebut. Akun tanpa akses Kelompok atau Generus akan melihat angka nol di dashboard.

## Kirim pengumuman langsung ke nomor Generus (menu Pengumuman)
- Data Generus kini punya kolom **No. WA** (form tambah/edit, tabel, detail, Excel template/ekspor/impor, dan tautan update data). Nomor ditulis bebas (0812…, +62 812…, 812…), disimpan seragam 08xxxxxxxxxx.
- Di menu Pengumuman, tombol **Kirim WhatsApp ke generus & pengurus** membuka jendela pemilih penerima: tab Generus / KMM Desa / KMM Kelompok / Muballigh / Grup & Kontak, pencarian, filter kelompok dan status, centang per orang atau "Pilih semua yang tampil". Nomor ganda digabung otomatis; yang belum punya nomor tampil redup dan tidak bisa dipilih.
- Pengiriman memakai Fonnte (token di Pengaturan) dengan jeda antar pesan, dalam paket 20 nomor.
- Akun yang hanya punya menu Pengumuman kini ikut menerima data Generus saat sinkron (dibutuhkan untuk daftar penerima). Beri menu Pengumuman hanya kepada akun tepercaya.
- Tidak ada perubahan skema database. Cukup deploy ulang.

## QR Code untuk link update data
- Di dialog **Link Update Data** (Generus, KMM Desa, KMM Kelompok, Muballigh): setelah link dibuat muncul QR kecil beserta tombol **Perbesar, unduh, cetak**. Pada daftar **link per kelompok** ada tombol **QR** di tiap baris.
- QR memakai tautan pendek, sehingga mudah dipindai. PNG hasil unduhan memuat keterangan (mis. "Update Generus • Dawan").
- Memakai pustaka QR yang sama dengan form absensi (dimuat dari internet saat halaman admin dibuka).

## Penanggung jawab kelas pada Jurnal Pengajian Muda Mudi Desa
- Menu **Absensi Pengajian** → bulan pengajian desa → bagian **Penanggung jawab kelas**: tekan **Pilih/Ubah** pada tiap kelas, lalu pilih nama dari **KMM Desa** (maksimal 3 orang per kelas, ada pencarian). Kolom "Nama penerobos" sudah dihapus karena digantikan penanggung jawab kelas. Mengganti nama atau menghapus kelas ikut memindahkan/menghapus penanggung jawabnya.
- Halaman publik `/desa/jurnal/<bulan><tahun>`: pengisi memilih **kelas** lebih dulu, lalu kartu **Penanggung jawab kelas** muncul di bawahnya, kemudian lanjut mengisi jurnal. Nama penanggung jawab ikut tersimpan di tiap jurnal (kolom **PJ Kelas** di daftar, rekap, dan Excel).
- Tombol **Kirim ke PJ** (di panel jurnal): pesan ajakan mengisi jurnal bisa diubah dulu. Kirim **manual** lewat tombol WhatsApp per nama, atau **massal lewat Fonnte** (pakai token di Pengaturan, jeda antar penerima mengikuti pengaturan Fonnte).
- Tautan di pesan memuat kelas penanggung jawabnya (`?kelas=...`), sehingga pilihan kelas langsung terisi saat dibuka. Jika satu orang memegang beberapa kelas, tautannya tanpa pilihan kelas.
- Hanya nama yang tampil di halaman publik; nomor WA tetap di KMM Desa dan tidak dikirim ke halaman publik.
- Tidak ada perubahan skema database. Cukup deploy ulang, lalu buka panel jurnal bulan itu sekali agar form lama menambahkan kolom PJ otomatis.
