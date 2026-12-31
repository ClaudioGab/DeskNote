# Status dan serah terima StickyDesk

## Kondisi awal

Catatan ini dibuat dari pemeriksaan struktur berkas dan README. Perubahan lokal yang sudah ada dipertahankan. Isi fitur dan hasil build belum diverifikasi dalam pemeriksaan ini.

## Sudah tersedia

- Kerangka frontend Electron dengan HTML, CSS, JavaScript, modul catatan dan kalender di `src/frontend/`.
- Kerangka Maven JavaFX di `src/backend/` dan berkas skema awal `src/backend/src/main/resources/db/migration/V1__initial_schema.sql`.
- Instruksi pemantauan batas penggunaan dan serah terima di `AGENTS.md`.
- Ambang pemantauan diubah menjadi 5% khusus batas harian. Layanan saat pemeriksaan hanya melaporkan jendela 30 hari.

## Perlu dilanjutkan

- Periksa perubahan lokal Git dan jalankan verifikasi frontend serta backend sesuai `README.md`.
- Periksa kesesuaian skema awal dengan kebutuhan integrasi penyimpanan.

## Belum dibuat atau belum terverifikasi

- Menurut README, migrasi backend ke Spring Boot dan integrasi SQLite belum dilakukan.
- Integrasi frontend dengan backend belum terverifikasi. README menyebut frontend memakai localStorage untuk data demo.

## Langkah berikutnya

Tinjau konfigurasi dan implementasi yang ada, jalankan pengujian yang tersedia, lalu catat hasil aktual di sini sebelum melanjutkan integrasi.

## Publikasi Git

- Branch lokal feature/update-frontend bersih dan mengikuti origin/feature/update-frontend pada pemeriksaan awal.
- Remote origin menunjuk ke ClaudioGab/NoteLengket di GitHub.
- Batas harian tidak tersedia dari layanan penggunaan. Hanya jendela 30 hari yang dilaporkan.
- Langkah berikutnya setelah publikasi catatan ini adalah memeriksa status branch dan hasil push.

## Koreksi build backend

- `src/backend/pom.xml` kini mendeklarasikan modul JavaFX Controls dan FXML yang sebelumnya dipakai oleh `module-info.java` tetapi tidak tersedia di Maven.
- Plugin Spring Boot repackage dihapus karena backend masih berupa kerangka tanpa main class; plugin tersebut tidak diperlukan untuk verifikasi Maven saat ini.
- Verifikasi `mvn -B -f src/backend/pom.xml verify` berhasil pada 22 Desember 2026. Tidak ada tes dinonaktifkan, assertion dilonggarkan, atau langkah CI dilewati.

## Penyelarasan struktur lokal

- `main` lokal sebelumnya tertinggal empat commit dari `origin/main`. Fast-forward berhasil dan kedua referensi kini menunjuk commit yang sama.
- File Java lokal dari `src/main/java` dipindahkan ke `src/backend/src/main/java`. Kelas `Note`, `CalendarEvent`, dan `ChecklistItem` ditempatkan di paket `domain.model` dengan deklarasi paket yang sesuai.
- `Notes.txt` tetap dipertahankan sebagai file lokal. `src/frontend/node_modules/` diabaikan oleh Git sesuai `.gitignore` terbaru.
- Pemeriksaan status dan lokasi berkas sudah dilakukan. Build dan pengujian belum dijalankan untuk perubahan lokal ini.
- Selanjutnya, tinjau kelas Java lokal dan `Notes.txt`, lalu commit file yang ingin dibagikan di branch kerja. Periksa juga konfigurasi Java dan modul sebelum menjalankan build.
- Batas harian penggunaan Codex tidak tersedia. Layanan hanya melaporkan jendela 30 hari.

# Pemeriksaan rancangan backend

- Struktur dan isi berkas backend diperiksa. Class model dan entry point sudah ada, sedangkan controller dan service masih berupa kerangka.
- `module-info.java` dan dependency JavaFX masih ada. Rancangan yang dibahas menggunakan Spring Boot dengan pemindaian package dari `io.github.username.stickydesk`.
- Pemeriksaan ini belum menjalankan build atau mengubah kode backend.
- Langkah berikutnya adalah menyepakati struktur, lalu menyiapkan konfigurasi dan alur Notes secara bertahap.

# Pemeriksaan import NoteRepository

