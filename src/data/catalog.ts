import type { GlossaryItem, VideoPlatform, VideoType, VisualStyle } from '../types/studio';

export const VISUAL_STYLES: VisualStyle[] = [
  {
    id: 1,
    name: 'Pixar/Disney 3D Stylized Animation',
    shortDesc: 'Animasi 3D ekspresif, tekstur halus, pencahayaan hangat sinematik.',
    vibe: 'Ramah anak, emosional, universal',
    promptKeywords: 'Pixar 3D stylized animation, expressive eyes, subsurface scattering skin, soft global illumination, vibrant colors, cinematic 3D render',
    badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  },
  {
    id: 2,
    name: 'Studio Ghibli Hand-Drawn Anime',
    shortDesc: 'Lukisan tangan cat air lembut, latar alam detail, nuansa nostalgia.',
    vibe: 'Tenang, magis, menyentuh hati',
    promptKeywords: 'Studio Ghibli hand-drawn anime style, lush painted watercolor backgrounds, soft cel shading, warm nostalgic sunlight, whimsical atmosphere',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  },
  {
    id: 3,
    name: 'Modern Shonen/Action Anime',
    shortDesc: 'Garis tegas dinamis, efek energi dramatis, kontras tinggi.',
    vibe: 'Energik, epik, seru untuk remaja',
    promptKeywords: 'modern shonen action anime style, sharp dynamic linework, dramatic cel shading, vibrant energy aura effects, high contrast cinematic lighting',
    badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  },
  {
    id: 4,
    name: '2D Flat Vector Motion Graphics (Kurzgesagt style)',
    shortDesc: 'Vektor geometris bersih, warna cerah kontras, sangat jelas untuk edukasi.',
    vibe: 'Informatif, modern, rapi',
    promptKeywords: 'Kurzgesagt 2D flat vector motion graphics style, clean geometric shapes, bold vibrant color palette, smooth gradients, minimalist educational illustration',
    badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
  },
  {
    id: 5,
    name: 'Claymation / Stop-Motion Tactile Style',
    shortDesc: 'Tekstur tanah liat/plastisin nyata dengan pencahayaan studio miniatur.',
    vibe: 'Unik, lucu, terasa buatan tangan',
    promptKeywords: 'tactile claymation stop-motion style, handcrafted polymer clay textures, visible subtle fingerprints, miniature studio lighting, shallow depth of field',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  },
  {
    id: 6,
    name: 'Paper Cutout & Storybook Collage',
    shortDesc: 'Lapisan kertas bertekstur bertumpuk seperti buku cerita pop-up.',
    vibe: 'Dongeng klasik, hangat, artistik',
    promptKeywords: 'layered paper cutout storybook collage style, textured craft paper edges, soft drop shadows between layers, whimsical children book illustration',
    badgeColor: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
  },
  {
    id: 7,
    name: 'Spider-Verse Stylized Comic Halftone 3D',
    shortDesc: 'Campuran 3D & komik dengan titik halftone, garis tinta, warna neon.',
    vibe: 'Keren, modern, penuh gaya',
    promptKeywords: 'Spider-Verse stylized 3D comic-book animation, bold hand-inked outlines, Ben-Day halftone dot shading, stylized animated character proportions, painterly comic textures, vibrant street-art neon accents',
    badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40',
  },
  {
    id: 8,
    name: 'Roblox / Voxel Blocky 3D Style',
    shortDesc: 'Karakter dan dunia kotak-kotak voxel yang sangat disukai anak & gamer.',
    vibe: 'Playful, gaming, mudah dikenali',
    promptKeywords: 'stylized blocky 3D voxel game animation, clean geometric cube proportions, bright glossy plastic and matte textures, cheerful ambient lighting',
    badgeColor: 'bg-lime-500/20 text-lime-300 border-lime-500/40',
  },
  {
    id: 9,
    name: 'Semi-Realistic Unreal Engine 5 Cinematic',
    shortDesc: 'Detail realistis tinggi dengan pencahayaan ray-tracing ala game AAA.',
    vibe: 'Megah, imersif, dokumenter/aksi',
    promptKeywords: 'semi-realistic Unreal Engine 5 cinematic render, ray-traced reflections, detailed fabric and skin textures, volumetric lighting, filmic color grading',
    badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
  },
  {
    id: 10,
    name: 'Cozy Lo-Fi Watercolor Illustration',
    shortDesc: 'Warna pastel lembut, sapuan kuas santai, pencahayaan sore yang nyaman.',
    vibe: 'Tenang, hangat, aesthetic',
    promptKeywords: 'cozy lo-fi watercolor illustration style, soft pastel palette, gentle brush textures, warm golden-hour window light, relaxing atmosphere',
    badgeColor: 'bg-teal-500/20 text-teal-300 border-teal-500/40',
  },
  {
    id: 11,
    name: 'Chibi / Kawaii Expressive 2D',
    shortDesc: 'Proporsi mungil kepala besar, ekspresi lucu berlebihan, warna ceria.',
    vibe: 'Imut, komedi, cocok untuk anak',
    promptKeywords: 'chibi kawaii expressive 2D anime style, cute oversized head proportions, sparkling expressive eyes, clean pastel lineart, cheerful flat shading',
    badgeColor: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
  },
  {
    id: 12,
    name: 'Retro 90s Saturday Morning Cartoon',
    shortDesc: 'Gaya kartun TV tahun 90-an dengan garis tebal dan warna klasik.',
    vibe: 'Seru, klasik, komedi petualangan',
    promptKeywords: 'retro 90s Saturday morning cartoon 2D animation, bold ink outlines, classic cel-shaded colors, subtle vintage broadcast grain, expressive poses',
    badgeColor: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
  },
  {
    id: 13,
    name: 'Papercraft Origami 3D',
    shortDesc: 'Semua karakter dan objek terbuat dari lipatan kertas origami 3D.',
    vibe: 'Kreatif, unik, edukatif',
    promptKeywords: '3D origami papercraft animation style, crisp folded paper creases, matte paper fiber texture, soft studio tabletop lighting, miniature depth',
    badgeColor: 'bg-violet-500/20 text-violet-300 border-violet-500/40',
  },
  {
    id: 14,
    name: 'Whiteboard / Sketchbook Explainer Animation',
    shortDesc: 'Gambar spidol/pensil di atas kertas sketsa atau papan tulis bersih.',
    vibe: 'Fokus penjelasan, cepat dipahami',
    promptKeywords: 'clean whiteboard and sketchbook explainer illustration, crisp black marker lineart with selective accent colors, textured white paper background',
    badgeColor: 'bg-slate-500/20 text-slate-300 border-slate-500/40',
  },
  {
    id: 15,
    name: 'Hyper-Realistic Live-Action / Photorealistic Film',
    shortDesc: 'Seperti film layar lebar sungguhan dengan lensa sinema dan akting natural.',
    vibe: 'Nyata, serius, sinematik',
    promptKeywords: 'photorealistic live-action cinema film still, shot on 35mm anamorphic lens, natural skin texture, realistic fabric weave, cinematic color grading',
    badgeColor: 'bg-zinc-500/20 text-zinc-300 border-zinc-500/40',
  },
];

