# SIMDEKA — Catatan Versi

Aturan: setiap pembaruan menaikkan nomor versi (v1.0 → v1.1 → v1.2 dst.) dan nama folder mengikuti.

## v1.2
Nasehat keimaman sebulan sekali, dan pendaftaran nama baru di pengajian desa/daerah.
- Nasehat keimaman (jurnal Pengajian Muda Mudi Kelompok): bila di bulan yang sama kelompok itu sudah tercatat "Sudah terlaksana", minggu berikutnya bagian Nasehat hanya menampilkan keterangan (tanggal dan pengisi) dan tidak bisa diisi lagi. Bila masih "Belum terlaksana" atau "Tidak ada nasehat", bagian itu muncul lagi di minggu berikutnya.
- Pendaftaran nama baru di form absensi Desa dan Daerah: tombol "Nama saya belum ada — daftar sekarang" (hanya untuk peserta yang mengisi sendiri; petugas tidak punya tombol tambah nama). Pendaftaran berupa form langkah demi langkah (Nama, Data diri, Status, Kontak) dengan tombol Kembali/Lanjut. Isian: nama lengkap, jenis kelamin, tempat lahir, tanggal/bulan/tahun lahir (usia dihitung otomatis), status (wajib), No. WA dan pendidikan terakhir (opsional). Pendaftar langsung bisa absen sesuai pengaturan admin (siapa yang mengisi, tanggal, libur). Nama masuk antrean Generus untuk disetujui/dicek admin.
- Pengaturan admin: di jendela Absensi Pengajian, tiap jenis (Kelompok/Desa/Daerah) punya pilihan "Pendaftaran nama baru" (Ikuti default / Aktif / Nonaktif). Default: Desa dan Daerah aktif, Kelompok nonaktif. Setelah mengubahnya klik Perbarui link.

- Perbarui link tidak menghapus pendaftar yang belum disetujui: namanya dibawa ke daftar baru sampai sudah masuk Database Generus.
- Layar sukses absensi (Kelompok, Desa, Daerah) dibuat satu layar penuh di HP, memakai logo SIMDEKA sebagai pengganti ikon centang, dengan teks yang tidak berulang.

Berkas yang berubah: public/js/app.js, public/css/app.css, src/index.js, dan kode versi (?v=) di admin/f/u/login index.html

## v1.1
Jurnal Pengajian Muda Mudi Kelompok (form pengurus, langkah 2 dari 2) kini langkah demi langkah, nyaman di HP:
- 4 langkah: Al-Qur'an, Hadist, Nasehat, Catatan (kendala + catatan digabung). Satu bagian per layar, ada penunjuk langkah.
- Tombol Kembali / Lanjut; langkah terakhir "Kirim Semua". Bilah tombol menempel di bawah layar HP.
- "Lewati jurnal, kirim absensi saja" di langkah pertama (jurnal tetap opsional).
- Aturan lama tetap: jika nasehat "Sudah terlaksana", nama pengisi wajib; bila belum diisi, form kembali ke langkah Nasehat.

Berkas yang berubah: public/js/app.js, public/css/app.css

## v1.0
Jendela "Absensi Pengajian" (kalender):
- Tiga bagian pengajian (Pengajian Muda Mudi Kelompok / Desa / Daerah) tertutup dulu: judul + lencana status + tombol Tampilkan/Sembunyikan.
- Lencana status per pengajian: Link aktif, Belum dibuat, Perlu diperbarui, Tidak ada jadwal.
- Tombol massal menyebut jumlah: "Buat N link yang belum ada", "Perbarui N link".
- Kartu "Buat pengumuman dari jadwal" bisa dilipat.
- Kotak bersarang dikurangi: garis kartu bagian dalam dihapus, diganti garis pemisah tipis.
- Blok jurnal dilipat (Kelas & penanggung jawab, Jurnal masuk, Jurnal capaian pembelajaran).
- Teks "Yang mengisi absensi" mengikuti jenis: "Diisi pengurus muda mudi kelompok/desa/daerah".

Berkas yang berubah: public/js/app.js, public/js/app2.js
