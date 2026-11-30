# SIMDEKA — Catatan Versi

Aturan: setiap pembaruan menaikkan nomor versi (v1.0 → v1.1 → v1.2 dst.) dan nama folder mengikuti.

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