- `src/backend/src/main/java/io/github/username/stickydesk/repository/sqlite/NoteRepository.java` belum memiliki deklarasi package. Import `java.util.List` dan `java.util.Optional` sudah benar.
- Perbaikan yang disarankan adalah menambahkan package `io.github.username.stickydesk.repository.sqlite` sesuai lokasi file, atau memindahkan interface ke `repository/` dan memakai package tersebut.
- `CalendarRepository.java` di folder yang sama juga belum memiliki deklarasi package. Kode Java belum diubah dan build belum dijalankan.
- Batas harian tidak tersedia dari layanan penggunaan.

# Perbaikan kompilasi Spring Boot

- Menghapus konfigurasi JavaFX dan `module-info.java` lama dari backend, menambahkan plugin Spring Boot, serta mengaktifkan pemindaian package aplikasi.
- Menambahkan anotasi service Notes, melengkapi field waktu di `Note.java`, dan memperbaiki deklarasi package DTO.
- Verifikasi lokal dengan JDK 25 dan Maven bawaan NetBeans berhasil melalui `clean verify`. JAR berhasil dikemas. Belum ada pengujian otomatis fitur atau verifikasi startup aplikasi.
- Berikutnya, implementasikan repository SQLite untuk menyediakan implementasi `NoteRepository` bagi Spring, lalu siapkan konfigurasi database dan uji startup.
- Layanan penggunaan hanya melaporkan jendela 30 hari. Sisa batas harian tidak tersedia.

# Ringkasan kondisi backend terbaru

- Pemeriksaan `clean verify` lokal dengan JDK 25 dan Maven NetBeans menghasilkan BUILD SUCCESS. Tidak ada tes fitur di `src/backend/src/test/java` yang ditemukan.
- Controller dan service Notes/Calendar sudah memiliki alur dasar. Repository masih berupa interface, belum ada implementasi JDBC SQLite.
- `application.properties` sudah berisi URL SQLite. Skema di `db/migration/V1__initial_schema.sql` belum memiliki mekanisme migrasi yang terhubung.
- DTO waktu deadline masih memakai `LocalDate` di beberapa file. Gunakan `LocalTime` untuk jam. Model masih membutuhkan akses data untuk pemetaan dan JSON.
- POM saat pemeriksaan masih mencantumkan JavaFX dan belum mendeklarasikan plugin Spring Boot untuk JAR executable.
- Startup dan integrasi frontend belum diuji. Langkah berikutnya adalah menyiapkan inisialisasi skema dan implementasi repository Notes, lalu menguji alur simpan/baca.
- Batas harian penggunaan tidak tersedia dari layanan.

# Sinkronisasi POM dan repository Calendar

- Menghapus dependency JavaFX dari `src/backend/pom.xml` dan menambahkan plugin packaging Spring Boot.
- Menambahkan getter/setter `CalendarEvent` dan implementasi JDBC `repository/sqlite/SqliteCalendarRepository.java` sesuai interface di package `repository`.
- Dua tes repository dengan SQLite dalam memori berhasil. `mvn -B -f src/backend/pom.xml clean verify` menghasilkan BUILD SUCCESS.
- Inisialisasi skema untuk database aplikasi dan startup Spring belum diverifikasi. Implementasi `NoteRepository` masih perlu diselesaikan agar service Notes dapat dibuat Spring.
- Berikutnya lengkapi repository Notes dan konfigurasi inisialisasi database, lalu uji startup dan API.
- Layanan penggunaan hanya melaporkan jendela 30 hari. Sisa batas harian tidak tersedia.

# Repository Notes selesai

- `repository/sqlite/SqliteNoteRepository.java` mengimplementasikan CRUD, checklist, soft delete, restore, dan penghapusan permanen. Model `Note` dan `ChecklistItem` dilengkapi getter/setter.
- `mvn -o -B -f src/backend/pom.xml clean verify` berhasil. Lima tes repository Notes dan Calendar lulus menggunakan SQLite dalam memori. Tes rollback Notes menggunakan transaksi eksplisit.
- Prompt lanjutan tersedia di `docs/NEXT_STEPS_PROMPT.md`.
- Berikutnya inisialisasi skema database aplikasi yang aman saat restart, uji startup dan REST API, lalu integrasikan frontend. Startup Spring dan integrasi frontend belum diuji.
- Batas penggunaan harian tidak tersedia dari layanan.

# Installer Windows x64

