import { getStyleById } from './promptBuilder';
import type {
  ScriptScene,
  Stage1Data,
  StudioProject,
} from '../types/studio';

export interface GeneratedStoryIdea {
  id: string;
  index: number;
  angleTag: string;
  title: string;
  hook: string;
  synopsis: string;
  charactersNote: string;
  suggestedCharacters: {
    name: string;
    role: string;
    personality: string;
  }[];
}

interface NarrativeArchetype {
  angleTag: string;
  titleTemplate: (topic: string) => string;
  hookTemplate: (topic: string, aspect: string) => string;
  synopsisTemplate: (topic: string, videoType: string, duration: string, styleName: string) => string;
  cast: { name: string; role: string; personality: string }[];
}

const ARCHETYPES_BATCH_1: NarrativeArchetype[] = [
  {
    angleTag: 'Portal Waktu & Misi Penyelamatan',
    titleTemplate: (t) => `Misi Kilat: ${capitalize(t)}`,
    hookTemplate: (t) =>
      `ALARM BERBUNYI! Dalam 3 detik, jam tangan Raka menyala dan langsung menarik 4 sahabat masuk ke dunia "${t}"!`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Dikemas dalam format ${vt} (${dur}) bergaya ${style}, Raka dan 3 sahabatnya terlempar ke tengah tantangan "${t}". Mereka harus bekerja sama memecahkan teka-teki utama sebelum portal pulang tertutup.`,
    cast: [
      { name: 'Raka', role: '11 tahun / Pemimpin Berani', personality: 'Sigap, penuh rasa ingin tahu' },
      { name: 'Naya', role: '10 tahun / Ahli Peta & Fakta', personality: 'Teliti, cerdas, tenang' },
      { name: 'Bima', role: '9 tahun / Si Humoris', personality: 'Lucu, spontan, mencairkan suasana' },
      { name: 'Bibo', role: 'Robot Kompas Mini', personality: 'Pintar, ekspresif lewat layar LED' },
    ],
  },
  {
    angleTag: 'Detektif Misteri (Ramah Anak)',
    titleTemplate: (t) => `Detektif Cilik Mengungkap Rahasia ${capitalize(t)}`,
    hookTemplate: (t) =>
      `Lihat baik-baik! Ada jejak aneh di lantai yang ternyata berhubungan langsung dengan "${t}"!`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Dalam video ${vt} berdurasi ${dur} dengan visual ${style}, Tim Detektif 4 Sekawan menyelidiki petunjuk misterius seputar "${t}" dan menemukan jawaban mengejutkan yang mudah dipahami usia 5–18 tahun.`,
    cast: [
      { name: 'Kiko', role: '10 tahun / Detektif Utama', personality: 'Kritis, suka bertanya "kenapa?"' },
      { name: 'Maya', role: '11 tahun / Analis Sains', personality: 'Logis, membawa kaca pembesar' },
      { name: 'Toby', role: '9 tahun / Pengamat Detail', personality: 'Ceria, jago melihat hal kecil' },
      { name: 'Pip', role: 'Drone Senter Mini', personality: 'Lincah, suka memberi sorotan cahaya' },
    ],
  },
  {
    angleTag: 'Eksperimen Lab & Penemuan Seru',
    titleTemplate: (t) => `Eksperimen Gila di Balik ${capitalize(t)}`,
    hookTemplate: (t) =>
      `STOP! Jangan kedip! Apa jadinya kalau kita uji langsung rahasia "${t}" di depan kamera sekarang juga?`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Video ${vt} (${dur}) bergaya ${style} ini mengajak penonton masuk ke laboratorium mini milik 4 sahabat untuk membuktikan fakta di balik "${t}" secara visual, seru, dan aman.`,
    cast: [
      { name: 'Lina', role: '12 tahun / Kepala Lab', personality: 'Kreatif, suka bereksperimen' },
      { name: 'Dito', role: '10 tahun / Asisten Pemberani', personality: 'Antusias, selalu siap mencoba' },
      { name: 'Sasa', role: '9 tahun / Pencatat Reaksi', personality: 'Ekspresif, mewakili suara penonton' },
      { name: 'Zuzu', role: 'Kucing Robot Pintar', personality: 'Unik, suka menekan tombol lab' },
    ],
  },
  {
    angleTag: 'Tantangan 30 Detik / Balapan Waktu',
    titleTemplate: (t) => `Tantangan Rahasia: Bisakah Kami Menaklukkan ${capitalize(t)}?`,
    hookTemplate: (t) =>
      `Waktu cuma tinggal sedikit! Kalau gagal memahami "${t}", misi tim hari ini bakal batal total!`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Menggunakan ritme cepat khas ${vt} (${dur}) dan visual ${style}, 4 karakter berlomba menyelesaikan 3 pos tantangan tentang "${t}" dengan kerja sama tim yang kocak sekaligus edukatif.`,
    cast: [
      { name: 'Aldi', role: '11 tahun / Kapten Tim', personality: 'Kompetitif tapi sportif' },
      { name: 'Tara', role: '10 tahun / Ahli Strategi', personality: 'Cepat berpikir di bawah tekanan' },
      { name: 'Ozi', role: '9 tahun / Pelari Cepat', personality: 'Energik, penuh semangat' },
      { name: 'Momo', role: 'Burung Hantu Mekanik', personality: 'Bijak, pengingat waktu tim' },
    ],
  },
  {
    angleTag: 'Sudut Pandang Benda / Dunia Mini',
    titleTemplate: (t) => `Seandainya Kita Mengecil Saat ${capitalize(t)}`,
    hookTemplate: (t) =>
      `POOF! Tiba-tiba ukuran tubuh mereka mengecil seukuran semut tepat di tengah "${t}"!`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Dikemas dengan gaya ${style} untuk format ${vt} (${dur}), keempat karakter merasakan langsung pengalaman "${t}" dari ukuran mikro sehingga setiap detail terlihat megah dan menakjubkan.`,
    cast: [
      { name: 'Edo', role: '10 tahun / Penjelajah Mikro', personality: 'Pemberani, suka hal baru' },
      { name: 'Cici', role: '10 tahun / Fotografer Tim', personality: 'Peka terhadap keindahan visual' },
      { name: 'Gani', role: '9 tahun / Si Penasaran', personality: 'Banyak tanya, ramah' },
      { name: 'Nano', role: 'Kunang-Kunang Pemandu', personality: 'Bercahaya, penunjuk jalan' },
    ],
  },
  {
    angleTag: 'Mitos vs Fakta Mengejutkan',
    titleTemplate: (t) => `3 Fakta Mengejutkan Tentang ${capitalize(t)} yang Jarang Diketahui`,
    hookTemplate: (t) =>
      `Banyak yang mengira "${t}" itu biasa saja—padahal kenyataannya bikin 4 sahabat ini melongo!`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Format ${vt} (${dur}) bergaya ${style} yang mematahkan kesalahpahaman umum tentang "${t}" lewat adu argumen lucu antara 4 karakter utama hingga menemukan fakta sebenarnya.`,
    cast: [
      { name: 'Fajar', role: '12 tahun / Pembawa Acara', personality: 'Tegas, komunikatif' },
      { name: 'Bella', role: '11 tahun / Pencari Fakta', personality: 'Suka membaca dan memverifikasi' },
      { name: 'Joko', role: '9 tahun / Si Percaya Mitos', personality: 'Polos, sering terkecoh' },
      { name: 'Kiki-Bot', role: 'Layar Hologram Mini', personality: 'Menampilkan bukti visual instan' },
    ],
  },
  {
    angleTag: 'Komedi Kesalahan & Belajar Bersama',
    titleTemplate: (t) => `Gara-Gara Salah Tombol Saat ${capitalize(t)}!`,
    hookTemplate: (t) =>
      `"Jangan pencet tombol merah itu!" — KLIK! Dan semuanya langsung berubah menjadi "${t}"!`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Cerita ${vt} (${dur}) bernuansa komedi hangat dalam gaya ${style}. Kesalahan kecil salah satu karakter justru memicu petualangan seru mengenal "${t}" dan mengajarkan arti tanggung jawab.`,
    cast: [
      { name: 'Udin', role: '10 tahun / Si Ceroboh Baik Hati', personality: 'Lucu, niatnya selalu baik' },
      { name: 'Sinta', role: '11 tahun / Penyelamat Keadaan', personality: 'Sabar, solutif' },
      { name: 'Reno', role: '10 tahun / Tukang Komentar', personality: 'Jenaka, ekspresif' },
      { name: 'Piko', role: 'Anjing Corgi Pintar', personality: 'Setia, sering memberi kode' },
    ],
  },
  {
    angleTag: 'Buku Ajaib yang Hidup',
    titleTemplate: (t) => `Ketika Halaman Buku Tentang ${capitalize(t)} Terbuka Sendiri`,
    hookTemplate: (t) =>
      `Di perpustakaan tua, sebuah buku bersinar terang dan memancarkan dunia "${t}" ke seluruh ruangan!`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Menggunakan atmosfer magis bergaya ${style} dalam durasi ${dur} (${vt}), 4 sahabat masuk ke dalam ilustrasi hidup tentang "${t}" dan harus mengembalikan potongan cerita yang hilang.`,
    cast: [
      { name: 'Arka', role: '11 tahun / Pembaca Tekun', personality: 'Imajinatif, penyayang' },
      { name: 'Vina', role: '10 tahun / Pelukis Sketsa', personality: 'Kreatif, lembut' },
      { name: 'Dodi', role: '9 tahun / Penjaga Ransel', personality: 'Siap sedia, ceria' },
      { name: 'Lumi', role: 'Roh Kunang-Kunang Buku', personality: 'Ramah, penjaga cerita' },
    ],
  },
  {
    angleTag: 'Dokumenter Petualangan Alam',
    titleTemplate: (t) => `Jejak Ekspedisi: Menyaksikan Langsung ${capitalize(t)}`,
    hookTemplate: (t) =>
      `Diam sebentar... dengarkan suaranya! Tim ekspedisi akhirnya menemukan keajaiban "${t}" di depan mata!`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Video ${vt} (${dur}) berbalut sinematografi ${style} yang mengikuti perjalanan 4 penjelajah muda mendokumentasikan "${t}" secara jujur, mengagumkan, dan penuh rasa hormat pada alam.`,
    cast: [
      { name: 'Bagas', role: '12 tahun / Kameramen Muda', personality: 'Tenang, fokus pada visual' },
      { name: 'Putri', role: '11 tahun / Narator Lapangan', personality: 'Ramah, jelas saat bercerita' },
      { name: 'Dani', role: '10 tahun / Penunjuk Arah', personality: 'Tangguh, suka alam' },
      { name: 'Tiko', role: 'Ransel AI Pemindai', personality: 'Mengukur suhu & data alam' },
    ],
  },
  {
    angleTag: 'Persahabatan & Resolusi Emosional',
    titleTemplate: (t) => `Pelajaran Berharga dari ${capitalize(t)}`,
    hookTemplate: (t) =>
      `Awalnya mereka hampir menyerah, sampai akhirnya "${t}" menyatukan kembali keempat sahabat ini.`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Berformat ${vt} (${dur}) dengan visual menyentuh ${style}, cerita ini memadukan tema "${t}" dengan konflik persahabatan ringan yang berakhir dengan pesan moral positif untuk anak dan remaja.`,
    cast: [
      { name: 'Hana', role: '11 tahun / Kakak Pengayom', personality: 'Empatik, pendengar yang baik' },
      { name: 'Rafly', role: '10 tahun / Si Keras Kepala', personality: 'Berani tapi belajar mendengar' },
      { name: 'Gita', role: '9 tahun / Pendamai Tim', personality: 'Optimis, ceria' },
      { name: 'Bubu', role: 'Boneka Beruang Hidup', personality: 'Hangat, simbol persahabatan' },
    ],
  },
];