export const VIDEO_TYPES: { value: VideoType; hint: string }[] = [
  { value: 'Edukasi', hint: 'Mengajarkan konsep dengan cara seru & mudah dipahami' },
  { value: 'Fakta Unik', hint: 'Fakta mengejutkan berdurasi cepat dengan hook kuat' },
  { value: 'Dokumenter', hint: 'Penelusuran mendalam berbasis fakta nyata' },
  { value: 'Talking Head', hint: 'Karakter presenter menjelaskan langsung ke kamera' },
  { value: 'Faceless', hint: 'Narasi voiceover dengan visual ilustrasi/aksi penuh' },
  { value: 'Motion Graphic', hint: 'Penjelasan visual berbasis grafis & ikon dinamis' },
  { value: 'Dongeng/Mitos', hint: 'Cerita rakyat, legenda, atau fabel imajinatif' },
  { value: 'UGC', hint: 'Gaya kasual seperti rekaman kreator sehari-hari' },
  { value: 'Short Drama', hint: 'Konflik emosional singkat dengan resolusi menyentuh' },
  { value: 'Cinematic', hint: 'Visual megah berfokus pada atmosfer & sinematografi' },
  { value: 'Horror (Ramah Anak)', hint: 'Misteri seru/spooky tanpa darah atau adegan sadis' },
];

export const DURATION_PRESETS = [
  '10 detik',
  '30 detik',
  '60 detik',
  '2 menit',
  '5 menit',
  '10 menit',
];

export const TOPIC_INSPIRATIONS = [
  'Kenapa langit berwarna biru & bagaimana pelangi terbentuk',
  'Misteri kota kuno di dasar laut yang hilang',
  'Petualangan 4 sahabat menjaga kebersihan sungai dari monster plastik',
  'Bagaimana cara kerja roket menuju Mars untuk pemula',
  'Legenda penjaga hutan lampu kunang-kunang',
];