- `npm run dist:win` menjalankan `scripts/build-windows.ps1`, membangun backend di folder terpisah, membuat runtime Java, dan mengemas installer melalui electron-builder/NSIS.
- Hasil tersedia di `src/frontend/dist/StickyDesk-Setup.exe`. Paket membawa JAR dan runtime Java.
- Build Maven berhasil dengan 18 tes. Tes lifecycle memakai Java dari paket berhasil menyimpan catatan, restart, dan membaca kembali catatan.
- Installer belum diuji melalui proses instalasi Windows. Ikon masih bawaan Electron dan installer belum ditandatangani.

# Pemeriksaan tanda merah SqliteNoteRepository

- Maven lokal dengan JDK 25 berhasil menjalankan `clean verify` dan kelima tes repository lulus.
- Tidak ditemukan error kompilasi pada pemeriksaan ini. Penyebab tanda merah IDE belum diketahui tanpa pesan dari IDE. Periksa pemuatan Maven dan JDK proyek.
- Kode Java tidak diubah dalam pemeriksaan ini. Batas penggunaan harian tidak tersedia dari layanan.

# Inisialisasi database (23 Desember 2026)

- Ditambahkan `infrastructure/database/SchemaMigrator.java` (logika JDBC) dan `DatabaseInitializer.java` (dipanggil Spring saat startup). Versi skema dicatat di `PRAGMA user_version`.
- `application.properties`: foreign key aktif di setiap koneksi, lokasi database `stickydesk.db` (bisa diganti lewat `STICKYDESK_DB`), server hanya mendengarkan di `127.0.0.1`. Lokasi permanen Windows diselaraskan saat integrasi Electron.
- `SchemaMigratorTest`: 7 tes lulus dengan JDK 25, JUnit 5.9 dan sqlite-jdbc 3.44.1 dari paket Ubuntu, bukan versi di `pom.xml` (3.50.3.0).
- BELUM diverifikasi: `mvn verify`, kompilasi `DatabaseInitializer`, dan startup Spring. Maven Central diblokir di sesi ini.
- Berikutnya: jalankan `mvn -B -f src/backend/pom.xml clean verify`, lalu tahap 2.

## Temuan untuk tahap 2 (dari membaca kode, belum diuji)

- Belum ada endpoint daftar catatan terhapus, restore, dan hapus permanen.
- Data tidak ditemukan atau input salah belum dipetakan ke 404/400.
- `calculateCompletion` tidak pernah dipanggil, jadi status checklist belum sinkron di backend.
- DTO tidak dipakai; tipe `deadlineTime` salah (`LocalDate`) dan ada salah ketik `deadLineTime`.
- Beda dengan frontend: tipe `text/todo` vs `TEXT/TODO`, field event `notes` vs `description`, `alwaysOnTop` belum ada di skema (perlu migrasi V2), format waktu `createdAt/updatedAt` tanpa zona.
- Belum ada pengaturan CORS untuk halaman Electron `file://`.

# Tahap 2: REST API (23 Desember 2026)

- Tahap 1 sudah diverifikasi pengguna di Windows: build sukses, startup Spring, POST/GET catatan, data bertahan setelah restart.
- Endpoint Notes: `GET /api/notes`, `GET /api/notes/deleted`, `GET|DELETE /api/notes/{id}`, `POST|PUT /api/notes`, `POST /api/notes/{id}/restore`, `DELETE /api/notes/{id}/permanent` (hanya untuk catatan di Deleted).
- Endpoint Calendar: `GET /api/events?start&end`, `POST|PUT /api/events`, `DELETE /api/events/{id}`.
- Hapus membalas 204; tidak ditemukan 404; input salah 400. Status checklist dihitung saat dibuat atau saat item berubah.
- Tes baru: `NoteServiceTest` dan `ApiTest`. BELUM dijalankan dengan Maven. Jalankan `clean verify`.
- Belum dikerjakan: pemetaan tipe/field frontend, `alwaysOnTop` (migrasi V2), format zona waktu, CORS, DTO yang belum dipakai.

# Always on top (23 Desember 2026)

- Migrasi `V2__always_on_top.sql`: kolom `notes.always_on_top`. Field API `alwaysOnTop`.
- Tombol pin floating note: aktif = tegak, terisi, latar pekat. Mati = garis luar, miring.
- Keputusan pengguna untuk tahap 3: simpan `alwaysOnTop` di database; data demo localStorage boleh dibuang.
- Perlu dijalankan: `clean verify`.

# Tahap 3: integrasi frontend (23 Desember 2026)