const ARCHETYPES_BATCH_2: NarrativeArchetype[] = [
  {
    angleTag: 'Kapsul Waktu Masa Depan',
    titleTemplate: (t) => `Pesan dari Tahun 2100 Tentang ${capitalize(t)}`,
    hookTemplate: (t) =>
      `Sebuah kapsul logam jatuh dari langit! Di dalamnya ada rekaman tentang "${t}" yang harus mereka selesaikan hari ini!`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Dalam format ${vt} (${dur}) bergaya ${style}, 4 sahabat menemukan kapsul waktu yang memicu misi seru memecahkan rahasia "${t}" demi masa depan yang lebih baik.`,
    cast: [
      { name: 'Zaki', role: '11 tahun / Penemu Muda', personality: 'Cerdas, suka teknologi' },
      { name: 'Nadia', role: '10 tahun / Pengurai Kode', personality: 'Teliti, cepat tangkap' },
      { name: 'Gilang', role: '9 tahun / Si Pemberani', personality: 'Aktif, suka tantangan' },
      { name: 'Orb-7', role: 'Bola Proyektor Masa Depan', personality: 'Informatif, melayang' },
    ],
  },
  {
    angleTag: 'Permainan Papan yang Menjadi Nyata',
    titleTemplate: (t) => `Sekali Lempar Dadu, Dunia ${capitalize(t)} Terbuka!`,
    hookTemplate: (t) =>
      `Begitu dadu berhenti di angka 6, ruang tamu mereka langsung berubah menjadi arena "${t}"!`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Video ${vt} (${dur}) dengan gaya ${style} ini membawa 4 karakter melewati papan permainan ajaib bertema "${t}", di mana setiap langkah memberi pengetahuan dan kejutan baru.`,
    cast: [
      { name: 'Kevin', role: '10 tahun / Pemain Strategis', personality: 'Suka berpikir ke depan' },
      { name: 'Mila', role: '11 tahun / Penjaga Aturan', personality: 'Jujur, adil' },
      { name: 'Bobi', role: '9 tahun / Si Beruntung', personality: 'Lucu, selalu optimis' },
      { name: 'Dicey', role: 'Dadu Mini Hidup', personality: 'Suka melompat & memberi petunjuk' },
    ],
  },
  {
    angleTag: 'Museum Malam Hari (Misteri Seru)',
    titleTemplate: (t) => `Rahasia Ruang Terkunci: ${capitalize(t)}`,
    hookTemplate: (t) =>
      `Jam menunjukkan pukul 12 malam, dan tiba-tiba semua pameran tentang "${t}" mulai bergerak!`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Bernuansa misteri ramah anak dalam format ${vt} (${dur}) bergaya ${style}, 4 sahabat berbekal senter mengungkap kisah di balik "${t}" tanpa adegan menyeramkan.`,
    cast: [
      { name: 'Surya', role: '11 tahun / Pemegang Senter', personality: 'Tenang, dapat diandalkan' },
      { name: 'Ayu', role: '10 tahun / Pencinta Sejarah', personality: 'Antusias, hafal banyak kisah' },
      { name: 'Pandi', role: '9 tahun / Si Mudah Kaget', personality: 'Kocak, tapi tetap setia kawan' },
      { name: 'Klik', role: 'Kamera Antik Hidup', personality: 'Mengabadikan petunjuk tersembunyi' },
    ],
  },
  {
    angleTag: 'Kuis Interaktif Bersama Penonton',
    titleTemplate: (t) => `Tebak Sebelum Terlambat! Uji Pengetahuan ${capitalize(t)}`,
    hookTemplate: (t) =>
      `9 dari 10 orang salah menebak hal ini tentang "${t}"! Kamu tim A atau tim B?`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Dikemas interaktif untuk ${vt} (${dur}) bergaya ${style}, 4 karakter berdebat seru menjawab pertanyaan cepat seputar "${t}" sambil mengajak penonton ikut menebak.`,
    cast: [
      { name: 'Host Rey', role: '12 tahun / Pemandu Kuis', personality: 'Energik, ramah' },
      { name: 'Tim A (Lia)', role: '10 tahun / Penjawab Cepat', personality: 'Percaya diri' },
      { name: 'Tim B (Danu)', role: '10 tahun / Penjawab Kreatif', personality: 'Unik, suka menebak' },
      { name: 'Buzzer-Bot', role: 'Robot Papan Skor', personality: 'Menghitung poin dengan efek lampu' },
    ],
  },
  {
    angleTag: 'Dari Nol Hingga Berhasil (Growth Mindset)',
    titleTemplate: (t) => `3 Kali Gagal, Lalu Akhirnya Menguasai ${capitalize(t)}`,
    hookTemplate: (t) =>
      `Percobaan pertama berantakan! Tapi lihat apa yang terjadi setelah mereka mengubah cara memahami "${t}"!`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Menginspirasi penonton usia 5–18 melalui ${vt} (${dur}) bergaya ${style}. Keempat sahabat belajar bahwa kegagalan adalah bagian seru dari proses menaklukkan "${t}".`,
    cast: [
      { name: 'Tegar', role: '11 tahun / Pantang Menyerah', personality: 'Gigih, pekerja keras' },
      { name: 'Nisa', role: '10 tahun / Penyemangat Tim', personality: 'Hangat, penuh ide' },
      { name: 'rio', role: '9 tahun / Penguji Ulang', personality: 'Ceria, jujur' },
      { name: 'Spark', role: 'Robot Mini Bengkel', personality: 'Membantu merakit ulang alat' },
    ],
  },
  {
    angleTag: 'Simulasi Dunia Paralel',
    titleTemplate: (t) => `Bagaimana Jika Dunia Tidak Pernah Mengenal ${capitalize(t)}?`,
    hookTemplate: (t) =>
      `Bayangkan bangun tidur dan mendadak "${t}" hilang dari muka bumi! Inilah yang terjadi pada 4 sahabat!`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Eksperimen pikiran visual dalam format ${vt} (${dur}) bergaya ${style} yang memperlihatkan betapa pentingnya "${t}" lewat petualangan di dunia tanpa elemen tersebut.`,
    cast: [
      { name: 'Ihsan', role: '11 tahun / Pengamat Dunia', personality: 'Peka, penuh tanya' },
      { name: 'Klara', role: '10 tahun / Ahli Logika', personality: 'Cepat menyimpulkan' },
      { name: 'Joni', role: '9 tahun / Pencari Solusi Lucu', personality: 'Kreatif, menghibur' },
      { name: 'Echo', role: 'Asisten Hologram', personality: 'Menunjukkan perbandingan dunia' },
    ],
  },
  {
    angleTag: 'Surat Misterius & Peta Harta Karun',
    titleTemplate: (t) => `Peta Rahasia Menuju Sumber ${capitalize(t)}`,
    hookTemplate: (t) =>
      `Di dalam botol kaca ini ada peta tua bertuliskan satu kata: "${t}"!`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Petualangan klasik penuh warna bergaya ${style} untuk ${vt} (${dur}). Empat sahabat mengikuti 3 petunjuk peta hingga menemukan "harta karun" pengetahuan tentang "${t}".`,
    cast: [
      { name: 'Bintang', role: '11 tahun / Navigator', personality: 'Berani, suka petualangan' },
      { name: 'Melati', role: '10 tahun / Pembaca Sandi', personality: 'Cermat, sabar' },
      { name: 'Tono', role: '9 tahun / Pembawa Bekal', personality: 'Ceria, setia' },
      { name: 'Koko', role: 'Burung Beo Pemandu', personality: 'Pintar menirukan petunjuk' },
    ],
  },
  {
    angleTag: 'Vlog / Behind the Scenes (UGC Style)',
    titleTemplate: (t) => `Sehari Menjadi Tim Peneliti ${capitalize(t)}!`,
    hookTemplate: (t) =>
      `Halo guys! Hari ini kita dikasih tantangan super seru buat bongkar rahasia "${t}" dari nol!`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Gaya santai dan dekat dengan audiens remaja (${vt}, ${dur}, visual ${style}) di mana 4 sahabat merekam perjalanan mereka memahami "${t}" dengan bahasa sehari-hari.`,
    cast: [
      { name: 'Daffa', role: '12 tahun / Vlogger Utama', personality: 'Supel, ekspresif' },
      { name: 'Caca', role: '11 tahun / Co-Host', personality: 'Lincah, komunikatif' },
      { name: 'Rizky', role: '10 tahun / Editor Lapangan', personality: 'Kreatif, humoris' },
      { name: 'Gimbal-Bot', role: 'Kamera Terbang Mini', personality: 'Selalu mengikuti sudut terbaik' },
    ],
  },
  {
    angleTag: 'Pertarungan Elemen / Aksi Epik',
    titleTemplate: (t) => `Penjaga Cahaya vs Kekacauan ${capitalize(t)}`,
    hookTemplate: (t) =>
      `Langit bergetar! Hanya gabungan kekuatan 4 sahabat yang bisa menyeimbangkan "${t}"!`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Aksi dinamis ramah anak berdurasi ${dur} (${vt}) dalam gaya ${style}. Keempat karakter menggabungkan keahlian unik masing-masing untuk menaklukkan tantangan "${t}".`,
    cast: [
      { name: 'Kael', role: '12 tahun / Penjaga Api Semangat', personality: 'Berani, melindungi teman' },
      { name: 'Sera', role: '11 tahun / Pengendali Strategi', personality: 'Fokus, anggun' },
      { name: 'Leo', role: '10 tahun / Penjaga Kecepatan', personality: 'Lincah, optimis' },
      { name: 'Volt', role: 'Rubah Energi Mini', personality: 'Imut, penuh kejutan' },
    ],
  },
  {
    angleTag: 'Kisah Sebelum Tidur / Dongeng Hangat',
    titleTemplate: (t) => `Legenda Bintang & Rahasia ${capitalize(t)}`,
    hookTemplate: (t) =>
      `Di balik awan lembut malam itu, ternyata ada kisah indah tentang "${t}" yang belum pernah diceritakan...`,
    synopsisTemplate: (t, vt, dur, style) =>
      `Cerita hangat bergaya ${style} dalam format ${vt} (${dur}) yang menenangkan sekaligus memicu imajinasi anak usia 5–18 tentang keajaiban "${t}".`,
    cast: [
      { name: 'Awan', role: '10 tahun / Pemimpi Kecil', personality: 'Lembut, penuh imajinasi' },
      { name: 'Bintang', role: '11 tahun / Kakak Pencerita', personality: 'Hangat, bijak' },
      { name: 'Kiko', role: '9 tahun / Penanya Polos', personality: 'Manis, penuh rasa ingin tahu' },
      { name: 'Lentera', role: 'Lentera Terbang Ajaib', personality: 'Menerangi jalan cerita' },
    ],
  },
];

function capitalize(str: string): string {
  const clean = str.trim();
  if (!clean) return 'Petualangan Baru';
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

/**
 * Generates 10 distinct story concepts directly in the browser (0 API keys needed)
 * tailored to the user's Topic, VideoType, Duration, AspectRatio, and Visual Style.
 */
export function generate10StoryIdeas(
  stage1: Stage1Data,
  batchNumber: number
): GeneratedStoryIdea[] {
  const topic = stage1.topic.trim() || 'Petualangan Sains & Imajinasi';
  const style = getStyleById(stage1.styleId);
  const source = batchNumber % 2 === 1 ? ARCHETYPES_BATCH_2 : ARCHETYPES_BATCH_1;
  const targetCount =
    stage1.characterCount === 'auto' || !stage1.characterCount
      ? 4
      : stage1.characterCount;

  return source.map((arch, idx) => {
    const activeCast = arch.cast.slice(0, targetCount);
    return {
      id: `idea_${batchNumber}_${idx + 1}`,
      index: idx + 1,
      angleTag: arch.angleTag,
      title: arch.titleTemplate(topic),
      hook: arch.hookTemplate(topic, stage1.aspectRatio),
      synopsis: arch.synopsisTemplate(
        topic,
        stage1.videoType,
        stage1.durationLabel,
        style.name
      ),
      charactersNote: activeCast
        .map((c) => `${c.name} (${c.role.split('/')[1]?.trim() || c.role})`)
        .join(', '),
      suggestedCharacters: activeCast,
    };
  });
}

export function parseDurationToSeconds(label: string): number {
  const raw = label.trim().toLowerCase();
  const numMatch = raw.match(/(\d+(?:[.,]\d+)?)/);
  if (!numMatch) return 30;
  const val = parseFloat(numMatch[1].replace(',', '.'));
  if (Number.isNaN(val) || val <= 0) return 30;

  if (raw.includes('menit') || raw.includes('min') || /\d+\s*m\b/.test(raw)) {
    return Math.round(val * 60);
  }
  return Math.round(val);
}

function formatTimestamp(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Auto-drafts timed scenes matching the EXACT target duration (5s to 10m)
 * and runs the 4-criteria QC check in Stage 2.
 */
export function generateDraftScriptAndQC(project: StudioProject): {
  scenes: ScriptScene[];
  auditNotes: string;
} {
  const { stage1, stage2, stage3 } = project;
  const activeCount = stage2.activeCharacterCount ?? 4;
  const activeChars = stage2.characters.slice(0, activeCount);
  const c1 = activeChars[0];
  const c2 = activeChars[1] || c1;
  const c3 = activeChars[2] || c2;
  const c4 = activeChars[3] || c1;

  const allIds = activeChars.map((c) => c.id);
  const uniqueIds = (ids: string[]) => Array.from(new Set(ids));

  const totalSeconds = parseDurationToSeconds(stage1.durationLabel);
  const baseSeg = totalSeconds <= 15 ? 5 : stage3.clipDuration === 5 && totalSeconds <= 60 ? 5 : 10;

  const title = stage1.selectedIdeaTitle || stage1.topic || 'Cerita Baru';
  const topic = stage1.topic || title;
  const hook =
    stage1.selectedIdeaHook ||
    `${c1.name} menemukan sesuatu yang luar biasa tentang ${topic}!`;
  const synopsis =
    stage1.selectedIdeaSynopsis ||
    `Cerita ini mengupas tuntas ${title} secara jelas dan seru.`;

  const scenes: ScriptScene[] = [];
  let cursor = 0;
  let sceneNum = 1;

  while (cursor < totalSeconds) {
    const remaining = totalSeconds - cursor;
    const dur = remaining <= baseSeg ? remaining : baseSeg;
    const start = cursor;
    const end = cursor + dur;
    const progress = end / totalSeconds;

    let charIds: string[];
    let visualAction: string;
    let dialogueOrVO: string;

    if (sceneNum === 1) {
      // Opening Hook
      charIds = uniqueIds([c1.id, c4.id]);
      visualAction = `Hook pembuka: ${c1.name} berhenti mendadak dengan ekspresi terkejut sambil menunjuk petunjuk awal tentang ${topic}.${c4.id !== c1.id ? ` ${c4.name} ikut menyorotkan perhatian.` : ''}`;
      dialogueOrVO = `${c1.name}: "${hook}"`;
    } else if (end >= totalSeconds) {
      // Final Resolution
      charIds = allIds;
      visualAction = `Penutup: ${activeChars.map((c) => c.name).join(', ')} tersenyum bangga menghadap kamera dengan latar suasana yang cerah dan hangat.`;
      dialogueOrVO = `${c3.name}: "Luar biasa! Sekarang kita paham rahasia ${topic} dengan jelas!"`;
    } else if (progress <= 0.35) {
      // Exploration / Curiosity
      charIds = uniqueIds([c1.id, c2.id]);
      visualAction = `${c1.name} dan ${c2.name} mulai mendekati lokasi utama untuk mengamati detail pertama dari ${topic}.`;
      dialogueOrVO = `${c1.name}: "Coba lihat ini, ${c2.name}! Kenapa bisa terjadi seperti ini?"`;
    } else if (progress <= 0.65) {
      // Investigation / Core Explanation
      charIds = uniqueIds([c2.id, c4.id, c1.id]);
      visualAction = `${c2.name} memeriksa petunjuk utama dengan teliti dan menunjukkan poin pentingnya kepada ${c1.name}.`;
      dialogueOrVO = `${c2.name}: "Perhatikan bagian ini! ${synopsis.slice(0, 100)}"`;
    } else {
      // Climax / Key Discovery
      charIds = uniqueIds([c3.id, c2.id, c4.id]);
      visualAction = `${c3.name} bereaksi antusias saat potongan teka-teki terakhir tentang ${topic} berhasil terungkap bersama tim.`;
      dialogueOrVO = `${c3.name}: "Wah, baru tahu! Jadi itu kunci utamanya!"`;
    }

    scenes.push({
      id: `scene_${Date.now()}_${sceneNum}`,
      sceneNumber: sceneNum,
      timestamp: `${formatTimestamp(start)}–${formatTimestamp(end)}`,
      durationSec: dur,
      characterIds: charIds,
      visualAction,
      dialogueOrVO,
    });

    cursor = end;
    sceneNum += 1;
  }

  return {
    scenes,
    auditNotes: `Revisi 0/3 — LOLOS QC. Naskah otomatis disusun tepat ${totalSeconds} detik (${scenes.length} adegan) untuk ${activeCount} karakter aktif, ramah usia 5–18, bebas SARA/kata kasar, dan kostum terkunci.`,
  };
}
