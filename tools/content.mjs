// Isi situs Manggazine. Ubah teks di file ini lalu jalankan: node tools/build.mjs
// Semua berita, nama penulis, dan agenda di bawah adalah konten contoh.

export const SITUS = {
  nama: "Manggazine",
  tagline: "Fringe voices sustaining resistance",
  deskripsi:
    "MANGG(A) ZINE / Manggazine adalah kolektif zine dan media warga dari Indramayu: kabar kota, budaya, literasi, pesisir, dan suara pinggir yang menolak diam.",
  ig: "https://www.instagram.com/manggazine_/",
  igHandle: "@manggazine_",
  email: "redaksi@manggazine.example", // ganti dengan email resmi redaksi
  base: "https://manggazine.example", // ganti dengan domain saat situs dipublikasikan
};

export const KATEGORI = [
  {
    id: "kota",
    label: "Kota",
    desc: "Denyut harian Indramayu: layanan publik, ruang kota, dan kebijakan yang terasa sampai ke kampung.",
  },
  {
    id: "budaya",
    label: "Budaya",
    desc: "Topeng, tradisi, musik, dan ekspresi warga Kota Mangga yang terus dirawat.",
  },
  {
    id: "musik",
    label: "Musik",
    desc: "Skena musik Indramayu: musisi, band, komunitas, album, lagu, konser, dan ulasan gigs.",
  },
  {
    id: "literasi",
    label: "Literasi",
    desc: "Zine, lapak buku, perpustakaan kampung, dan gerakan membaca di pinggiran.",
  },
  {
    id: "ekonomi",
    label: "Ekonomi",
    desc: "Mangga, pasar, UMKM, dan cara warga bertahan di tengah perubahan.",
  },
  {
    id: "pesisir",
    label: "Pesisir",
    desc: "Catatan dari garis pantai: nelayan, tambak, abrasi, dan hidup yang bergantung pada laut.",
  },
  {
    id: "opini",
    label: "Opini",
    desc: "Suara warga, esai, dan refleksi yang menolak diam.",
  },
];

const REDAKSI = { penulis: "Redaksi Manggazine", peran: "Tim redaksi kolektif" };