- UI memakai REST API lewat proses utama Electron (`electron/apiProxy.js`, IPC `stickydesk:api`), tanpa CORS. Preview di browser biasa tidak bisa memuat data.
- `storageRepository.js` menyimpan cache di memori; penyimpanan per catatan berurutan. Gagal simpan: pesan tampil dan form tetap terbuka.
- Data demo dan localStorage lama dihapus (keputusan pengguna).
- Diuji di Chromium (Playwright) dengan backend TIRUAN dan `apiProxy.js` asli: tambah, muat ulang, gagal simpan, event, restore, hapus permanen, mengetik di floating note, pin, selesai, backend mati.
- BELUM diuji: Electron asli (IPC dan sinkronisasi antar jendela) dengan backend Spring asli.
- Belum dikerjakan: Electron menyalakan/mematikan backend sendiri, ikut membawa JAR dan Java, lokasi database permanen di Windows, pemeriksaan port 8080 terpakai.
# Langkah A: lifecycle backend Electron

- `src/frontend/electron/backend.js` menjalankan JAR Java, memilih lokasi database dan log di folder data pengguna, menunggu backend siap, serta menghentikan proses saat aplikasi ditutup.
- Spring melaporkan port yang dipilih sistem setelah startup. Electron memakai port proses yang baru dijalankan, sehingga tidak bergantung pada port 8080. `main.js` memakai single-instance lock dan menangani kegagalan startup.
- `apiProxy.js` memakai alamat backend yang diterima saat startup. README dan `docs/RINGKASAN.md` diperbarui.
- Build bersih pada salinan sementara berhasil dengan 18 tes Java. Tes Node dengan Java asli memverifikasi simpan dan restart. Smoke test Electron asli dengan profil terpisah berhasil mengakses API lewat IPC dan membuka/menutup floating note. PID Java dari log smoke test sudah berhenti.
- Build di lokasi utama gagal karena JAR sedang dipakai proses lain. Proses tersebut tidak dihentikan. Tutup backend manual lalu jalankan `mvn -B -f src/backend/pom.xml clean verify` sebelum `npm start`.
- Tes smoke belum mencakup pengujian visual atau seluruh interaksi UI. Data database lama tidak dipindahkan otomatis ke folder data pengguna Electron.
- Installer Windows dan bundling Java belum dikerjakan. Diskusikan alat packaging sebelum menambah dependency.
- Batas harian tidak tersedia dari layanan penggunaan.
# Pengujian visual dan persiapan installer Windows

- Electron diuji dengan profil sementara. Notes, editor, floating window, Calendar bulanan/mingguan/harian, serta penyimpanan event diperiksa secara visual.
- `scripts/prepare-windows-runtime.ps1` menyiapkan JAR dan runtime JDK 25 melalui `jlink` di `src/backend/target/desktop-resources/`.
- Electron memakai `process.resourcesPath` untuk JAR dan runtime saat packaged. Tes lifecycle dengan runtime hasil `jlink` berhasil menyimpan catatan, restart, dan membacanya kembali.
- Build Maven pada salinan sementara berhasil. Build di lokasi utama masih tertahan JAR yang dipakai proses lain.
- Installer belum dibuat. Perlu keputusan alat packaging sebelum dependency baru ditambahkan. Usulan `electron-builder` dengan target NSIS dan `extraResources` untuk folder runtime/JAR.
- Setelah disetujui, konfigurasi packaging, buat installer Windows, lalu uji instalasi dan penyimpanan pada profil pengguna terpisah.
- Batas penggunaan harian tidak tersedia dari layanan.
# Publikasi integrasi dan installer

- Integrasi digabungkan ke `main` melalui commit `abcee25` dan berhasil dikirim ke `origin/main`. Catatan serah terima ini diperbarui setelah publikasi.

- Perubahan lokal pada `feature/frontend-api` mencakup integrasi frontend, lifecycle backend, runtime Java, dan konfigurasi installer Windows.
- Build installer berhasil dengan 18 tes Maven dan tes penyimpanan ulang menggunakan runtime paket. Instalasi langsung belum diuji. Installer hasil build berada di `src/frontend/dist/StickyDesk-Setup.exe` dan tidak disimpan di Git.
- Cabang `origin/main` sudah mencakup perubahan sampai fitur always-on-top. Berikutnya gabungkan integrasi dan installer ke `main`, lalu uji instalasi pada profil terpisah.

## Perbaikan ikon Windows

