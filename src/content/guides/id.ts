import type { GuideArticle } from './types';

export const guides: GuideArticle[] = [
  {
    topicId: 'disposable-email-privacy',
    slug: 'disposable-email-privacy',
    toolId: 'temp-mail',
    relatedTools: ['password-generator', 'qr-generator'],
    relatedTopics: ['password-entropy-security', 'qr-code-design-printing'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-16',
    readingTimeMinutes: 5,
    title: 'Cara Email Sementara Melindungi Kotak Masuk Utama dari Spam dan Pelacakan',
    seoTitle: 'Panduan Email Sementara & Privasi | Adawati',
    seoDescription:
      'Pelajari kapan harus memakai email sementara untuk pendaftaran cepat, cara kerja penerimaan kode verifikasi, dan akun apa saja yang harus dihindari.',
    summary:
      'Panduan praktis kapan memakai kotak masuk sekali pakai, bagaimana domain sementara menyalurkan kode verifikasi, serta akun penting mana yang tetap wajib memakai email asli.',
    keyTakeaways: [
      'Gunakan alamat sementara untuk unduhan satu kali, portal Wi-Fi publik, dan uji coba aplikasi tanpa komitmen.',
      'Jangan pernah menautkan perbankan, layanan pemerintah, atau pemulihan akun utama ke kotak masuk sementara.',
      'Ganti alamat di antara pendaftaran yang kurang tepercaya agar kebocoran pihak ketiga tidak mengaitkan aktivitas Anda.',
    ],
    sections: [
      {
        id: 'why-email-is-an-identifier',
        heading: 'Mengapa email utama Anda berfungsi sebagai kunci pelacakan permanen',
        paragraphs: [
          'Setiap kali Anda memasukkan email pribadi atau kantor pada formulir toko daring, unduhan e-book, atau portal hotspot publik, alamat tersebut menjadi kunci pencocokan stabil yang dipakai pialang data lintas situs.',
          'Meski Anda berhenti berlangganan nanti, alamat lama kerap tertinggal di arsip cadangan atau daftar afiliasi. Memisahkan pendaftaran sementara dari kotak masuk harian menghentikan spam sejak awal.',
        ],
        bullets: [
          'Membatasi pembuatan profil iklan saat mencoba layanan web baru.',
          'Menjaga kotak masuk kerja dan pribadi tetap bersih dari buletin otomatis.',
          'Memperkecil dampak apabila situs kecil atau aplikasi uji coba mengalami kebocoran data.',
        ],
      },
      {
        id: 'how-temp-mail-routing-works',
        heading: 'Cara kerja penyaluran kotak masuk sementara di balik layar',
        paragraphs: [
          'Layanan email sekali pakai mengelola domain MX aktif yang menerima pesan SMTP seperti penyedia surat elektronik biasa. Saat sesi dibuka, sistem meminta domain tersedia, membuat kotak masuk acak, dan memperoleh token sesi sementara.',
          'Adawati meneruskan permintaan melalui proxy server (/api/mailtm) ke Mail.tm dan memeriksa pesan baru setiap 10 detik sesuai batas laju agar tautan aktivasi dan kode verifikasi cepat tampil tanpa memuat ulang halaman.',
        ],
        tip: 'Biarkan tab Email Sementara tetap terbuka hingga tautan aktivasi diterima, karena menutup sesi atau mengganti alamat menghentikan akses ke kotak masuk lama.',
      },
      {
        id: 'safe-vs-unsafe-uses',
        heading: 'Kapan memakai alamat sementara dan kapan menghindarinya',
        paragraphs: [
          'Alamat sementara dirancang untuk verifikasi berisiko rendah yang tidak memerlukan kepemilikan jangka panjang—seperti pengujian QA, pratinjau buletin, atau kode kupon satu kali.',
          'Sebaliknya, akun apa pun yang menyimpan dana, catatan hukum, penyimpanan cloud, atau kode pemulihan dua faktor wajib memakai alamat email permanen yang sepenuhnya Anda kuasai.',
        ],
        bullets: [
          'Cocok untuk sandbox perangkat lunak, uji staging, e-book, dan Wi-Fi tamu.',
          'Hindari untuk perbankan, layanan pajak/pemerintah, cloud utama, dan pendaftar domain.',
          'Pasangkan akun permanen Anda dengan kata sandi unik dari Pembuat Kata Sandi kami.',
        ],
      },
      {
        id: 'blocking-remote-trackers',
        heading: 'Membaca email verifikasi tanpa membocorkan metadata tambahan',
        paragraphs: [
          'Email HTML sering menyisipkan piksel pelacakan transparan untuk melaporkan waktu buka pesan, IP, dan perangkat Anda. Membaca pesan di dalam penampil sandbox terisolasi mencegah eksekusi skrip sambil tetap aman menyalin kode verifikasi.',
          'Selalu periksa domain pengirim sebelum mengeklik tautan apa pun, terutama jika Anda tidak baru saja meminta pesan tersebut.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Apakah orang lain bisa membaca pesan yang masuk ke alamat sementara saya?',
        a: 'Akses kotak masuk membutuhkan token sesi yang dibuat khusus di sesi browser Anda saat akun dibentuk. Meski demikian, jangan pernah menerima dokumen rahasia atau reset finansial di kotak masuk sementara.',
      },
      {
        q: 'Mengapa beberapa situs memblokir domain email sementara?',
        a: 'Layanan keuangan dan platform jangka panjang menerapkan daftar blokir domain sekali pakai untuk menekan penyalahgunaan otomatis serta menjaga keamanan pemulihan akun.',
      },
    ],
  },
  {
    topicId: 'qr-code-design-printing',
    slug: 'qr-code-design-printing',
    toolId: 'qr-generator',
    relatedTools: ['image-compressor', 'unit-converter'],
    relatedTopics: ['browser-image-compression', 'unit-conversion-precision'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-16',
    readingTimeMinutes: 5,
    title: 'Panduan Ukuran, Kontras, dan Koreksi Kesalahan agar Kode QR Mudah Dipindai',
    seoTitle: 'Panduan Desain & Cetak Kode QR | Adawati',
    seoDescription:
      'Pilih tingkat koreksi kesalahan yang tepat, jaga zona aman putih di tepi kode, dan tentukan kapan mengunduh PNG atau SVG untuk cetak dan layar.',
    summary:
      'Pelajari mengapa kode QR kadang gagal dipindai di cahaya redup atau laminasi mengilap, serta cara mengatur koreksi kesalahan, kontras, margin putih, dan ekspor PNG atau SVG.',
    keyTakeaways: [
      'Pertahankan pola gelap di atas latar terang; kode terbalik putih-di-atas-hitam kerap gagal pada kamera lama.',
      'Jaga zona tenang putih tanpa terpotong di keempat sisi matriks QR.',
      'Ekspor SVG untuk cetak dan spanduk besar, atau PNG resolusi tinggi (512 px–1024 px) untuk slide dan grafis media sosial.',
    ],
    sections: [
      {
        id: 'error-correction-levels',
        heading: 'Memilih tingkat koreksi kesalahan yang tepat (L, M, Q, H)',
        paragraphs: [
          'Kode QR menyematkan blok koreksi kesalahan Reed-Solomon agar pola tetap terbaca walau tergores, terlipat, atau sedikit kotor. Makin tinggi tingkat koreksinya, makin rapat modul kotak di dalamnya.',
          'Level M (pemulihan 15%) adalah titik seimbang untuk layar digital, faktur, dan kartu nama. Pilih Q (25%) atau H (30%) untuk stiker luar ruang, kemasan berlipat, atau label yang sering tergesek.',
        ],
        bullets: [
          'Level L (7%): Pola paling lega saat menyandikan URL panjang di bidang sempit.',
          'Level M (15%): Pilihan default ideal untuk menu, presentasi, dan situs web.',
          'Level Q (25%) & H (30%): Terbaik untuk poster luar ruang dan label pengiriman.',
        ],
      },
      {
        id: 'contrast-and-quiet-zone',
        heading: 'Mengapa kontras dan zona aman putih lebih penting daripada warna',
        paragraphs: [
          'Fokus otomatis kamera bergantung pada perbedaan kecerahan yang tegas antara modul gelap dan kanvas terang. Warna biru dongker tua (#0F172A) atau hitam di atas putih bersih (#FFFFFF) memastikan pemindaian cepat.',
          'Jangan pernah memotong bingkai kosong di sekeliling QR: pemindai butuh margin bersih selebar 2 hingga 4 modul untuk mengenali tiga kotak penentu sudut di antara teks atau foto.',
        ],
        tip: 'Pada materi cetak genggam gunakan ukuran minimal 2 × 2 cm dan uji pindai di cahaya ruangan redup memakai dua ponsel berbeda sebelum mencetak massal.',
      },
      {
        id: 'png-vs-svg-export',
        heading: 'Kapan mengunduh PNG vs SVG untuk cetak dan web',
        paragraphs: [
          'File vektor SVG dapat diperbesar ke ukuran spanduk maupun brosur PDF tanpa garis tepi kabur pada DPI berapa pun. PNG paling cocok untuk buletin email, slide presentasi, aplikasi pesan, dan CMS yang membatasi SVG.',
          'Saat mengekspor PNG untuk brosur cetak, pilih 768×768 px atau 1024×1024 px alih-alih memperbesar gambar 256 px yang akan terlihat buram.',
        ],
      },
      {
        id: 'payload-hygiene',
        heading: 'Menjaga tautan URL dan data Wi-Fi tetap ringkas',
        paragraphs: [
          'Teks yang lebih pendek menghasilkan kotak matriks lebih besar dan cepat terbaca dari jarak lebih jauh. Hapus parameter pelacakan UTM yang tidak perlu sebelum menyandikan tautan, lalu pastikan nama SSID dan enkripsi Wi-Fi sudah benar (`WIFI:T:WPA;S:Jaringan;P:Sandi;;`).',
        ],
      },
    ],
    faqs: [
      {
        q: 'Berapa ukuran cetak fisik minimum agar kode QR andal dipindai?',
        a: 'Untuk kartu nama dan selebaran genggam, jaga ukuran cetak minimal 2 × 2 cm dan perbesar secara proporsional seiring bertambahnya jarak pindai.',
      },
      {
        q: 'Apakah kode QR dari Adawati memiliki masa berlaku?',
        a: 'Tidak. Kode QR statis menyematkan teks atau tautan tujuan langsung ke dalam pola tanpa tautan pengalihan perantara.',
      },
    ],
  },
  {
    topicId: 'browser-image-compression',
    slug: 'browser-image-compression',
    toolId: 'image-compressor',
    relatedTools: ['qr-generator', 'unit-converter'],
    relatedTopics: ['qr-code-design-printing', 'unit-conversion-precision'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-16',
    readingTimeMinutes: 5,
    title: 'Perbandingan WebP, JPEG, dan PNG: Kompres Gambar Lokal Tanpa Mengurangi Ketajaman',
    seoTitle: 'Panduan Kompresi Gambar Lokal: WebP vs JPEG | Adawati',
    seoDescription:
      'Perkecil ukuran foto langsung di browser dengan mengatur lebar maksimum, format terbaik, dan kualitas tanpa mengunggah file pribadi ke server.',
    summary:
      'Pahami bagaimana pengaturan lebar piksel, pemilihan format (WebP, JPEG, PNG), dan kualitas 75%–85% memangkas ukuran gambar drastis sambil menjaga detail tajam.',
    keyTakeaways: [
      'Mengecilkan lebar foto kamera 4000 px menjadi 1600 px sering menghemat byte lebih banyak dibanding menurunkan kualitas secara ekstrem.',
      'Pilih WebP untuk halaman web modern, JPEG untuk kompatibilitas foto luas, dan PNG hanya jika butuh transparansi tajam.',
      'Penyandian HTML5 Canvas lokal menjaga dokumen pribadi tetap di perangkat sekaligus membersihkan metadata EXIF.',
    ],
    sections: [
      {
        id: 'why-dimensions-come-first',
        heading: 'Mengapa dimensi piksel memengaruhi ukuran jauh lebih besar dari kualitas',
        paragraphs: [
          'Kamera ponsel modern memotret hingga 4000 × 3000 px atau lebih, padahal artikel blog, kartu produk toko daring, dan lampiran email lazimnya tampil di lebar 800 px hingga 1600 px. Menggandakan lebar dan tinggi membuat jumlah piksel naik empat kali lipat.',
          'Batasi terlebih dahulu lebar maksimum sesuai wadah tata letak lalu pertahankan kualitas di kisaran 78%–85% untuk memangkas bobot file 70% hingga 90% secara mulus.',
        ],
      },
      {
        id: 'webp-jpeg-png-guide',
        heading: 'Memilih format WebP, JPEG, atau PNG dengan tepat',
        paragraphs: [
          'Memakai PNG untuk foto pemandangan yang kaya detail menghasilkan file sangat besar karena kompresi lossless mempertahankan setiap butiran sensor kamera.',
        ],
        bullets: [
          'WebP: Format web serbaguna terbaik, biasanya 25%–35% lebih ringkas daripada JPEG dengan ketajaman setara dan mendukung transparansi.',
          'JPEG: Kompatibilitas universal di aplikasi email lama, portal pendaftaran pemerintah, dan dokumen PDF.',
          'PNG: Cocok untuk tangkapan layar antarmuka, diagram tajam, logo, dan gambar berlatar transparan.',
        ],
      },
      {
        id: 'visual-quality-sweet-spots',
        heading: 'Menemukan titik kualitas visual terbaik (75%–85%)',
        paragraphs: [
          'Di rentang 75% sampai 85%, penyandi membuang derau frekuensi tinggi yang nyaris tak terlihat mata sambil mempertahankan ketajaman huruf dan warna kulit. Di bawah 60%, artefak kotak mulai tampak di sekitar tepi kontras.',
          'Selalu bandingkan ukuran akhir terhadap file asli: bila PNG yang sudah optimal membesar setelah disandi ulang, ubah keluaran ke WebP atau perkecil lebar maksimum.',
        ],
        tip: 'Untuk katalog produk dan galeri portofolio, ekspor ke WebP pada kualitas 80% dengan lebar maksimal 1600 px agar muatan halaman cepat dan tajam.',
      },
      {
        id: 'client-side-privacy',
        heading: 'Mengapa kompresi Canvas di browser melindungi dokumen sensitif',
        paragraphs: [
          'Banyak kompresor daring mengunggah pindaian KTP, faktur, atau draf kontrak ke server jarak jauh. Adawati menggambar ulang dan menyandikan gambar hanya di dalam memori perangkat lewat HTML5 Canvas serta menghapus koordinat GPS EXIF otomatis.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Mengapa mengompres PNG berukuran kecil kadang hanya menghemat sekitar 0%?',
        a: 'Penyandi PNG bersifat lossless sehingga tidak bisa membuang detail piksel foto. Mengubah format hasil ke WebP atau JPEG biasanya langsung memangkas ukuran secara signifikan.',
      },
      {
        q: 'Apakah data lokasi EXIF kamera terhapus saat kompresi?',
        a: 'Ya. Penyandian ulang piksel di atas HTML5 Canvas menghasilkan file gambar baru tanpa koordinat GPS atau nomor seri kamera.',
      },
    ],
  },
  {
    topicId: 'password-entropy-security',
    slug: 'password-entropy-security',
    toolId: 'password-generator',
    relatedTools: ['temp-mail', 'word-counter'],
    relatedTopics: ['disposable-email-privacy', 'writing-readability-word-count'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-16',
    readingTimeMinutes: 5,
    title: 'Memahami Entropi Kata Sandi: Mengapa Panjang Mengalahkan Pola Tertebak',
    seoTitle: 'Panduan Keamanan & Entropi Kata Sandi | Adawati',
    seoDescription:
      'Pahami hitungan entropi dalam bit, peran keacakan Web Crypto di browser, dan kebiasaan aman mengelola sandi unik untuk setiap akun.',
    summary:
      'Bagaimana jumlah variasi karakter dan panjang sandi membentuk bit entropi kriptografis, mengapa substitusi manual mudah ditebak, dan praktik aman harian.',
    keyTakeaways: [
      'Menambah 4 karakter acak memperluas ruang tebakan jauh lebih cepat daripada mengganti "a" dengan "@".',
      'Gunakan keacakan kriptografis (`crypto.getRandomValues`), bukan fungsi acak matematika biasa.',
      'Pakai kata sandi unik untuk setiap layanan—jangan mendaur ulang sandi walau hanya mengganti akhiran angka.',
    ],
    sections: [
      {
        id: 'what-is-entropy',
        heading: 'Apa yang sebenarnya diukur oleh entropi kata sandi',
        paragraphs: [
          'Entropi mengukur tingkat ketidakpastian dalam satuan bit berdasarkan ukuran himpunan karakter dan panjang sandi: `panjang × log2(ukuranHimpunan)`. Setiap tambahan satu bit menggandakan rata-rata tebakan yang harus dicoba serangan brute-force luring.',
          'Kata sandi acak 16 karakter berisi huruf besar, huruf kecil, angka, dan simbol menghasilkan lebih dari 100 bit entropi—melampaui batas praktis peretasan otomatis modern.',
        ],
        bullets: [
          'Di bawah 45 bit: Rentan terhadap tebakan cepat secara luring.',
          '45–64 bit: Memadai hanya untuk akun lokal berisiko rendah.',
          '65+ bit: Perlindungan kuat untuk email, perbankan, cadangan cloud, dan panel admin.',
        ],
      },
      {
        id: 'length-vs-predictable-substitutions',
        heading: 'Mengapa pola seperti "P@ssw0rd2026!" gagal melawan aturan peretasan modern',
        paragraphs: [
          'Kebiasaan manusia sangat terpola: memakai huruf kapital di awal, mengganti "E" dengan "3", lalu menempelkan tahun di akhir. Perangkat lunak penguji sandi menjalankan aturan substitusi populer tersebut hanya dalam hitungan detik.',
          'Ketahanan sejati hadir dari keacakan merata dipadukan panjang minimal 14 hingga 16 karakter.',
        ],
      },
      {
        id: 'web-crypto-randomness',
        heading: 'Peran penting Web Crypto (`crypto.getRandomValues`) di perangkat',
        paragraphs: [
          'Fungsi `Math.random()` standar dibuat untuk animasi, bukan keamanan. Adawati memakai `window.crypto.getRandomValues` dengan pengambilan sampel tanpa bias sehingga setiap karakter berpeluang sama dan tidak pernah melewati internet.',
        ],
        tip: 'Aktifkan opsi "Kecualikan karakter mirip" (`0/O`, `1/l/I`) saat membuat sandi yang harus diketik manual ke Smart TV atau ponsel.',
      },
      {
        id: 'password-hygiene-workflow',
        heading: 'Aturan praktis melindungi seluruh akun penting harian',
        paragraphs: [
          'Sandi 24 karakter sekalipun akan runtuh jika dipakai ulang di situs lain yang mengalami kebocoran data. Simpan sandi berbeda di pengelola kata sandi tepercaya, aktifkan autentikasi dua faktor (2FA), dan simpan kode cadangan secara luring.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Apakah Adawati menyimpan atau mengirim kata sandi yang dibuat?',
        a: 'Tidak. Pembuatan berjalan murni di memori perangkat Anda, dan riwayat sesi hilang seketika saat dibersihkan atau tab dimuat ulang.',
      },
      {
        q: 'Apakah simbol khusus harus selalu diaktifkan?',
        a: 'Aktifkan simbol bila situs mendukungnya. Jika formulir lama menolak tanda baca, naikkan panjang menjadi 18–20 karakter alfanumerik.',
      },
    ],
  },
  {
    topicId: 'writing-readability-word-count',
    slug: 'writing-readability-word-count',
    toolId: 'word-counter',
    relatedTools: ['unit-converter', 'password-generator'],
    relatedTopics: ['unit-conversion-precision', 'password-entropy-security'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-16',
    readingTimeMinutes: 4,
    title: 'Mengelola Jumlah Kata, Batas Karakter, dan Keterbacaan Tulisan Web',
    seoTitle: 'Panduan Penghitung Kata & Keterbacaan Web | Adawati',
    seoDescription:
      'Pahami perbedaan karakter dengan dan tanpa spasi, estimasi waktu baca, serta cara menjaga kalimat tetap ringkas untuk pembaca ponsel.',
    summary:
      'Acuan editorial untuk memenuhi batas karakter SEO dan media sosial, mengatur panjang kalimat di layar ponsel, serta menghitung waktu baca maupun bicara secara akurat.',
    keyTakeaways: [
      'Jaga judul halaman di bawah 60 karakter dan deskripsi meta antara 120 hingga 160 karakter.',
      'Pisahkan hitungan karakter dengan spasi (SEO/media sosial) dan tanpa spasi (draf terjemahan atau abstrak).',
      'Pangkas kalimat terlalu panjang dan cek tabel kata paling sering muncul untuk menghindari pengulangan.',
    ],
    sections: [
      {
        id: 'chars-with-vs-without-spaces',
        heading: 'Karakter dengan spasi vs. tanpa spasi: kapan memakai masing-masing metrik',
        paragraphs: [
          'Platform sosial, gerbang SMS, dan kolom meta SEO menghitung setiap spasi serta tanda baca ke dalam batas maksimal. Sebaliknya, ringkasan akademik dan tarif terjemahan sering mengacu pada jumlah kata atau karakter tanpa spasi.',
          'Memantau kedua angka sekaligus membantu penyunting menyesuaikan tulisan tanpa memotong makna di menit terakhir.',
        ],
        bullets: [
          'Judul SEO: 50–60 karakter termasuk spasi.',
          'Deskripsi meta SEO: 120–160 karakter termasuk spasi.',
          'Kecepatan bicara presentasi normal: sekitar 130 kata per menit.',
        ],
      },
      {
        id: 'multilingual-tokenization',
        heading: 'Penghitungan akurat untuk bahasa Indonesia, Arab, dan huruf beraksen',
        paragraphs: [
          'Penghitung sederhana berbasis ASCII kerap gagal memproses tanda diakritik (`é`, `ğ`, `ñ`) atau aksara Arab sehingga memotong satu kata menjadi beberapa bagian keliru.',
          'Adawati menggunakan batas kata dan spasi berbasis Unicode agar draf enam bahasa terhitung bersih dan konsisten.',
        ],
      },
      {
        id: 'reading-time-and-pacing',
        heading: 'Memanfaatkan waktu baca dan kata tersering untuk merapikan naskah',
        paragraphs: [
          'Pembaca dewasa umumnya membaca tulisan layar sekitar 200 kata per menit. Memantau jumlah kalimat dibanding jumlah kata menyingkap paragraf padat yang melelahkan di layar ponsel.',
          'Memeriksa tabel kata tersering mempermudah mengganti kata pengisi berulang dengan pilihan kata kerja yang lebih tegas.',
        ],
        tip: 'Targetkan rata-rata 15 hingga 22 kata per kalimat dalam panduan praktis agar tetap ringan dibaca di ponsel.',
      },
    ],
    faqs: [
      {
        q: 'Mengapa dua aplikasi pengolah kata kadang selisih 1 atau 2 kata?',
        a: 'Tiap program memperlakukan kata berhubung tanda hubung, angka berdiri sendiri, dan tanda pisah secara berbeda. Pemisahan kata Unicode berbasis spasi memberi patokan paling konsisten di web.',
      },
      {
        q: 'Apakah teks yang saya tempel disimpan di server?',
        a: 'Tidak. Seluruh analisis teks berjalan langsung di dalam tab browser Anda tanpa permintaan ke server.',
      },
    ],
  },
  {
    topicId: 'unit-conversion-precision',
    slug: 'unit-conversion-precision',
    toolId: 'unit-converter',
    relatedTools: ['image-compressor', 'word-counter'],
    relatedTopics: ['browser-image-compression', 'writing-readability-word-count'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-16',
    readingTimeMinutes: 4,
    title: 'Menghindari Kesalahan Konversi antara Metrik, Imperial, dan Data Biner',
    seoTitle: 'Panduan Presisi Konversi Satuan & Data | Adawati',
    seoDescription:
      'Pahami perbedaan GB dan GiB, faktor konversi metrik serta imperial yang presisi, dan rumus pergeseran nol pada skala suhu.',
    summary:
      'Pelajari mengapa skala suhu butuh rumus offset, perbedaan kapasitas GB desimal vs. GiB biner, dan cara faktor dasar SI mencegah kesalahan pembulatan.',
    keyTakeaways: [
      'Selalu konversi lewat satu satuan dasar presisi tinggi (meter, kilogram, Kelvin) alih-alih merangkai angka pembulatan.',
      'Produsen media simpan memasarkan GB desimal (10^9 byte), sedangkan sistem operasi sering menampilkan GiB biner (2^30 byte).',
      'Skala suhu tidak berbagi titik nol yang sama sehingga perkalian saja tanpa offset akan keliru.',
    ],
    sections: [
      {
        id: 'metric-imperial-exact-factors',
        heading: 'Memakai definisi konversi internasional resmi',
        paragraphs: [
          'Satuan imperial modern secara hukum ditetapkan langsung terhadap standar SI: 1 inci sama dengan tepat 25,4 milimeter, dan 1 pon avoirdupois sama dengan tepat 0,45359237 kilogram. Pintasan seperti "kali 1,6 untuk mil ke km" memicu selisih besar pada hitungan teknik.',
          'Adawati mengikat tiap kategori ke satu satuan dasar SI kanonik sebelum menskalakan ke satuan tujuan agar hasil tetap simetris saat ditukar.',
        ],
      },
      {
        id: 'binary-vs-decimal-storage',
        heading: 'Mengapa diska 500 GB terbaca ~465 GiB di komputer Anda',
        paragraphs: [
          'Produsen SSD dan kartu memori melabeli kapasitas memakai kelipatan basis-10 SI (`1 GB = 1.000.000.000 byte`), sementara sistem operasi secara historis menghitung dalam pangkat basis-2 (`1 GiB = 1.073.741.824 byte`).',
          'Mengonversi nilai di kategori Data langsung memperjelas batas unggah, kuota cloud, dan kapasitas nyata diska.',
        ],
        bullets: [
          '1 Kilobyte (KB) = 1.000 byte vs 1 Kibibyte (KiB) = 1.024 byte.',
          '1 Gigabyte (GB) = 1.000³ byte vs 1 Gibibyte (GiB) = 1.024³ byte (~7,4% lebih besar).',
          'Bedakan Mbps (megabit per detik) dari MB/s (megabyte per detik: bagi Mbps dengan 8).',
        ],
      },
      {
        id: 'temperature-offsets',
        heading: 'Mengapa skala suhu tidak bisa dikalikan secara langsung',
        paragraphs: [
          'Nol meter sama dengan nol kaki, tetapi 0 °C (titik beku air) setara dengan 32 °F dan 273,15 K. Karena itu mengubah 20 °C ke Fahrenheit membutuhkan perkalian 9/5 lalu ditambah 32 (68 °F).',
          'Kedua skala bertemu di titik tepat −40 °C = −40 °F.',
        ],
        tip: 'Tekan tombol tukar satuan di Konverter Satuan kapan saja Anda ingin memeriksa ulang ukuran dapur, laboratorium, atau pengiriman secara terbalik.',
      },
    ],
    faqs: [
      {
        q: 'Standar galon apa yang dipakai konverter volume?',
        a: 'Alat ini menggunakan standar galon cair Amerika Serikat (3,785411784 liter) bersama liter, mililiter, dan cangkir.',
      },
      {
        q: 'Berapa banyak angka desimal yang dipertahankan?',
        a: 'Perhitungan internal berjalan pada floating point presisi ganda dan diformat bersih hingga 7 angka signifikan di belakang koma tanpa nol berlebih.',
      },
    ],
  },
];