export const ARTIKEL = [
  {
    slug: "musim-panen-di-kota-mangga",
    judul: "Musim Panen di Kota Mangga: Harapan yang Ditakar dari Harga",
    ringkasan:
      "Di kebun-kebun Indramayu, panen selalu datang dengan dua wajah: syukur atas buah yang matang, dan cemas menunggu harga yang belum tentu berpihak.",
    kategori: "ekonomi",
    ...REDAKSI,
    tanggal: "2026-12-20",
    baca: 6,
    gambar: "assets/img/og-mangga.jpg",
    gambarAlt:
      "Ilustrasi kebun mangga saat senja dengan buah matang bergelantungan dan keranjang penuh mangga",
    unggulan: "utama",
    tags: ["mangga", "petani", "Indramayu", "panen"],
    isi: [
      {
        p: "Ketika musim panen tiba, kebun-kebun di Indramayu berubah menjadi ruang kerja yang hidup. Pagi belum sepenuhnya terang, tetapi para petani sudah berjalan menuju pohon-pohon yang buahnya mulai menguning. Keranjang demi keranjang diisi mangga, lalu diangkut dengan pikulan atau motor ke tepi jalan untuk ditimbang.",
      },
      {
        p: "Mangga bagi warga Kota Mangga bukan sekadar komoditas. Ia bagian dari cara orang mengenal musim, menghitung waktu, dan menjaga hubungan dengan tetangga. Tetapi di balik aroma manis yang memenuhi halaman, ada hitungan yang tidak selalu mudah.",
      },
      { h2: "Bergantung pada harga yang belum tentu berpihak" },
      {
        p: "Sebagian petani menjual hasil panen kepada pengepul yang datang langsung ke kebun. Cara ini praktis karena buah cepat terangkut, terutama saat panen raya. Namun harga sering ditentukan di ujung percakapan, setelah buah sudah terpetik dan tidak bisa dikembalikan ke pohon.",
      },
      {
        p: "Petani lain mencoba menjual sendiri lewat pasar, warung, atau pesanan tetangga. Hasilnya bisa lebih baik, asalkan ada waktu, kendaraan, dan jaringan pembeli. Karena itu, tidak sedikit keluarga membagi peran: satu mengurus kebun, satu mengurus penjualan.",
      },
      {
        q: "Buah yang matang itu rezeki. Yang bikin gelisah justru harga yang datang belakangan.",
        by: "Seorang petani mangga di Indramayu",
      },
      {
        p: "Musim panen selalu membawa harapan baru. Namun para petani tahu, panen yang baik perlu ditemani harga yang adil, akses pasar yang lebih terbuka, dan generasi muda yang masih mau merawat kebun.",
      },
    ],
  },
  {
    slug: "merawat-suara-pinggir-lewat-zine",
    judul: "Merawat Suara Pinggir Lewat Zine yang Difotokopi",
    ringkasan:
      "Ketika media arus utama sibuk mengejar klik, zine tetap setia pada cara lama: ditulis pelan-pelan, difotokopi, lalu dipinjamkan dari tangan ke tangan.",
    kategori: "literasi",
    ...REDAKSI,
    tanggal: "2026-12-19",
    baca: 5,
    gambar: "assets/img/og-zine.jpg",
    gambarAlt:
      "Ilustrasi meja kerja zine dengan mesin fotokopi, gunting, lem, dan tumpukan zine berwarna cerah",
    unggulan: "pilihan",
    tags: ["zine", "literasi", "DIY", "kolektif"],
    isi: [
      {
        p: "Di sebuah meja panjang, tumpukan kertas, gunting, lem, dan mesin fotokopi tua menjadi pemandangan yang akrab. Dari tempat sederhana itulah zine lahir: tulisan yang disusun sendiri, dicetak dalam jumlah terbatas, lalu dibagikan tanpa menunggu persetujuan siapa pun.",
      },
      {
        p: "Bagi Manggazine, zine adalah cara paling jujur untuk menyuarakan hal-hal yang jarang masuk ruang berita. Cerita tentang kampung, kenangan pada pasar, keluhan soal jalan rusak, hingga puisi yang ditulis di malam panjang.",
      },
      {
        q: "Zine tidak butuh kantor megah. Ia hanya butuh keberanian untuk menulis dan tangan-tangan yang mau menyebarkannya.",
        by: "Catatan redaksi Manggazine",
      },
      { h2: "Ruang yang tak menunggu izin" },
      {
        p: "Menerbitkan zine memang tidak menghasilkan banyak uang. Namun tradisi ini mengajarkan bahwa pengetahuan bisa diproduksi bersama. Satu orang menulis, yang lain mengilustrasikan, yang lain lagi memotong dan menjilid. Semua kebagian peran.",
      },
      {
        p: "Dari zine, banyak hal tumbuh: diskusi kecil di teras rumah, kelas menulis dadakan, sampai jaringan pertemanan lintas kota. Semangatnya sederhana, yakni memastikan suara pinggir tetap punya tempat untuk didengar.",
      },
    ],
  },
  {
    slug: "topeng-yang-tak-pernah-diam",
    judul: "Topeng yang Tak Pernah Diam",
    ringkasan:
      "Seni topeng Indramayu hidup bukan karena disimpan di lemari kaca, melainkan karena terus dipentaskan, diwariskan, dan dipertanyakan ulang.",
    kategori: "budaya",
    ...REDAKSI,
    tanggal: "2026-12-17",
    baca: 5,
    gambar: "assets/img/og-topeng.jpg",
    gambarAlt: "Ilustrasi penari topeng tradisional Indramayu di atas panggung",
    unggulan: "pilihan",
    tags: ["topeng", "seni", "budaya", "Indramayu"],
    isi: [
      {
        p: "Musik pengiring mulai terdengar, tubuh penari bergerak pelan, dan topeng yang menutup wajah seolah mengambil alih cerita. Di Indramayu, topeng bukan benda mati yang dipajang. Ia hidup dalam gerak, iringan, dan ingatan penontonnya.",
      },
      {
        p: "Setiap topeng punya watak. Ada yang lucu dan genit, ada yang gagah, ada pula yang bijak. Penari dituntut memahami karakter itu, bukan hanya menghafal gerakan. Di situlah seni topeng menjadi pelajaran tentang membaca manusia.",
      },
      { h2: "Dari panggung ke halaman sekolah" },
      {
        p: "Dahulu, topeng sering tampil di acara hajatan, pasar malam, atau panggung desa. Kini ruangnya bertambah: sanggar, sekolah, dan festival. Para pelaku seni membuka kelas untuk anak-anak agar tradisi ini tidak berhenti di satu generasi.",
      },
      {
        q: "Topeng itu wajah kita sendiri. Kalau berhenti dipentaskan, ia cuma jadi hiasan.",
        by: "Seorang pengajar seni topeng",
      },
      {
        p: "Tantangannya tetap ada: regenerasi penari, biaya latihan, dan perhatian publik. Namun selama masih ada panggung sederhana dan anak-anak yang mau belajar, topeng Indramayu akan terus bergerak.",
      },
    ],
  },
  {
    slug: "garis-pantai-yang-terus-mundur",
    judul: "Garis Pantai yang Terus Mundur",
    ringkasan:
      "Bagi nelayan di pesisir Indramayu, abrasi bukan sekadar berita lingkungan. Ia menggerus halaman rumah, dermaga, dan ingatan tentang kampung yang dulu berdiri di tepi air.",
    kategori: "pesisir",
    ...REDAKSI,
    tanggal: "2026-12-18",
    baca: 6,
    gambar: "assets/img/og-pesisir.jpg",
    gambarAlt:
      "Ilustrasi perahu nelayan berlayar di pantai utara Indramayu saat matahari terbit",
    unggulan: null,
    tags: ["pesisir", "abrasi", "nelayan", "lingkungan"],
    isi: [
      {
        p: "Dulu, deretan pohon kelapa dan halaman rumah berdiri di antara jalan kampung dan garis air. Sekarang, jarak itu makin sempit. Setiap kali gelombang besar datang, warga pesisir Indramayu harus kembali menghitung apa saja yang hilang.",
      },
      {
        p: "Abrasi berjalan pelan, tetapi akibatnya terasa setiap tahun. Tanah pekarangan tergerus, pagar roboh, dan sebagian sumur berubah menjadi air asin. Keluarga-keluarga terpaksa menimbun halaman atau memindahkan bangunan ke tempat yang lebih tinggi.",
      },
      { h2: "Rumah yang berpindah" },
      {
        p: "Di beberapa desa, warga bergotong royong menanam mangrove dan memasang pemecah ombak sederhana dari bambu. Hasilnya belum sepenuhnya menghentikan abrasi, tetapi setidaknya memberi waktu bagi tanah untuk bernapas.",
      },
      {
        q: "Kami tidak sedang melawan laut. Kami cuma ingin punya tempat untuk pulang setelah melaut.",
        by: "Seorang nelayan pesisir Indramayu",
      },
      {
        p: "Persoalan pesisir tidak bisa diselesaikan hanya dengan satu program. Ia membutuhkan kebijakan tata ruang yang berpihak pada warga, pendampingan jangka panjang, dan cara pandang yang menempatkan laut serta darat sebagai satu kesatuan.",
      },
    ],
  },
  {
    slug: "lapak-buku-keliling",
    judul: "Lapak Buku Keliling: Membaca di Ruang yang Tak Terduga",
    ringkasan:
      "Tikar dibentangkan di pinggir alun-alun, buku-buku ditata rapi, dan siapa pun boleh singgah. Di lapak-lapak inilah literasi menemukan bentuknya yang paling jujur.",
    kategori: "literasi",
    ...REDAKSI,
    tanggal: "2026-12-16",
    baca: 5,
    gambar: "assets/img/og-lapakbuku.jpg",
    gambarAlt: "Ilustrasi lapak buku di bawah tenda dengan anak-anak yang membaca bersama",
    unggulan: null,
    tags: ["lapak buku", "literasi", "membaca", "anak"],
    isi: [
      {
        p: "Sore belum usai ketika tikar biru dibentangkan di bawah pohon. Puluhan buku dikeluarkan dari kardus dan ditata menghadap ke atas agar judulnya mudah terlihat. Anak-anak yang tadinya berlarian mulai berhenti, mendekat, lalu duduk bersila.",
      },
      {
        p: "Lapak buku keliling bukan perpustakaan dengan rak tinggi dan aturan ketat. Di sini buku boleh dipilih bebas, dibaca sambil tengkurap, atau sekadar dibalik-balik halamannya. Tidak ada yang dituntut untuk selesai membaca.",
      },
      { h2: "Perpustakaan tanpa dinding" },
      {
        p: "Para pengelolanya percaya, minat baca tumbuh ketika buku hadir dekat dengan keseharian. Karena itu lapak dibuka di alun-alun, dekat pasar, halaman sekolah, atau sudut kampung yang ramai dilalui orang.",
      },
      {
        q: "Kami tidak ingin memaksa anak-anak mencintai buku. Kami hanya ingin buku ada lebih dekat dari gawai mereka.",
        by: "Pengelola lapak buku",
      },
      {
        p: "Dari lapak sederhana ini, banyak hal tumbuh: kebiasaan membaca bersama, donasi buku dari warga, sampai kelas menulis kecil-kecilan. Literasi, pada akhirnya, memang paling hidup ketika ia turun ke jalan.",
      },
    ],
  },
  {
    slug: "umkm-tetap-hidup",
    judul: "UMKM yang Bertahan dengan Cara Sendiri",
    ringkasan:
      "Dari warung kopi sampai bengkel kecil, pelaku usaha di Indramayu belajar satu hal yang sama: bertahan berarti saling menopang.",
    kategori: "ekonomi",
    ...REDAKSI,
    tanggal: "2026-12-15",
    baca: 6,
    gambar: "assets/img/og-umkm.jpg",
    gambarAlt:
      "Ilustrasi perempuan wirausaha melayani pembayaran digital di warung rumahan",
    unggulan: null,
    tags: ["UMKM", "warung", "ekonomi", "wirausaha"],
    isi: [
      {
        p: "Di depan warungnya, seorang ibu menempelkan kode pembayaran digital di samping etalase. Pembeli bisa membayar dengan uang tunai atau pindai kode. Perubahan kecil itu ternyata membantunya tetap dilirik pelanggan muda.",
      },
      {
        p: "Pelaku UMKM di Indramayu menghadapi banyak hal sekaligus: harga bahan yang naik turun, persaingan dengan toko daring, sewa tempat, dan modal yang terbatas. Namun banyak yang bertahan dengan cara yang sangat lokal.",
      },
      { h2: "Modal sosial di meja warung" },
      {
        p: "Ada yang mengandalkan pelanggan langganan, ada yang menitipkan dagangan di warung tetangga, ada pula yang bergiliran memakai kendaraan untuk mengantar pesanan. Jaringan pertemanan sering menjadi penyelamat ketika kas sedang tipis.",
      },
      {
        q: "Kalau ada yang mau belajar, saya ajari gratis. Nanti kalau sudah bisa, kita bisa saling bantu.",
        by: "Seorang pemilik usaha kuliner rumahan",
      },
      {
        p: "Pendampingan usaha, akses pembiayaan yang masuk akal, dan ruang promosi bersama masih sangat dibutuhkan. Sebab UMKM bukan sekadar penopang ekonomi keluarga, tetapi juga penjaga denyut kampung.",
      },
    ],
  },
  {
    slug: "ruang-belajar-yang-setara",
    judul: "Ruang Belajar yang Setara untuk Anak Pinggiran",
    ringkasan:
      "Jarak, biaya, dan akses masih menentukan siapa yang bisa duduk di ruang kelas. Di beberapa pelosok, warga dan guru memilih bergerak sendiri.",
    kategori: "kota",
    ...REDAKSI,
    tanggal: "2026-12-14",
    baca: 6,
    gambar: "assets/img/og-sekolah.jpg",
    gambarAlt:
      "Ilustrasi anak-anak berseragam merah putih berangkat sekolah melewati sawah dan kebun mangga",
    unggulan: null,
    tags: ["pendidikan", "sekolah", "anak", "Indramayu"],
    isi: [
      {
        p: "Pagi di Indramayu kadang dimulai jauh sebelum pelajaran pertama. Anak-anak berjalan kaki menyusuri pematang sawah, menumpang sepeda motor tetangga, atau menunggu angkutan yang datangnya belum tentu tepat waktu.",
      },
      {
        p: "Bagi keluarga di pinggiran, sekolah bukan hanya soal biaya. Ada jarak yang harus ditempuh, seragam yang harus disiapkan, dan waktu yang harus dibagi dengan membantu orang tua. Semua itu menentukan apakah seorang anak bisa bertahan di bangku kelas.",
      },
      { h2: "Belajar di luar kelas" },
      {
        p: "Menjawab persoalan itu, sejumlah guru dan relawan membuka kelas tambahan di balai desa, rumah warga, atau halaman masjid. Materinya bermacam-macam, dari membaca dan berhitung sampai mengenal lingkungan sekitar.",
      },
      {
        q: "Anak-anak tidak kekurangan kemampuan. Yang sering kurang adalah kesempatan dan tempat yang aman untuk belajar.",
        by: "Seorang guru di Indramayu",
      },
      {
        p: "Kesetaraan pendidikan tidak selesai dengan menambah bangunan sekolah. Ia juga soal transportasi, gizi, pendampingan orang tua, dan guru yang betah mengajar di daerah. Pekerjaan panjang yang perlu dirawat bersama.",
      },
    ],
  },
  {
    slug: "pajak-digital-dan-pedagang-kecil",
    judul: "Pajak Digital dan Pedagang Kecil: Apa yang Perlu Kita Tahu",
    ringkasan:
      "Aturan pajak terus mengikuti cara kita bertransaksi. Bagi pedagang kecil, yang paling penting bukan sekadar tahu aturannya, tapi paham hak dan kewajibannya.",
    kategori: "ekonomi",
    ...REDAKSI,
    tanggal: "2026-12-13",
    baca: 6,
    gambar: "assets/img/og-pajakdigital.jpg",
    gambarAlt:
      "Ilustrasi pelaporan pajak lewat ponsel dengan dokumen, perisai, dan koin",
    unggulan: null,
    tags: ["pajak", "ekonomi digital", "UMKM", "literasi digital"],
    isi: [
      {
        p: "Semakin banyak transaksi jual beli berpindah ke layanan digital, mulai dari dompet elektronik, marketplace, hingga pembayaran lewat kode QR. Perubahan ini membuat pembukuan usaha kecil jadi lebih tercatat, sekaligus memunculkan pertanyaan baru soal pajak.",
      },
      {
        p: "Bagi pedagang kecil, istilah pajak digital sering terdengar rumit. Padahal prinsip dasarnya sederhana: setiap penghasilan yang memenuhi ketentuan memiliki kewajiban, dan setiap wajib pajak memiliki hak yang dilindungi.",
      },
      { h2: "Apa itu pajak digital?" },
      {
        p: "Secara umum, pajak digital merujuk pada pemajakan atas transaksi atau layanan yang dilakukan melalui sistem elektronik. Pemerintah juga telah mengatur pemungutan pajak pertambahan nilai atas barang dan jasa digital tertentu.",
      },
      {
        ul: [
          "Catat pemasukan dan pengeluaran usaha, sekecil apa pun, agar mudah dihitung.",
          "Pisahkan rekening atau dompet digital pribadi dan usaha bila memungkinkan.",
          "Tanyakan langsung ke kantor pajak terdekat atau layanan resmi bila ada aturan yang belum jelas.",
        ],
      },
      {
        q: "Pajak yang baik lahir dari pemahaman, bukan dari rasa takut. Karena itu literasi pajak harus sampai ke pasar dan warung.",
        by: "Catatan redaksi Manggazine",
      },
      {
        p: "Artikel ini bersifat pengantar dan bukan nasihat hukum. Untuk perhitungan dan kewajiban spesifik, konsultasikan dengan petugas pajak resmi atau konsultan pajak.",
      },
    ],
  },
  {
    slug: "september-hitam-merawat-ingatan",
    judul: "September Hitam: Merawat Ingatan, Menolak Lupa",
    ringkasan:
      "Daftar pelanggaran hak asasi manusia di bulan September tidak pernah selesai. Mengingatnya adalah cara paling sederhana untuk berkata: kita masih punya nurani.",
    kategori: "opini",
    ...REDAKSI,
    tanggal: "2026-12-12",
    baca: 5,
    gambar: null,
    coverWord: "MERAWAT INGATAN",
    unggulan: null,
    tags: ["September Hitam", "HAM", "opini", "ingatan"],
    isi: [
      {
        p: "Bulan September selalu datang membawa dua hal sekaligus: pergantian musim dan daftar nama yang tidak boleh dilupakan. Dalam sejarah Indonesia, September kerap menjadi bulan kelam bagi penegakan hak asasi manusia.",
      },
      {
        p: "Ada peristiwa 30 September 1965 yang membuka luka panjang bagi bangsa ini. Ada Tragedi Tanjung Priok pada 12 September 1984. Ada Tragedi Semanggi II pada 24 September 1999. Ada pula penembakan aktivis hak asasi manusia Munir Said Thalib pada 7 September 2004, dan tewasnya Salim Kancil, petani penolak tambang pasir di Lumajang, pada 26 September 2015.",
      },
      {
        q: "Mengingat bukan berarti terjebak di masa lalu. Mengingat adalah syarat agar keadilan punya kesempatan untuk datang.",
        by: "Catatan redaksi Manggazine",
      },
      {
        p: "Di Indramayu, semangat itu pernah dirawat lewat aksi simbolik mahasiswa di Tugu Perjuangan Indramayu. Mereka berkumpul, membaca, dan menegaskan bahwa generasi muda menolak melupakan pelanggaran hak asasi manusia serta penyalahgunaan kekuasaan.",
      },
      {
        p: "Merawat ingatan tidak harus selalu dengan aksi besar. Menulis, berdiskusi, membaca ulang sejarah, dan menolak cerita palsu sudah termasuk perlawanan. September Hitam adalah undangan untuk tetap jujur pada masa lalu, demi masa depan yang lebih adil.",
      },
    ],
  },
  {
    slug: "surat-dari-kota-mangga-pulang",
    judul: "Surat dari Kota Mangga: Tentang Pulang dan Ditinggalkan",
    ringkasan:
      "Setiap kali kereta berhenti di stasiun kecil, ada yang turun membawa rindu dan ada yang berangkat membawa harapan. Indramayu selalu punya dua cerita itu.",
    kategori: "opini",
    ...REDAKSI,
    tanggal: "2026-12-11",
    baca: 4,
    gambar: null,
    coverWord: "PULANG",
    unggulan: null,
    tags: ["opini", "pulang", "Indramayu", "esai"],
    isi: [
      {
        p: "Ada kalimat yang sering terdengar di Indramayu: nanti kalau sudah berhasil, kita pulang. Kalimat itu diucapkan di terminal, di depan pintu rumah, atau lewat pesan singkat menjelang subuh.",
      },
      {
        p: "Kota ini mengirim banyak anak mudanya merantau. Sebagian kembali dengan ilmu dan modal, sebagian lagi bertahan di tanah rantau karena keadaan. Yang tinggal pun tidak diam. Mereka merawat kampung, membuka usaha, mengajar, dan menjaga tradisi.",
      },
      {
        q: "Pulang bukan berarti kalah. Pulang adalah cara lain untuk melanjutkan perjalanan.",
        by: "Catatan redaksi Manggazine",
      },
      {
        p: "Manggazine ingin menjadi rumah bagi kedua cerita itu: mereka yang pergi dan mereka yang tinggal. Sebab Kota Mangga tidak hanya tentang buah yang manis, tetapi juga tentang orang-orang yang selalu punya alasan untuk kembali.",
      },
    ],
  },
  {
    slug: "melaut-di-tengah-ketidakpastian",
    judul: "Melaut di Tengah Ketidakpastian Harga",
    ringkasan:
      "Bagi nelayan kecil, satu kali melaut adalah perjudian: hasilnya belum tentu cukup menutup solar, es, dan waktu yang ditinggalkan di darat.",
    kategori: "pesisir",
    ...REDAKSI,
    tanggal: "2026-12-10",
    baca: 4,
    gambar: null,
    coverWord: "MELAUT",
    unggulan: null,
    tags: ["nelayan", "pesisir", "opini", "ekonomi"],
    isi: [
      {
        p: "Sebelum matahari terbit, dermaga sudah ramai. Nelayan menyiapkan jaring, mengecek mesin, dan menghitung bekal. Mereka tahu, laut tidak pernah menjanjikan hasil yang sama dua kali.",
      },
      {
        p: "Biaya melaut terus bergerak: bahan bakar, es, tali, dan perawatan perahu. Sementara harga ikan di tempat pelelangan bisa turun drastis saat tangkapan melimpah. Di hari lain, laut sepi dan kerugian harus ditanggung sendiri.",
      },
      {
        p: "Karena itu, banyak keluarga nelayan mencari penghasilan tambahan: membuka warung, mengolah ikan, atau bekerja serabutan saat musim angin kencang. Ketahanan mereka jarang tercatat dalam statistik, tetapi terasa di dapur rumah.",
      },
      {
        q: "Yang berat bukan cuma ombaknya. Kadang yang berat itu ketidakpastian di darat.",
        by: "Seorang nelayan pesisir Indramayu",
      },
      {
        p: "Kebijakan yang berpihak pada nelayan kecil harus dimulai dari hal mendasar: harga yang wajar, tempat pendaratan yang layak, dan perlindungan ketika cuaca buruk datang.",
      },
    ],
  },
  {
    slug: "pasar-tradisional-di-antara-toko-daring",
    judul: "Pasar Tradisional di Antara Deru Toko Daring",
    ringkasan:
      "Pedagang pasar tidak menolak perubahan. Mereka hanya berharap ada ruang yang adil untuk bertahan.",
    kategori: "ekonomi",
    ...REDAKSI,
    tanggal: "2026-12-09",
    baca: 4,
    gambar: null,
    coverWord: "PASAR",
    unggulan: null,
    tags: ["pasar", "pedagang", "ekonomi", "opini"],
    isi: [
      {
        p: "Pagi di pasar tradisional dimulai dengan suara yang khas: tawar-menawar, grobak berderit, dan tumpukan sayur yang baru dibasahi air. Pemandangan itu masih bertahan, meski perlahan berbagi pembeli dengan layar ponsel.",
      },
      {
        p: "Toko daring menawarkan kemudahan yang sulit ditandingi: barang diantar ke rumah, harga bisa dibandingkan, dan diskon datang setiap tanggal kembar. Namun pasar punya sesuatu yang tidak bisa dikirim kurir: hubungan saling percaya antara penjual dan pembeli.",
      },
      {
        q: "Pembeli di sini bisa utang dulu, bayar setelah panen. Itu tidak ada di aplikasi.",
        by: "Seorang pedagang pasar",
      },
      {
        p: "Masa depan pasar tradisional bergantung pada kemampuannya berbenah tanpa kehilangan wataknya. Perbaikan kebersihan, akses pembayaran digital, dan promosi yang melibatkan warga bisa berjalan beriringan dengan kehangatan yang sudah ada.",
      },
    ],
  },
  {
    slug: "kelas-menulis-di-kampung",
    judul: "Kelas Menulis di Kampung: Ketika Anak Berani Bercerita",
    ringkasan:
      "Di halaman rumah yang disulap jadi ruang kelas, anak-anak belajar bahwa cerita mereka layak didengar.",
    kategori: "literasi",
    ...REDAKSI,
    tanggal: "2026-12-08",
    baca: 4,
    gambar: null,
    coverWord: "MENULIS",
    unggulan: null,
    tags: ["menulis", "anak", "literasi", "kelas"],
    isi: [
      {
        p: "Setiap sore, beberapa anak berkumpul di teras rumah warga. Mereka membawa buku tulis dan pensil, kadang juga bekal camilan yang dibagi bersama. Hari itu mereka diminta menulis tentang tempat paling mereka sukai di kampung.",
      },
      {
        p: "Hasilnya beragam: ada yang menulis tentang sungai, warung bakso, pohon mangga di belakang sekolah, sampai suara kereta yang lewat tengah malam. Tidak ada yang dinilai benar atau salah. Semua tulisan dibacakan dan diberi tepuk tangan.",
      },
      {
        q: "Anak-anak tidak kekurangan cerita. Mereka hanya perlu ruang aman untuk menuliskannya.",
        by: "Pengajar kelas menulis",
      },
      {
        p: "Kelas seperti ini memang kecil dan sederhana. Namun kebiasaan menulis sejak dini bisa menjadi bekal besar: melatih keberanian berpendapat, merawat ingatan, dan menumbuhkan kepercayaan diri bahwa suara mereka berarti.",
      },
    ],
  },
  {
    slug: "festival-rakyat-dan-ruang-bertemu",
    judul: "Festival Rakyat dan Ruang untuk Saling Bertemu",
    ringkasan:
      "Panggung sederhana di lapangan desa membuktikan bahwa seni tidak perlu menunggu gedung megah untuk hidup.",
    kategori: "budaya",
    ...REDAKSI,
    tanggal: "2026-12-07",
    baca: 4,
    gambar: null,
    coverWord: "BERITA KAPE",
    unggulan: null,
    tags: ["festival", "seni", "budaya", "warga"],
    isi: [
      {
        p: "Lapangan desa berubah menjadi ruang pertunjukan. Anak-anak menari, kelompok musik memainkan lagu daerah, dan seorang bapak membacakan puisi karyanya sendiri. Panggungnya hanya terbuat dari bambu dan terpal, tetapi sorak penonton tidak kalah ramai.",
      },
      {
        p: "Festival rakyat seperti ini penting karena melibatkan warga sebagai pelaku, bukan sekadar penonton. Setiap kelompok membawa energi masing-masing, dari ibu-ibu pengajian sampai komunitas skateboard.",
      },
      {
        q: "Festival itu alasan untuk berkumpul. Setelah acara selesai, yang tersisa adalah pertemanan baru.",
        by: "Seorang panitia festival desa",
      },
      {
        p: "Merawat budaya tidak selalu berarti mempertahankan bentuk lama apa adanya. Terkadang, merawat berarti membuka ruang agar tradisi bisa bertemu dengan gagasan baru dan tetap relevan bagi warganya.",
      },
    ],
  },
  {
    slug: "kota-yang-ramah-anak-dimulai-dari-trotoar",
    judul: "Kota yang Ramah Anak Dimulai dari Trotoar",
    ringkasan:
      "Taman bermain dan ruang terbuka bukan kemewahan. Bagi anak-anak Indramayu, keduanya adalah tempat pertama mereka belajar hidup bersama.",
    kategori: "kota",
    ...REDAKSI,
    tanggal: "2026-12-06",
    baca: 4,
    gambar: null,
    coverWord: "RUANG KOTA",
    unggulan: null,
    tags: ["kota", "anak", "ruang publik", "trotoar"],
    isi: [
      {
        p: "Bagi anak-anak, kota adalah ruang bermain yang luas. Mereka berjalan kaki ke sekolah, bermain di halaman, dan kadang berboncengan melewati jalan yang ramai. Namun tidak semua tempat di kota aman untuk mereka.",
      },
      {
        p: "Trotoar yang dipakai berjualan atau diparkir kendaraan memaksa pejalan kaki turun ke jalan raya. Taman yang minim penerangan jarang dikunjungi. Akibatnya, anak-anak kehilangan ruang untuk bergerak dan bersosialisasi.",
      },
      {
        q: "Kota yang ramah anak bukan yang paling banyak tamannya, melainkan yang membuat anak-anak merasa aman berjalan pulang.",
        by: "Catatan redaksi Manggazine",
      },
      {
        p: "Perbaikan trotoar, penerangan jalan, dan ruang terbuka yang dekat dengan permukiman adalah investasi jangka panjang. Sebab cara sebuah kota memperlakukan anak-anaknya hari ini akan menentukan wajah kota itu di masa depan.",
      },
    ],
  },
];