- `src/frontend/build/icon.ico` semula berisi PNG. Gambar asli disimpan sebagai `icon.png` dan dikonversi menjadi ICO 256 piksel dengan `scripts/create-windows-icon.ps1`.
- Build utama gagal karena `dist/win-unpacked/resources/app.asar` terkunci. Build dengan output terpisah berhasil di `src/frontend/dist/icon-build/StickyDesk-Setup.exe` setelah 18 tes Maven lulus.
- Instalasi langsung belum diuji. Tutup aplikasi dari `dist/win-unpacked` sebelum membangun ulang ke folder `dist` utama.

# Tray, pin saat dibuka, dan jalan otomatis (24 Desember 2026)

- Branch `feature/autostart-tray`: `electron/main.js`, `electron/desktopSettings.js`, `installer.nsh`, `electron-builder.yml`.
- Tutup jendela tidak mematikan aplikasi; keluar lewat tray. Catatan ber-`alwaysOnTop` dibuka lagi saat start, posisi disimpan di `desktop-settings.json`.
- Aplikasi terpasang di Windows mendaftar jalan saat login dengan `--hidden`.
- Diperbaiki: tombol pin dan tutup floating note setelah berpindah lewat "Switch note".
- Diuji: Electron asli di Linux (Xvfb) dengan backend TIRUAN (start tersembunyi, buka/tutup jendela utama, restart, posisi).
- BELUM diuji: backend Spring asli, ikon tray dan menunya di Windows, jalan otomatis setelah restart laptop, dan build installer beserta `installer.nsh`.

## Pemeriksaan nama aplikasi
- Konfigurasi nama pada electron-builder.yml, electron/main.js dan HTML diperiksa. Nama belum diubah.
- Git awal bersih. Batas harian tidak tersedia, hanya jendela 30 hari.
- Jika nama baru ditentukan, perbarui nama tampilan dan installer lalu verifikasi build.

## Penggantian nama DeskNote
- Nama tampilan, judul jendela, tray, metadata frontend, dokumentasi, dan nama installer diubah menjadi DeskNote.
- ID aplikasi, nama IPC, registrasi autostart, dan lokasi data StickyDesk dipertahankan untuk kompatibilitas. Instalasi paket memakai folder data lama secara eksplisit.
- Pemeriksaan sintaks Node dan git diff --check berhasil. Tes lifecycle dilewati karena variabel JAR pengujian tidak tersedia. Installer baru dan migrasi instalasi belum diuji.
- Berikutnya jalankan npm run dist:win dari src/frontend dan uji pembukaan data lama pada instalasi Windows.

## Pemeriksaan build DeskNote
- JDK 25 ditemukan di C:\Program Files\Java\jdk-25 dan Maven di C:\Program Files\Apache NetBeans\java\maven\bin.
- Dengan JAVA_HOME dan PATH sesi diatur, kompilasi Maven berhasil. Tes API tidak selesai dalam sesi ini setelah peringatan attach JVM dan build dihentikan. Installer belum dihasilkan.
- Pemanggilan PowerShell dari npm juga melaporkan AuthorizationManager check failed di lingkungan agen. Jalankan build langsung dari PowerShell lokal dan periksa hasil tes sebelum menginstal.
- Batas harian penggunaan tidak tersedia dari layanan.

## Target platform DeskNote
- Konfigurasi saat ini hanya menyiapkan installer Windows NSIS x64. Linux pernah diuji dengan backend tiruan menurut catatan sebelumnya. Paket Linux/macOS belum dikonfigurasi atau diverifikasi.
- Tidak ada perubahan kode pada pemeriksaan ini. Batas harian penggunaan tidak tersedia.

## Publikasi DeskNote
- Commit 6d73f55 berhasil dikirim ke origin/main. GitHub melaporkan repositori pindah ke https://github.com/ClaudioGab/DeskNote.git. URL remote lokal masih memakai alamat lama.
- Berikutnya verifikasi status sinkronisasi dan gunakan URL baru untuk remote lokal. Installer belum dibuat pada sesi ini.

## Optimasi navigasi dan kalender