export const CAMERA_ANGLES: { label: string; value: string; tip: string }[] = [
  { label: 'Eye-Level Medium Shot', value: 'Eye-level medium shot', tip: 'Sejajar mata, paling natural untuk dialog & ekspresi.' },
  { label: 'Wide Establishing Shot', value: 'Wide establishing shot', tip: 'Menunjukkan seluruh lokasi dan posisi 4 karakter.' },
  { label: 'Low-Angle Hero Shot', value: 'Low-angle medium shot looking slightly upward', tip: 'Kamera dari bawah, membuat karakter terlihat gagah/hebat.' },
  { label: 'High-Angle Overview', value: 'High-angle shot looking down', tip: 'Kamera dari atas, cocok untuk situasi kecil/terpojok/peta.' },
  { label: 'Close-Up Reaction', value: 'Close-up shot on face and upper shoulders', tip: 'Fokus penuh pada emosi wajah karakter.' },
  { label: 'Over-the-Shoulder (OTS)', value: 'Over-the-shoulder medium shot', tip: 'Mengambil gambar dari balik bahu karakter saat berbicara.' },
  { label: 'Dutch Angle (Miring)', value: 'Subtle Dutch angle tilted frame', tip: 'Bingkai miring untuk rasa tegang, misteri, atau kaget.' },
];

export const CAMERA_MOVEMENTS: { label: string; value: string; tip: string }[] = [
  { label: 'Slow Push-In (Maju Pelan)', value: 'Smooth slow push-in toward the subject', tip: 'Membangun fokus & emosi secara perlahan.' },
  { label: 'Static Tripod (Diam Stabil)', value: 'Locked-off static tripod shot', tip: 'Kamera diam total, terbaik untuk konsistensi AI video.' },
  { label: 'Gentle Pan Left/Right', value: 'Smooth horizontal pan following action', tip: 'Menoleh ke kiri/kanan mengikuti gerakan karakter.' },
  { label: 'Slow Orbit / Arc', value: 'Subtle slow orbital arc around characters', tip: 'Memutari karakter perlahan agar terasa 3D sinematik.' },
  { label: 'Tracking Side Shot', value: 'Smooth side-tracking dolly shot', tip: 'Kamera berjalan sejajar di samping karakter yang bergerak.' },
  { label: 'Slow Pull-Back (Mundur)', value: 'Gentle pull-back reveal shot', tip: 'Mundur perlahan untuk memperlihatkan kejutan di sekitar.' },
];

export const LIGHTING_SETUPS: { label: string; value: string; tip: string }[] = [
  { label: 'Warm Golden-Hour Rim Light', value: 'Warm golden-hour sunlight with soft rim light', tip: 'Cahaya sore keemasan, hangat, dan sangat sinematik.' },
  { label: 'Soft Diffused Daylight', value: 'Bright soft diffused natural daylight', tip: 'Terang merata & ceria, ideal untuk edukasi & komedi.' },
  { label: 'Classroom / Indoor Cozy Key', value: 'Soft warm indoor key light with gentle fill shadows', tip: 'Cahaya ruangan nyaman seperti kelas atau kamar.' },
  { label: 'Dramatic Moonlight Chiaroscuro', value: 'Cool blue moonlight with dramatic high-contrast shadows', tip: 'Nuansa malam misterius atau adegan tegang ramah anak.' },
  { label: 'Vibrant Neon / Sci-Fi Glow', value: 'Vibrant cyan and magenta rim lighting with soft ambient glow', tip: 'Cocok untuk teknologi, lab sains, atau aksi futuristik.' },
  { label: 'Magical Bioluminescent Glow', value: 'Soft magical glowing particles and warm fairy-light illumination', tip: 'Cahaya ajaib untuk dongeng, hutan, atau penemuan baru.' },
];

export const VIDEO_PLATFORMS: { value: VideoPlatform; note: string }[] = [
  { value: 'Universal', note: 'Kompatibel dengan semua generator video AI' },
  { value: 'Kling', note: 'Kuat di gerakan karakter 5s–10s & kamera sinematik' },
  { value: 'Runway Gen-3', note: 'Sangat responsif terhadap deskripsi lensa & lighting' },
  { value: 'Veo', note: 'Mendukung instruksi gerak fisika & koherensi tinggi' },
  { value: 'Hailuo', note: 'Bagus untuk ekspresi karakter animasi & gerakan halus' },
];