export const AGENDA = [
  {
    kapan: "Setiap Sabtu sore",
    apa: "Lapak Baca Keliling",
    di: "Taman Kota Indramayu",
  },
  {
    kapan: "Minggu pertama tiap bulan",
    apa: "Bengkel Zine & Kelas Menulis",
    di: "Sekretariat kolektif",
  },
  {
    kapan: "Setiap September",
    apa: "Aksi simbolik & pembacaan puisi",
    di: "Tugu Perjuangan Indramayu",
  },
];

export const NILAI = [
  {
    id: "kabar",
    no: "01",
    judul: "Ruang Kabar",
    isi: "Memberitakan apa yang terjadi di Indramayu dari sudut pandang warga: jujur, kontekstual, dan dekat dengan keseharian.",
  },
  {
    id: "zine",
    no: "02",
    judul: "Zine & Publikasi",
    isi: "Menerbitkan tulisan, gambar, dan gagasan lewat zine yang ditulis bersama lalu disebarkan dari tangan ke tangan.",
  },
  {
    id: "lapak",
    no: "03",
    judul: "Lapak Buku",
    isi: "Membuka ruang baca di alun-alun, halaman sekolah, dan sudut kampung agar buku lebih dekat dari gawai.",
  },
  {
    id: "september",
    no: "04",
    judul: "September Hitam",
    isi: "Merawat ingatan atas korban pelanggaran hak asasi manusia dan menolak lupa pada ketidakadilan.",
  },
];