- src/frontend/src/js/services/calendarService.js kini membangun indeks tanggal sekali per revisi data. Tampilan bulanan sebelumnya memindai semua catatan dan event untuk setiap sel tanggal.
- storageRepository.js menyediakan nomor revisi dan menaikkannya setelah pemuatan ulang. app.js menggunakan kembali elemen halaman saat berpindah menu dengan data dan pilihan tampilan yang sama, serta mengabaikan klik menu aktif.
- Terverifikasi: tes Node node --test src/frontend/test/calendar-index.test.js lulus, termasuk pemakaian indeks ulang dan pembaruan saat revisi berubah. Pemeriksaan sintaks JavaScript dan git diff --check lulus.
- Uji navigasi Electron melalui src/frontend/test/navigation-smoke.cjs belum berhasil dijalankan. Proses Electron berhenti tanpa keluaran di lingkungan ini. Dampak waktu navigasi di aplikasi Windows belum diukur.
- Berikutnya jalankan src/frontend/node_modules/.bin/electron.cmd src/frontend/test/navigation-smoke.cjs dari akar proyek di Windows untuk memeriksa penggunaan ulang tampilan dengan 1.000 catatan. Uji juga navigasi dan perubahan catatan pada aplikasi asli.
- Batas harian Codex tidak dilaporkan. Layanan hanya menampilkan jendela 30 hari.

## Pilihan tanggal dan tampilan jam

- Pengguna melaporkan tes navigasi sebelumnya berhasil dengan 1.000 catatan dan navigationMs 39. Angka ini berasal dari laporan pengguna.
- Kotak tanggal pada tampilan bulanan kini memiliki outline saat dipilih. Tombol Open day pada tanggal terpilih membuka tampilan harian.
- Pemilih jam di editor catatan dan kalender kini memakai bidang ber-outline, ikon jam, dan pilihan jam/menit 24 jam. Input tanggal juga mendapat outline dan fokus yang lebih jelas.
- Pemeriksaan sintaks JavaScript, tes indeks kalender, dan git diff --check berhasil. Tampilan visual dan interaksi pemilih jam belum diuji langsung di Electron dalam sesi ini.
- Berikutnya jalankan npm start dari src/frontend, pilih tanggal kalender, buka Open day, lalu coba mengisi dan menghapus jam pada editor catatan serta menyimpan event.
- Batas harian Codex tidak dilaporkan, hanya jendela 30 hari.

## Popup tanggal dan jam

- Atas persetujuan pengguna, perubahan outline pada kotak kalender utama dan pemilih jam versi dua dropdown sebelumnya dikembalikan.
- src/frontend/src/js/ui/timePicker.js menyediakan popup tanggal dengan navigasi bulan, Today, dan Clear bila opsional. Popup jam menyediakan dua kolom scroll 00–23 dan 00–59, tanpa AM/PM.
- Bidang jam kosong menampilkan --:-- tanpa panah. Pemilih dipasang pada editor Notes dan Calendar melalui noteModal.js dan eventModal.js. CSS berada di src/frontend/src/css/modal.css.
- Pemeriksaan sintaks JavaScript, tes indeks kalender, dan git diff --check berhasil. Interaksi dan tampilan popup belum diverifikasi langsung di Electron.
- Berikutnya jalankan npm start dari src/frontend, uji pemilihan tanggal, jam, menit, Clear, serta simpan dan buka kembali catatan dan event.
- Batas harian Codex tidak dilaporkan. Layanan hanya menampilkan jendela 30 hari.

## Rilis desktop 0.1.1

- Versi frontend dinaikkan ke 0.1.1 untuk pembaruan installer Windows.
- Build scripts/build-windows.ps1 berhasil dengan 18 tes Maven lulus. Installer tersedia di src/frontend/dist/DeskNote-Setup.exe dan tidak disimpan di Git.
- Tes Electron dengan data dummy melalui test/picker-smoke.cjs menghasilkan PICKER_SMOKE_OK untuk pemilihan tanggal, jam 15:42, dan Clear. Tes indeks kalender juga lulus.
- Installer belum dipasang pada aplikasi pengguna. Paket tidak ditandatangani dan instalasi upgrade belum diuji.
- Langkah berikutnya kirim perubahan sumber ke origin/main, lalu tutup DeskNote lewat tray dan jalankan installer untuk memperbarui instalasi.
- Batas harian Codex tidak dilaporkan, hanya jendela 30 hari.

## Publikasi 0.1.1

- Commit 9896f4d berhasil dikirim ke origin/main. HEAD dan origin/main cocok setelah push.
- Installer Windows dibuat di src/frontend/dist/DeskNote-Setup.exe. Perintah membuka installer berhasil dijalankan. Penyelesaian instalasi oleh pengguna belum dikonfirmasi.
- Berikutnya pastikan versi terpasang menunjukkan 0.1.1 dan catatan lama tetap tersedia.