export const STUDIO_GLOSSARY: GlossaryItem[] = [
  {
    term: 'Wardrobe Lock (Kunci Kostum)',
    category: 'AI Prompting',
    simpleMeaning: 'Aturan wajib mengunci detail baju, celana, sepatu, dan warna 4 karakter agar tidak berubah-ubah saat AI membuat video.',
    whenToUse: 'Selalu dipakai di setiap prompt gambar & video. Jangan pernah menulis "baju yang sama seperti sebelumnya".',
    exampleEn: 'wearing a bright yellow hoodie, navy denim shorts, and white sneakers',
  },
  {
    term: 'Anti-Drift Safeguard',
    category: 'AI Prompting',
    simpleMeaning: 'Kalimat perintah di akhir prompt video agar AI tidak mengubah wajah, proporsi, atau warna pakaian selama klip 5–10 detik.',
    whenToUse: 'Wajib ada di bagian akhir setiap Video Motion Prompt.',
    exampleEn: 'strictly maintaining identical clothing, fixed outfit colors, consistent character proportions, no wardrobe changes throughout the 10-second shot',
  },
  {
    term: 'Keyframe (Start-Frame)',
    category: 'AI Prompting',
    simpleMeaning: 'Gambar pembuka (detik ke-0) untuk satu klip video. Anda buat gambarnya dulu di Midjourney/Flux, lalu jadikan video (Image-to-Video).',
    whenToUse: 'Langkah pertama sebelum menggerakkan adegan di Kling/Runway/Veo.',
    exampleEn: 'Eye-level medium shot... --ar 9:16',
  },
  {
    term: 'Character Turnaround / Reference Sheet',
    category: 'AI Prompting',
    simpleMeaning: 'Lembar desain karakter dari tampak depan, samping, dan 3/4 dengan latar polos agar AI mengenali bentuk karakter secara konsisten.',
    whenToUse: 'Dibuat pertama kali sebelum mulai membuat adegan cerita.',
    exampleEn: 'character turnaround reference sheet, front view, side view, 3/4 view, neutral studio background',
  },
  {
    term: 'Eye-Level Medium Shot',
    category: 'Kamera & Framing',
    simpleMeaning: 'Kamera sejajar mata karakter, mengambil gambar dari pinggang ke atas.',
    whenToUse: 'Adegan ngobrol santai, menjelaskan sesuatu, atau reaksi biasa.',
    exampleEn: 'Eye-level medium shot',
  },
  {
    term: 'Low-Angle Shot',
    category: 'Kamera & Framing',
    simpleMeaning: 'Kamera diletakkan agak rendah menghadap ke atas.',
    whenToUse: 'Saat karakter menemukan ide brilian, menang, atau terlihat keren/heroik.',
    exampleEn: 'Low-angle medium shot looking slightly upward',
  },
  {
    term: 'Over-the-Shoulder (OTS)',
    category: 'Kamera & Framing',
    simpleMeaning: 'Kamera mengintip dari belakang bahu satu karakter ke arah karakter lain.',
    whenToUse: 'Saat dua karakter sedang berdialog atau saling berhadapan.',
    exampleEn: 'Over-the-shoulder medium shot',
  },
  {
    term: 'Dutch Angle',
    category: 'Kamera & Framing',
    simpleMeaning: 'Kamera dimiringkan sedikit sehingga garis lantai tampak miring.',
    whenToUse: 'Saat ada kejutan, kebingungan, atau misteri kecil.',
    exampleEn: 'Subtle Dutch angle tilted frame',
  },
  {
    term: 'Slow Push-In',
    category: 'Gerakan Kamera',
    simpleMeaning: 'Kamera bergerak maju perlahan mendekati wajah/objek.',
    whenToUse: 'Menekankan momen penting, rasa penasaran, atau emosi karakter.',
    exampleEn: 'Smooth slow push-in toward the subject',
  },
  {
    term: 'Static Tripod',
    category: 'Gerakan Kamera',
    simpleMeaning: 'Kamera diam tidak bergeser sama sekali.',
    whenToUse: 'Paling aman untuk mencegah AI video merusak bentuk latar atau baju karakter.',
    exampleEn: 'Locked-off static tripod shot',
  },
  {
    term: 'Rim Light',
    category: 'Pencahayaan',
    simpleMeaning: 'Cahaya dari belakang yang membuat garis tepi rambut dan bahu karakter bersinar.',
    whenToUse: 'Membuat karakter menonjol dari latar belakang agar terlihat seperti film mahal.',
    exampleEn: 'Warm golden-hour sunlight with soft rim light',
  },
  {
    term: 'Chiaroscuro',
    category: 'Pencahayaan',
    simpleMeaning: 'Kontras kuat antara area terang dan bayangan gelap.',
    whenToUse: 'Adegan malam, senter di ruang gelap, atau misteri ramah anak.',
    exampleEn: 'Cool blue moonlight with dramatic high-contrast shadows',
  },
];
