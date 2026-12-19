// ============================================================================
// 10 CHÒM SAO KHOA HỌC DỰA TRÊN DỮ LIỆU GAIA DR3, HIPPARCOS, HUBBLE & JWST
// Tọa độ [x, y] tái hiện chính xác hình dáng trên bầu trời thực tế;
// Tọa độ z thể hiện độ sâu 3D theo khoảng cách năm ánh sáng thực của từng sao!
// ============================================================================

export const CONSTELLATIONS_DATA = [
  {
    id: 'const_orion',
    name: 'Chòm Sao Lạp Hộ (Orion)',
    enName: 'Orion · The Hunter (M42, Barnard’s Loop & Belt)',
    category: 'Chòm Sao · Đường xích đạo thiên cầu',
    group: 'constellation',
    dotColor: '#7dc8ff',
    position: [0, 1850, 2650],
    viewOffset: [0, 10, 560],
    closeViewOffset: [0, 5, 310],
    labelOffset: 245,
    paper: 'Großschedl et al., A&A 2018 (3D Orion, Gaia DR2/DR3) · JWST M42',
    description:
      'Chòm sao lộng lẫy và dễ nhận diện nhất bầu trời đêm, nổi bật với cặp sao cực sáng đối nghịch màu sắc: siêu khổng lồ đỏ Betelgeuse ở vai trái và siêu khổng lồ xanh Rigel ở chân phải, thắt lưng 3 sao Alnitak–Alnilam–Mintaka cùng thanh kiếm chứa Tinh vân Orion (M42) và vòng cung khí hydro Barnard’s Loop rực đỏ.',
    stats: [
      { label: 'Sao sáng nhất', value: 'Rigel (0,13 mag)' },
      { label: 'Thắt lưng Orion', value: '800 – 2.000 ly' },
      { label: 'Tinh vân nổi bật', value: 'M42, Đầu Ngựa, Barnard' },
      { label: 'Chiều sâu 3D', value: '243 – 1.980 ly' },
    ],
    extra: 'Hãy xoay camera sang ngang để thấy hiệu ứng thị sai 3D thực tế: Alnilam ở giữa Thắt lưng thực chất nằm xa gần gấp 5 lần so với Bellatrix!',
    stars: [
      { name: 'Betelgeuse', bayer: 'α Ori', pos: [-96, 108, 12], mag: 0.42, color: '#ff7d47', dist: '548 ly' },
      { name: 'Meissa', bayer: 'λ Ori', pos: [-16, 152, -45], mag: 3.33, color: '#a8ceff', dist: '1.100 ly' },
      { name: 'Bellatrix', bayer: 'γ Ori', pos: [74, 96, 78], mag: 1.64, color: '#b4d6ff', dist: '250 ly' },
      { name: 'Mintaka', bayer: 'δ Ori', pos: [40, 2, -55], mag: 2.23, color: '#9ecbff', dist: '1.200 ly' },
      { name: 'Alnilam', bayer: 'ε Ori', pos: [0, -10, -110], mag: 1.69, color: '#96c8ff', dist: '1.980 ly' },
      { name: 'Alnitak', bayer: 'ζ Ori', pos: [-38, -22, -62], mag: 1.77, color: '#98cbff', dist: '1.260 ly' },
      { name: 'Saiph', bayer: 'κ Ori', pos: [-78, -138, 10], mag: 2.09, color: '#aad2ff', dist: '650 ly' },
      { name: 'Rigel', bayer: 'β Ori', pos: [92, -128, -22], mag: 0.13, color: '#98ccff', dist: '863 ly' },
      { name: 'Hatysa', bayer: 'ι Ori', pos: [-12, -74, -75], mag: 2.77, color: '#a8d2ff', dist: '1.344 ly' },
      // Cung & Khiên Orion
      { name: 'Pi³ Ori (Tabit)', bayer: 'π³ Ori', pos: [148, 72, 95], mag: 3.19, color: '#fff4d8', dist: '26 ly' },
      { name: 'Pi⁴ Ori', bayer: 'π⁴ Ori', pos: [158, 36, -32], mag: 3.69, color: '#b8d8ff', dist: '1.050 ly' },
      { name: 'Pi⁵ Ori', bayer: 'π⁵ Ori', pos: [152, -4, -68], mag: 3.72, color: '#b2d4ff', dist: '1.340 ly' },
      { name: 'Mu Ori', bayer: 'μ Ori', pos: [-134, 148, 84], mag: 4.12, color: '#eef4ff', dist: '155 ly' },
      { name: 'Chi¹ Ori', bayer: 'χ¹ Ori', pos: [-144, 188, 92], mag: 4.39, color: '#fff3d4', dist: '28 ly' },
    ],
    lines: [
      [0, 1], [1, 2], [0, 5], [2, 3],
      [3, 4], [4, 5],
      [5, 6], [3, 7], [6, 7],
      [4, 8],
      [2, 9], [9, 10], [10, 11],
      [0, 12], [12, 13],
    ],
    deepSkyObjects: [
      // Tinh vân Orion M42 trên thanh kiếm
      { type: 'nebula_glow', name: 'M42 Orion', pos: [-10, -64, -72], scale: 82, inner: 'rgba(255,135,220,0.85)', mid: 'rgba(135,190,255,0.42)' },
      // Tinh vân Đầu Ngựa & Ngọn Lửa cạnh Alnitak
      { type: 'nebula_glow', name: 'Flame & Horsehead', pos: [-44, -30, -62], scale: 52, inner: 'rgba(255,95,120,0.72)', mid: 'rgba(220,65,90,0.28)' },
      // Vòng cung hydro Barnard's Loop ôm trọn phía đông Orion
      { type: 'arc_nebula', pos: [-20, -15, -60], radius: 145, startAngle: -1.15, endAngle: 1.05, color: '#ff4268' },
    ],
  },
  {
    id: 'const_ursa_major',
    name: 'Chòm Sao Đại Hùng (Bắc Đẩu)',
    enName: 'Ursa Major · Big Dipper & Moving Group',
    category: 'Chòm Sao · Bắc Thiên Cực',
    group: 'constellation',
    dotColor: '#a6dcff',
    position: [1150, 2950, -950],
    viewOffset: [0, 15, 580],
    closeViewOffset: [0, 8, 320],
    labelOffset: 225,
    paper: 'King et al., AJ 2003 (Ursa Major Moving Group) · Gaia DR3',
    description:
      'Chòm sao lớn thứ 3 trên bầu trời, nổi danh với nhóm 7 ngôi sao Bắc Đẩu Thất Tinh (Big Dipper) dùng để định vị Sao Bắc Cực hàng nghìn năm qua. 5 ngôi sao giữa của Bắc Đẩu (từ Merak đến Mizar) thực sự cùng sinh ra trong một cụm sao mở cách đây 400 triệu năm và đang di chuyển chung hướng trong Ngân Hà!',
    stats: [
      { label: 'Sao sáng nhất', value: 'Alioth (1,77 mag)' },
      { label: 'Cặp sao nổi tiếng', value: 'Mizar & Alcor' },
      { label: 'Khoảng cách nhóm', value: '78 – 124 ly' },
      { label: 'Thiên hà trong vùng', value: 'M81, M82, M101' },
    ],
    extra: 'Mizar là hệ 4 sao và Alcor là hệ 2 sao — cặp Mizar–Alcor tạo nên hệ 6 sao huyền thoại từng được dùng làm bài kiểm tra thị lực cổ đại.',
    stars: [
      // 7 sao Bắc Đẩu Thất Tinh
      { name: 'Dubhe', bayer: 'α UMa', pos: [-112, 86, -42], mag: 1.79, color: '#ffbe78', dist: '123 ly' },
      { name: 'Merak', bayer: 'β UMa', pos: [-106, 16, 26], mag: 2.37, color: '#d8eaff', dist: '79 ly' },
      { name: 'Phecda', bayer: 'γ UMa', pos: [-26, 2, 22], mag: 2.44, color: '#d4e8ff', dist: '83 ly' },
      { name: 'Megrez', bayer: 'δ UMa', pos: [-12, 58, 25], mag: 3.31, color: '#dceeff', dist: '81 ly' },
      { name: 'Alioth', bayer: 'ε UMa', pos: [54, 72, 22], mag: 1.77, color: '#e4f0ff', dist: '82 ly' },
      { name: 'Mizar & Alcor', bayer: 'ζ UMa', pos: [112, 84, 24], mag: 2.23, color: '#e2f0ff', dist: '78 ly' },
      { name: 'Alkaid', bayer: 'η UMa', pos: [178, 52, -18], mag: 1.86, color: '#a8d2ff', dist: '104 ly' },
      // Đầu & Chân Đại Hùng
      { name: 'Muscida', bayer: 'ο UMa', pos: [-186, 82, -78], mag: 3.35, color: '#ffd996', dist: '184 ly' },
      { name: 'Talitha', bayer: 'ι UMa', pos: [-168, -44, 65], mag: 3.14, color: '#e8f0ff', dist: '48 ly' },
      { name: 'Tania Australis', bayer: 'μ UMa', pos: [-54, -96, -95], mag: 3.05, color: '#ff8a54', dist: '230 ly' },
      { name: 'Alula Borealis', bayer: 'ν UMa', pos: [18, -112, -130], mag: 3.48, color: '#ffbd72', dist: '400 ly' },
    ],
    lines: [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [3, 4], [4, 5], [5, 6],
      [0, 7], [7, 8], [8, 1],
      [2, 9], [9, 10],
    ],
    deepSkyObjects: [
      // Tinh vân Cú Mèo M97 cạnh Merak
      { type: 'ring_nebula', name: 'M97 Owl Nebula', pos: [-84, -8, 10], scale: 26, inner: '#62f5ff', outer: '#3296ff' },
      // Cặp thiên hà M81 & M82 phía trên Dubhe
      { type: 'nebula_glow', name: 'M81 & M82', pos: [-146, 134, -65], scale: 56, inner: 'rgba(255,235,195,0.75)', mid: 'rgba(130,175,255,0.32)' },
    ],
  },
  {
    id: 'const_cassiopeia',
    name: 'Chòm Sao Tiên Hậu (Cassiopeia)',
    enName: 'Cassiopeia · The Cosmic W & Cas A Remnant',
    category: 'Chòm Sao · Mặt phẳng Ngân Hà Bắc',
    group: 'constellation',
    dotColor: '#ffd485',
    position: [-1350, 2850, -1050],
    viewOffset: [0, 12, 520],
    closeViewOffset: [0, 6, 285],
    labelOffset: 205,
    paper: 'Milisavljevic et al., ApJL 2024 (JWST Cas A) · Gaia DR3',
    description:
      'Dải chữ W (hoặc M) rực sáng vắt ngang Dải Ngân Hà phương Bắc. Bên cạnh 5 ngôi sao biểu tượng Schedar, Caph, Gamma Cas, Ruchbah và Segin, vùng trời Tiên Hậu chứa tàn tích siêu tân tinh Cassiopeia A (Cas A) rực rỡ vừa được kính JWST chụp chi tiết chưa từng có cùng cặp Tinh vân Trái Tim & Linh Hồn.',
    stats: [
      { label: 'Sao sáng nhất', value: 'Schedar (2,24 mag)' },
      { label: 'Sao biến quang', value: 'γ Cas (Sao Be)' },
      { label: 'Tàn tích JWST', value: 'Cassiopeia A (11.000 ly)' },
      { label: 'Chiều sâu 5 sao', value: '55 – 613 ly' },
    ],
    extra: 'Nếu đứng trên hành tinh quay quanh Alpha Centauri nhìn về phía Mặt Trời, Mặt Trời của chúng ta sẽ xuất hiện như ngôi sao thứ 6 kéo dài chữ W của chòm Tiên Hậu!',
    stars: [
      { name: 'Caph', bayer: 'β Cas', pos: [-152, 42, 78], mag: 2.27, color: '#fff5d8', dist: '55 ly' },
      { name: 'Schedar', bayer: 'α Cas', pos: [-78, -56, 12], mag: 2.24, color: '#ffba66', dist: '228 ly' },
      { name: 'Gamma Cas', bayer: 'γ Cas', pos: [4, 24, -76], mag: 2.15, color: '#9cd0ff', dist: '550 ly' },
      { name: 'Ruchbah', bayer: 'δ Cas', pos: [82, -52, 56], mag: 2.68, color: '#dbeeff', dist: '99 ly' },
      { name: 'Segin', bayer: 'ε Cas', pos: [158, 48, -54], mag: 3.38, color: '#a8d2ff', dist: '442 ly' },
      { name: 'Achird', bayer: 'η Cas', pos: [-42, -10, 96], mag: 3.44, color: '#fff1c8', dist: '19,4 ly' },
    ],
    lines: [
      [0, 1], [1, 2], [2, 3], [3, 4],
    ],
    deepSkyObjects: [
      // Tàn tích siêu tân tinh Cassiopeia A (JWST 2023/2024: sắc cam-hồng-lục)
      { type: 'ring_nebula', name: 'Cas A (JWST)', pos: [-122, -26, -88], scale: 54, inner: '#ff8a48', outer: '#66ffd2' },
      // Tinh vân Trái Tim & Linh Hồn (IC 1805 / IC 1848) gần Segin
      { type: 'nebula_glow', name: 'Heart & Soul Nebulae', pos: [145, -18, -72], scale: 88, inner: 'rgba(255,90,150,0.68)', mid: 'rgba(180,45,110,0.28)' },
    ],
  },
  {
    id: 'const_scorpius',
    name: 'Chòm Sao Thiên Hạt (Scorpius)',
    enName: 'Scorpius · Antares & JWST Rho Ophiuchi Cloud',
    category: 'Chòm Sao · Hoàng đạo & Trung tâm Ngân Hà',
    group: 'constellation',
    dotColor: '#ff7048',
    position: [1450, -2450, 1450],
    viewOffset: [0, 12, 580],
    closeViewOffset: [0, 5, 320],
    labelOffset: 245,
    paper: 'Ohnaka et al., Nature 2017 (VLT Antares) · JWST Rho Ophiuchi 2023',
    description:
      'Hình dáng con bọ cạp uốn cong tuyệt mỹ vươn ngay sát trung tâm Dải Ngân Hà! Trái tim của Thiên Hạt là sao siêu khổng lồ đỏ rực Antares nằm kề phức hợp tinh vân đa sắc Rho Ophiuchi (bức ảnh kỷ niệm 1 năm của kính JWST) với sắc vàng hổ phách, xanh lam và hồng tía rực rỡ.',
    stats: [
      { label: 'Trái tim Bọ Cạp', value: 'Antares (680 R☉)' },
      { label: 'Vườn sao gần nhất', value: 'Rho Ophiuchi (390 ly)' },
      { label: 'Cụm sao sáng', value: 'M4, M6, M7' },
      { label: 'Ngòi Bọ Cạp', value: 'Shaula & Lesath' },
    ],
    extra: 'Tên "Antares" nghĩa là "Đối thủ của Sao Hỏa" (Anti-Ares) vì ánh sáng đỏ cam rực rỡ của nó thường sánh ngang Sao Hỏa trên đường hoàng đạo.',
    stars: [
      { name: 'Acrab', bayer: 'β Sco', pos: [118, 126, 22], mag: 2.62, color: '#a6d2ff', dist: '404 ly' },
      { name: 'Dschubba', bayer: 'δ Sco', pos: [110, 82, 16], mag: 2.32, color: '#a0ceff', dist: '490 ly' },
      { name: 'Pi Sco', bayer: 'π Sco', pos: [102, 34, 8], mag: 2.89, color: '#a4d0ff', dist: '590 ly' },
      { name: 'Alniyat', bayer: 'σ Sco', pos: [68, 76, -24], mag: 2.89, color: '#a8d2ff', dist: '696 ly' },
      { name: 'Antares', bayer: 'α Sco', pos: [42, 46, 0], mag: 0.96, color: '#ff6030', dist: '550 ly' },
      { name: 'Tau Sco', bayer: 'τ Sco', pos: [20, 14, 18], mag: 2.82, color: '#9ecbff', dist: '470 ly' },
      { name: 'Larawag', bayer: 'ε Sco', pos: [6, -48, 86], mag: 2.29, color: '#ffb96e', dist: '64 ly' },
      { name: 'Mu¹ Sco', bayer: 'μ¹ Sco', pos: [8, -104, 12], mag: 3.04, color: '#a8d2ff', dist: '500 ly' },
      { name: 'Zeta² Sco', bayer: 'ζ² Sco', pos: [-10, -148, 62], mag: 3.62, color: '#ffaa5c', dist: '150 ly' },
      { name: 'Sargas', bayer: 'θ Sco', pos: [-68, -158, 36], mag: 1.87, color: '#fff0c8', dist: '300 ly' },
      { name: 'Iota¹ Sco', bayer: 'ι¹ Sco', pos: [-106, -132, -105], mag: 3.03, color: '#fff3d4', dist: '1.800 ly' },
      { name: 'Girtab', bayer: 'κ Sco', pos: [-112, -92, 16], mag: 2.41, color: '#a6d2ff', dist: '480 ly' },
      { name: 'Shaula', bayer: 'λ Sco', pos: [-92, -62, -2], mag: 1.63, color: '#98ccff', dist: '570 ly' },
      { name: 'Lesath', bayer: 'υ Sco', pos: [-78, -68, -4], mag: 2.70, color: '#a2d0ff', dist: '580 ly' },
    ],
    lines: [
      [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6],
      [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13],
    ],
    deepSkyObjects: [
      // Mây phát xạ vàng hổ phách quanh Antares
      { type: 'nebula_glow', name: 'Antares Gold Cloud', pos: [42, 46, 0], scale: 88, inner: 'rgba(255,185,72,0.75)', mid: 'rgba(255,115,45,0.34)' },
      // Phức hợp Rho Ophiuchi đa sắc (JWST 2023) ngay phía trên Antares
      { type: 'nebula_glow', name: 'Rho Ophiuchi', pos: [62, 92, 26], scale: 95, inner: 'rgba(115,195,255,0.68)', mid: 'rgba(225,95,185,0.34)' },
      // Tinh vân Chân Mèo (Cat's Paw NGC 6334) cạnh ngòi Bọ Cạp
      { type: 'nebula_glow', name: "Cat's Paw Nebula", pos: [-66, -34, -40], scale: 62, inner: 'rgba(255,80,128,0.68)', mid: 'rgba(190,40,95,0.28)' },
    ],
  },
  {
    id: 'const_cygnus',
    name: 'Chòm Sao Thiên Nga (Cygnus)',
    enName: 'Cygnus · Northern Cross, Deneb & Sadr H-α',
    category: 'Chòm Sao · Nhánh Ngân Hà Thiên Nga',
    group: 'constellation',
    dotColor: '#a8d8ff',
    position: [3150, 1650, 520],
    viewOffset: [0, 15, 580],
    closeViewOffset: [0, 8, 320],
    labelOffset: 240,
    paper: 'Maíz Apellániz et al., A&A 2021 · Gaia DR3 Cygnus OB2',
    description:
      'Hình chữ thập phương Bắc (Northern Cross) sải cánh bay dọc theo Dải Ngân Hà rực rỡ. Đuôi Thiên Nga là siêu sao trắng Deneb sáng gấp 200.000 lần Mặt Trời, trái tim là Sadr chìm trong biển khí hydro đỏ rực IC 1318, và mỏ là cặp sao đôi sắc vàng–xanh ngọc nổi tiếng nhất bầu trời Albireo.',
    stats: [
      { label: 'Sao sáng nhất', value: 'Deneb (~200.000 L☉)' },
      { label: 'Khoảng cách Deneb', value: '~2.615 ly' },
      { label: 'Tinh vân nổi bật', value: 'Bắc Mỹ, Sadr, Mạng Nhện' },
      { label: 'Cặp sao đôi màu', value: 'Albireo (Vàng & Lam)' },
    ],
    extra: 'Vùng bầu trời chòm Thiên Nga cũng là nơi kính thiên văn Kepler phát hiện hơn 2.600 ngoại hành tinh đầu tiên và chứa Hố Đen Cygnus X-1!',
    stars: [
      { name: 'Deneb', bayer: 'α Cyg', pos: [-96, 118, -125], mag: 1.25, color: '#eef6ff', dist: '2.615 ly' },
      { name: 'Sadr', bayer: 'γ Cyg', pos: [-26, 36, -68], mag: 2.23, color: '#fff3d4', dist: '1.800 ly' },
      { name: 'Gienah', bayer: 'ε Cyg', pos: [-118, -28, 72], mag: 2.48, color: '#ffca82', dist: '73 ly' },
      { name: 'Fawaris', bayer: 'δ Cyg', pos: [62, 86, 48], mag: 2.87, color: '#d4e8ff', dist: '165 ly' },
      { name: 'Albireo', bayer: 'β Cyg', pos: [88, -112, 16], mag: 3.05, color: '#ffca6e', dist: '430 ly' },
      { name: 'Zeta Cyg', bayer: 'ζ Cyg', pos: [-174, -84, 54], mag: 3.21, color: '#ffd088', dist: '143 ly' },
      { name: 'Iota² Cyg', bayer: 'ι² Cyg', pos: [128, 134, 58], mag: 3.76, color: '#e4f0ff', dist: '121 ly' },
    ],
    lines: [
      [0, 1], [1, 4],
      [5, 2], [2, 1], [1, 3], [3, 6],
    ],
    deepSkyObjects: [
      // Tinh vân Sadr / Cánh Bướm (IC 1318) ôm quanh Sadr
      { type: 'nebula_glow', name: 'Sadr H-α Region', pos: [-26, 36, -68], scale: 110, inner: 'rgba(255,78,125,0.72)', mid: 'rgba(205,36,88,0.32)' },
      // Tinh vân Bắc Mỹ (NGC 7000) cạnh Deneb
      { type: 'nebula_glow', name: 'North America Nebula', pos: [-140, 128, -110], scale: 86, inner: 'rgba(255,95,140,0.68)', mid: 'rgba(170,45,105,0.28)' },
      // Tinh vân Mạng Nhện (Veil Nebula) gần Gienah
      { type: 'arc_nebula', pos: [-136, -54, 42], radius: 44, startAngle: 0.4, endAngle: 2.9, color: '#58e2ff' },
    ],
  },
  {
    id: 'const_crux',
    name: 'Chòm Sao Nam Thập Tự (Crux)',
    enName: 'Crux · Southern Cross, Jewel Box & Coalsack',
    category: 'Chòm Sao · Nam Thiên Cực',
    group: 'constellation',
    dotColor: '#ff9668',
    position: [-1150, -2850, 950],
    viewOffset: [0, 10, 480],
    closeViewOffset: [0, 5, 260],
    labelOffset: 205,
    paper: 'van Leeuwen, A&A 2007 (Hipparcos) · ESO VLT NGC 4755',
    description:
      'Chòm sao nhỏ nhất trong 88 chòm sao nhưng lại rực sáng và nổi tiếng bậc nhất bán cầu Nam! Bốn đỉnh chữ thập gồm 3 sao xanh trắng nóng rực (Acrux, Mimosa, Imai) tương phản mạnh với sao khổng lồ đỏ cam Gacrux, nằm kề cụm sao Hộp Châu Báu (Jewel Box) lấp lánh và đám mây bụi tối Tinh vân Túi Than (Coalsack).',
    stats: [
      { label: 'Sao sáng nhất', value: 'Acrux (0,76 mag)' },
      { label: 'Đỉnh đỏ nổi bật', value: 'Gacrux (88,6 ly)' },
      { label: 'Cụm sao đẹp nhất', value: 'Jewel Box (NGC 4755)' },
      { label: 'Tinh vân tối', value: 'Coalsack (600 ly)' },
    ],
    extra: 'Kéo dài trục dọc Gacrux → Acrux khoảng 4,5 lần sẽ chỉ thẳng tới Nam Thiên Cực — chiếc la bàn thiêng của các nhà hàng hải Nam bán cầu.',
    stars: [
      { name: 'Gacrux', bayer: 'γ Cru', pos: [4, 124, 62], mag: 1.63, color: '#ff7d42', dist: '88,6 ly' },
      { name: 'Acrux', bayer: 'α Cru', pos: [-4, -124, -14], mag: 0.76, color: '#9cd0ff', dist: '321 ly' },
      { name: 'Mimosa', bayer: 'β Cru', pos: [-88, 16, -2], mag: 1.25, color: '#98ccff', dist: '280 ly' },
      { name: 'Imai', bayer: 'δ Cru', pos: [82, 32, -24], mag: 2.79, color: '#a8d4ff', dist: '345 ly' },
      { name: 'Ginan', bayer: 'ε Cru', pos: [44, -36, 12], mag: 3.58, color: '#ffb86e', dist: '228 ly' },
    ],
    lines: [
      [0, 1], [2, 3],
    ],
    deepSkyObjects: [
      // Cụm sao Hộp Châu Báu (Jewel Box NGC 4755) nhiều màu cạnh Mimosa
      { type: 'star_cluster', name: 'Jewel Box (NGC 4755)', pos: [-108, -8, -40], radius: 24, count: 65, colors: ['#82d4ff', '#ff7d47', '#ffffff', '#ffd275'] },
      // Tinh vân tối Túi Than (Coalsack) ở góc dưới trái chữ thập
      { type: 'dark_nebula', name: 'Coalsack Nebula', pos: [-68, -74, -32], scale: 118 },
    ],
  },
  {
    id: 'const_taurus',
    name: 'Chòm Sao Kim Ngưu (Taurus)',
    enName: 'Taurus · Aldebaran, Pleiades (M45) & Crab Nebula (M1)',
    category: 'Chòm Sao · Hoàng đạo & Cụm Thất Nữ',
    group: 'constellation',
    dotColor: '#66c2ff',
    position: [-3180, 1450, 420],
    viewOffset: [0, 12, 560],
    closeViewOffset: [0, 6, 305],
    labelOffset: 235,
    paper: 'Melis et al., Science 2014 (VLBI Pleiades) · JWST Crab Nebula 2023',
    description:
      'Một trong những chòm sao cổ xưa nhất nhân loại từng khắc lên hang động Lascaux cách đây 17.000 năm! Khuôn mặt chữ V của bò rừng là cụm sao mở Hyades gần Trái Đất nhất với "mắt đỏ" Aldebaran rực lửa, trên vai là cụm sao Thất Nữ Pleiades (M45) phủ màn sương phản xạ xanh ngọc, và cạnh mũi sừng Tianguan là Tinh vân Con Cua (M1).',
    stats: [
      { label: 'Mắt Kim Ngưu', value: 'Aldebaran (65 ly)' },
      { label: 'Cụm Thất Nữ M45', value: '444 ly (>1.000 sao)' },
      { label: 'Cụm Hyades', value: '153 ly (gần nhất)' },
      { label: 'Siêu tân tinh 1054', value: 'Crab Nebula (M1)' },
    ],
    extra: 'Cụm Pleiades (M45) đang tình cờ lướt xuyên qua một đám mây bụi liên sao, khiến ánh sáng xanh cực mạnh của các sao trẻ chiếu rọi tạo thành màn sương lam ngọc huyền ảo.',
    stars: [
      { name: 'Aldebaran', bayer: 'α Tau', pos: [14, -4, 88], mag: 0.86, color: '#ff8a48', dist: '65 ly' },
      { name: 'Ain', bayer: 'ε Tau', pos: [44, 34, 48], mag: 3.53, color: '#ffc97a', dist: '146 ly' },
      { name: 'Prima Hyadum', bayer: 'γ Tau', pos: [68, -6, 44], mag: 3.65, color: '#ffd082', dist: '154 ly' },
      { name: 'Secunda Hyadum', bayer: 'δ¹ Tau', pos: [54, 16, 45], mag: 3.77, color: '#ffd286', dist: '153 ly' },
      { name: 'Theta² Tau', bayer: 'θ² Tau', pos: [34, -14, 46], mag: 3.40, color: '#eef4ff', dist: '150 ly' },
      { name: 'Elnath', bayer: 'β Tau', pos: [-112, 92, 54], mag: 1.65, color: '#b4d8ff', dist: '134 ly' },
      { name: 'Tianguan', bayer: 'ζ Tau', pos: [-126, 26, -42], mag: 3.01, color: '#a2d0ff', dist: '445 ly' },
      { name: 'Alcyone (M45)', bayer: 'η Tau', pos: [148, 86, -44], mag: 2.87, color: '#78c8ff', dist: '444 ly' },
      { name: 'Lambda Tau', bayer: 'λ Tau', pos: [122, -48, -56], mag: 3.47, color: '#aad2ff', dist: '480 ly' },
      { name: 'Xi Tau', bayer: 'ξ Tau', pos: [164, -84, 18], mag: 3.73, color: '#b8daff', dist: '222 ly' },
    ],
    lines: [
      [5, 1], [1, 3], [3, 2], [2, 4], [4, 0], [0, 6],
      [2, 8], [8, 9],
      [1, 7],
    ],
    deepSkyObjects: [
      // Cụm sao Thất Nữ Pleiades (M45) với tinh vân phản xạ xanh ngọc
      { type: 'star_cluster', name: 'Pleiades (M45)', pos: [148, 86, -44], radius: 34, count: 55, colors: ['#78c8ff', '#a8e2ff', '#ffffff'] },
      { type: 'nebula_glow', name: 'Merope Reflection Nebula', pos: [148, 86, -44], scale: 95, inner: 'rgba(100,195,255,0.78)', mid: 'rgba(40,120,245,0.34)' },
      // Tinh vân Con Cua (Crab Nebula M1 — JWST 2023) ngay trên mũi sừng Tianguan
      { type: 'ring_nebula', name: 'Crab Nebula (M1)', pos: [-138, 42, -95], scale: 42, inner: '#68e8ff', outer: '#ff643c' },
    ],
  },
  {
    id: 'const_lyra',
    name: 'Chòm Sao Thiên Cầm (Lyra)',
    enName: 'Lyra · Vega & JWST Ring Nebula (M57)',
    category: 'Chòm Sao · Tam Giác Mùa Hè',
    group: 'constellation',
    dotColor: '#7be4ff',
    position: [1650, 2350, 1750],
    viewOffset: [0, 12, 480],
    closeViewOffset: [0, 6, 255],
    labelOffset: 205,
    paper: 'Wesson et al., MNRAS 2024 (JWST M57) · Su et al., ApJ 2024 (JWST Vega)',
    description:
      'Chiếc đàn hạc thiên cầu nhỏ nhắn nhưng chứa hai biểu tượng lớn của vật lý thiên văn: ngôi sao Chức Nữ (Vega) xanh trắng chói lòa — chuẩn mực độ sáng cấp 0 của toàn ngành thiên văn — và Tinh vân Chiếc Nhẫn (M57) phát sáng ngọc lam–vàng đồng nằm chính giữa cặp sao Sheliak và Sulafat.',
    stats: [
      { label: 'Sao Chức Nữ', value: 'Vega (0,03 mag, 25 ly)' },
      { label: 'Tinh vân hành tinh', value: 'Ring Nebula M57' },
      { label: 'Đĩa bụi JWST 2024', value: 'Quanh Vega (170 AU)' },
      { label: 'Hệ 4 sao nổi tiếng', value: 'Epsilon Lyrae (Double-Double)' },
    ],
    extra: 'Nhờ hiện tượng tiến động trục Trái Đất, khoảng 12.000 năm nữa Vega sẽ thay thế Polaris trở thành Sao Bắc Cực rực sáng nhất của nhân loại!',
    stars: [
      { name: 'Vega (Chức Nữ)', bayer: 'α Lyr', pos: [42, 114, 92], mag: 0.03, color: '#bfe6ff', dist: '25 ly' },
      { name: 'Epsilon Lyrae', bayer: 'ε Lyr', pos: [14, 134, 46], mag: 4.67, color: '#e6f2ff', dist: '162 ly' },
      { name: 'Zeta¹ Lyrae', bayer: 'ζ¹ Lyr', pos: [8, 72, 48], mag: 4.34, color: '#e8f2ff', dist: '154 ly' },
      { name: 'Delta² Lyrae', bayer: 'δ² Lyr', pos: [-56, 62, -62], mag: 4.22, color: '#ff8a54', dist: '900 ly' },
      { name: 'Sheliak', bayer: 'β Lyr', pos: [12, -56, -72], mag: 3.52, color: '#a8d2ff', dist: '960 ly' },
      { name: 'Sulafat', bayer: 'γ Lyr', pos: [-58, -76, -34], mag: 3.25, color: '#c4e2ff', dist: '620 ly' },
    ],
    lines: [
      [0, 1], [1, 2], [2, 0],
      [2, 3], [3, 5], [5, 4], [4, 2],
    ],
    deepSkyObjects: [
      // Tinh vân Chiếc Nhẫn M57 (JWST NIRCam/MIRI) nằm giữa Sheliak và Sulafat!
      { type: 'ring_nebula', name: 'Ring Nebula (M57)', pos: [-22, -66, -98], scale: 48, inner: '#4ff5ff', outer: '#ff8838' },
    ],
  },
  {
    id: 'const_gemini',
    name: 'Chòm Sao Song Tử (Gemini)',
    enName: 'Gemini · Castor Sextuple, Pollux & Jellyfish Nebula',
    category: 'Chòm Sao · Hoàng đạo mùa Đông',
    group: 'constellation',
    dotColor: '#ffd98a',
    position: [-1750, 2150, 1850],
    viewOffset: [0, 14, 560],
    closeViewOffset: [0, 7, 305],
    labelOffset: 235,
    paper: 'Torres et al., ApJ 2022 (Castor 6-Star) · Hatzes et al., A&A 2006 (Pollux b)',
    description:
      'Hai anh em song sinh đứng song song trên đường hoàng đạo với hai đỉnh đầu cực sáng: Pollux (sao khổng lồ vàng cam có ngoại hành tinh khí khổng lồ Thestias) và Castor (một hệ 6 ngôi sao quay quanh nhau cực kỳ hiếm gặp). Dưới chân Castor còn ẩn chứa Tinh vân Con Sứa (IC 443) phát sáng hồng rực.',
    stats: [
      { label: 'Sao sáng nhất', value: 'Pollux (1,14 mag, 34 ly)' },
      { label: 'Hệ 6 sao Castor', value: '51 ly (3 cặp đôi)' },
      { label: 'Mưa sao băng', value: 'Geminids (tháng 12)' },
      { label: 'Tàn tích siêu tân tinh', value: 'Jellyfish Nebula IC 443' },
    ],
    extra: 'Hành tinh lùn Sao Diêm Vương đã được nhà thiên văn Clyde Tombaugh phát hiện lần đầu năm 1930 khi nó đang nằm ngay bên cạnh ngôi sao Wasat của chòm Song Tử.',
    stars: [
      { name: 'Castor', bayer: 'α Gem', pos: [-56, 134, 72], mag: 1.58, color: '#dceeff', dist: '51 ly' },
      { name: 'Pollux', bayer: 'β Gem', pos: [-112, 86, 86], mag: 1.14, color: '#ffbe70', dist: '34 ly' },
      { name: 'Mebsuta', bayer: 'ε Gem', pos: [38, 46, -54], mag: 3.06, color: '#ffd27d', dist: '840 ly' },
      { name: 'Wasat', bayer: 'δ Gem', pos: [-46, -8, 66], mag: 3.53, color: '#fff2d2', dist: '60 ly' },
      { name: 'Mekbuda', bayer: 'ζ Gem', pos: [-6, -56, -78], mag: 3.79, color: '#ffe59c', dist: '1.200 ly' },
      { name: 'Alhena', bayer: 'γ Gem', pos: [48, -112, 34], mag: 1.93, color: '#e4f0ff', dist: '109 ly' },
      { name: 'Tejat', bayer: 'μ Gem', pos: [102, -32, 8], mag: 2.87, color: '#ff7d48', dist: '230 ly' },
      { name: 'Propus', bayer: 'η Gem', pos: [134, -46, -16], mag: 3.31, color: '#ff7a44', dist: '380 ly' },
      { name: 'Kappa Gem', bayer: 'κ Gem', pos: [-118, 12, 32], mag: 3.57, color: '#ffd080', dist: '141 ly' },
    ],
    lines: [
      [0, 1], [0, 2], [2, 6], [6, 7],
      [1, 3], [3, 4], [4, 5],
      [1, 8], [2, 3],
    ],
    deepSkyObjects: [
      // Tinh vân Con Sứa (Jellyfish Nebula IC 443) cạnh Propus
      { type: 'nebula_glow', name: 'Jellyfish Nebula (IC 443)', pos: [138, -28, -45], scale: 72, inner: 'rgba(255,95,145,0.72)', mid: 'rgba(185,40,95,0.3)' },
      // Tinh vân Eskimo (NGC 2392) gần Wasat
      { type: 'ring_nebula', name: 'Eskimo Nebula', pos: [-66, -18, -25], scale: 26, inner: '#72f0ff', outer: '#ffb45c' },
    ],
  },
  {
    id: 'const_canis_major',
    name: 'Chòm Sao Đại Khuyển (Canis Major)',
    enName: 'Canis Major · Sirius & Thor’s Helmet Nebula',
    category: 'Chòm Sao · Ngôi sao sáng nhất bầu trời',
    group: 'constellation',
    dotColor: '#8cd4ff',
    position: [250, -2150, 2550],
    viewOffset: [0, 12, 540],
    closeViewOffset: [0, 6, 295],
    labelOffset: 230,
    paper: 'Bond et al., ApJ 2017 (Hubble Sirius) · ESO VLT NGC 2359',
    description:
      'Chú chó săn trung thành bám gót Thợ Săn Orion, dẫn đầu bởi Thiên Lang (Sirius) — ngôi sao sáng nhất toàn bộ bầu trời đêm Trái Đất (-1,46 mag). Chòm sao còn sở hữu các sao siêu khổng lồ khổng lồ như Wezen, Aludra, Adhara và tinh vân bong bóng Mũ Thần Sấm (Thor’s Helmet NGC 2359).',
    stats: [
      { label: 'Sao sáng nhất trời', value: 'Sirius (-1,46 mag)' },
      { label: 'Nguồn cực tím mạnh nhất', value: 'Adhara (430 ly)' },
      { label: 'Tinh vân Wolf-Rayet', value: "Thor's Helmet NGC 2359" },
      { label: 'Siêu sao cực đại', value: 'VY Canis Majoris' },
    ],
    extra: 'Cách đây khoảng 4,7 triệu năm, ngôi sao Adhara (ε CMa) từng tiến gần Trái Đất chỉ 34 năm ánh sáng và chiếu sáng gấp 15 lần Sao Thiên Lang ngày nay!',
    stars: [
      { name: 'Sirius (Thiên Lang)', bayer: 'α CMa', pos: [34, 108, 108], mag: -1.46, color: '#bfe4ff', dist: '8,6 ly' },
      { name: 'Mirzam', bayer: 'β CMa', pos: [108, 72, -16], mag: 1.98, color: '#9ecbff', dist: '500 ly' },
      { name: 'Muliphein', bayer: 'γ CMa', pos: [-26, 114, -8], mag: 4.11, color: '#a8d2ff', dist: '440 ly' },
      { name: 'Wezen', bayer: 'δ CMa', pos: [-46, -24, -108], mag: 1.83, color: '#fff2c4', dist: '1.600 ly' },
      { name: 'Adhara', bayer: 'ε CMa', pos: [12, -92, -6], mag: 1.50, color: '#96caff', dist: '430 ly' },
      { name: 'Aludra', bayer: 'η CMa', pos: [-106, -98, -124], mag: 2.45, color: '#a2d2ff', dist: '2.000 ly' },
      { name: 'Furud', bayer: 'ζ CMa', pos: [104, -108, 8], mag: 3.02, color: '#a6d2ff', dist: '362 ly' },
      { name: 'Omicron² CMa', bayer: 'ο² CMa', pos: [-26, 22, -118], mag: 3.02, color: '#9ecbff', dist: '2.800 ly' },
    ],
    lines: [
      [1, 0], [0, 2], [0, 7], [7, 3],
      [3, 4], [3, 5], [4, 6],
    ],
    deepSkyObjects: [
      // Tinh vân Mũ Thần Sấm (Thor's Helmet NGC 2359) phía trên bên trái Sirius
      { type: 'ring_nebula', name: "Thor's Helmet (NGC 2359)", pos: [-78, 134, -85], scale: 54, inner: '#48f2ff', outer: '#3278ff' },
      // Cụm sao mở M41 ngay phía dưới Sirius
      { type: 'star_cluster', name: 'M41 Open Cluster', pos: [30, 48, -55], radius: 26, count: 48, colors: ['#a6d8ff', '#ffd280', '#ffffff'] },
    ],
  },
  {
    id: 'const_sagittarius',
    name: 'Chòm Sao Nhân Mã (Ấm Trà)',
    enName: 'Sagittarius · The Teapot, Lagoon (M8) & Galactic Center',
    category: 'Chòm Sao · Hướng về Trung tâm Ngân Hà',
    group: 'constellation',
    dotColor: '#ff96b8',
    position: [2550, -2250, -1350],
    viewOffset: [0, 12, 560],
    closeViewOffset: [0, 6, 305],
    labelOffset: 235,
    paper: 'Gaia DR3 · Hubble Lagoon Nebula (M8) & Trifid Nebula (M20)',
    description:
      'Chòm sao rực rỡ nhất hướng nhìn thẳng vào trái tim Dải Ngân Hà! Nhóm sao chính tạo hình chiếc "Ấm Trà" (The Teapot) như đang rót dòng hơi sáng rực là Dải Ngân Hà cùng hai tinh vân phát xạ danh tiếng: Tinh vân Đầm Phá (Lagoon M8) và Tinh vân Ba Thùy (Trifid M20).',
    stats: [
      { label: 'Sao sáng nhất', value: 'Kaus Australis (1,85 mag)' },
      { label: 'Điểm đặc biệt', value: 'Chứa Tâm Ngân Hà Sgr A*' },
      { label: 'Tinh vân nổi tiếng', value: 'Lagoon M8 & Trifid M20' },
      { label: 'Cụm sao cầu', value: 'M22 (10.600 ly)' },
    ],
    extra: 'Ngay phía trên vòi Ấm Trà (Alnasl) là hướng chính xác tới Hố Đen siêu khối lượng Sagittarius A* nằm cách chúng ta 26.670 năm ánh sáng!',
    stars: [
      { name: 'Alnasl (Vòi Ấm)', bayer: 'γ² Sgr', pos: [112, -26, 62], mag: 2.98, color: '#ffc274', dist: '97 ly' },
      { name: 'Kaus Media', bayer: 'δ Sgr', pos: [66, -34, -18], mag: 2.72, color: '#ffad5c', dist: '348 ly' },
      { name: 'Kaus Australis', bayer: 'ε Sgr', pos: [48, -112, 46], mag: 1.85, color: '#bfe2ff', dist: '143 ly' },
      { name: 'Kaus Borealis', bayer: 'λ Sgr', pos: [38, 42, 74], mag: 2.82, color: '#ffbe6e', dist: '78 ly' },
      { name: 'Phi Sgr', bayer: 'φ Sgr', pos: [-26, -12, 12], mag: 3.17, color: '#b4d8ff', dist: '239 ly' },
      { name: 'Nunki', bayer: 'σ Sgr', pos: [-68, 22, 16], mag: 2.05, color: '#9cd0ff', dist: '228 ly' },
      { name: 'Ascella', bayer: 'ζ Sgr', pos: [-56, -86, 68], mag: 2.60, color: '#dceeff', dist: '88 ly' },
      { name: 'Tau Sgr (Quai Ấm)', bayer: 'τ Sgr', pos: [-112, -32, 54], mag: 3.32, color: '#ffba68', dist: '122 ly' },
    ],
    lines: [
      [0, 1], [1, 2], [2, 6], [6, 4], [4, 1],
      [1, 3], [3, 4], [4, 5], [5, 7], [7, 6], [0, 3],
    ],
    deepSkyObjects: [
      // Tinh vân Đầm Phá (Lagoon M8) & Ba Thùy (Trifid M20) bốc lên như hơi nước từ vòi Ấm Trà!
      { type: 'nebula_glow', name: 'Lagoon Nebula (M8)', pos: [122, 54, -85], scale: 96, inner: 'rgba(255,95,165,0.82)', mid: 'rgba(215,45,115,0.34)' },
      { type: 'nebula_glow', name: 'Trifid Nebula (M20)', pos: [134, 98, -95], scale: 62, inner: 'rgba(110,200,255,0.78)', mid: 'rgba(240,85,155,0.34)' },
      // Cụm sao cầu khổng lồ M22 phía trên nắp Ấm Trà
      { type: 'star_cluster', name: 'M22 Globular Cluster', pos: [4, 78, -68], radius: 28, count: 72, colors: ['#ffe4a8', '#fff4d4', '#ffd07a'] },
    ],
  },
  {
    id: 'const_leo',
    name: 'Chòm Sao Sư Tử (Leo)',
    enName: 'Leo · Regulus, The Sickle & Leo Triplet Galaxies',
    category: 'Chòm Sao · Hoàng đạo mùa Xuân',
    group: 'constellation',
    dotColor: '#ffd478',
    position: [-2550, 2180, -1380],
    viewOffset: [0, 12, 560],
    closeViewOffset: [0, 6, 305],
    labelOffset: 230,
    paper: 'McAlister et al., ApJ 2005 (CHARA Regulus) · Hubble Leo Triplet',
    description:
      'Chòm sao hoàng đạo uy nghi mang hình chiếc "Liềm" (The Sickle) làm đầu và bờm sư tử, dẫn đầu bởi ngôi sao xanh trắng Regulus — ngôi sao tự quay điên cuồng 15,9 giờ/vòng khiến thân nó phình dẹt gần mức tự xé tan! Dưới bụng Sư Tử là cụm Bộ Ba Thiên Hà nổi tiếng Leo Triplet (M65, M66, NGC 3628).',
    stats: [
      { label: 'Trái tim Sư Tử', value: 'Regulus (79 ly)' },
      { label: 'Sao đôi vàng rực', value: 'Algieba (130 ly)' },
      { label: 'Đuôi Sư Tử', value: 'Denebola (36 ly)' },
      { label: 'Cụm thiên hà', value: 'Leo Triplet (35 triệu ly)' },
    ],
    extra: 'Mưa sao băng Leonids lừng danh mỗi tháng 11 tỏa ra ngay từ phần đầu chiếc Liềm của chòm Sư Tử, từng tạo nên bão sao băng hàng chục nghìn vệt mỗi giờ!',
    stars: [
      { name: 'Regulus', bayer: 'α Leo', pos: [74, -42, 68], mag: 1.36, color: '#a8d6ff', dist: '79 ly' },
      { name: 'Eta Leo', bayer: 'η Leo', pos: [78, 12, -108], mag: 3.48, color: '#e6f2ff', dist: '1.270 ly' },
      { name: 'Algieba', bayer: 'γ Leo', pos: [62, 56, 42], mag: 2.01, color: '#ffc46e', dist: '130 ly' },
      { name: 'Adhafera', bayer: 'ζ Leo', pos: [88, 92, -16], mag: 3.44, color: '#fff2d0', dist: '274 ly' },
      { name: 'Rasalas', bayer: 'μ Leo', pos: [122, 114, 48], mag: 3.88, color: '#ffb866', dist: '124 ly' },
      { name: 'Algenubi', bayer: 'ε Leo', pos: [148, 86, -8], mag: 2.98, color: '#ffd482', dist: '247 ly' },
      { name: 'Zosma', bayer: 'δ Leo', pos: [-56, 54, 78], mag: 2.56, color: '#e2f0ff', dist: '58 ly' },
      { name: 'Chertan', bayer: 'θ Leo', pos: [-62, -12, 26], mag: 3.33, color: '#dceeff', dist: '165 ly' },
      { name: 'Denebola', bayer: 'β Leo', pos: [-156, 2, 92], mag: 2.14, color: '#dff0ff', dist: '36 ly' },
    ],
    lines: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5],
      [2, 6], [6, 7], [7, 0], [6, 8], [7, 8],
    ],
    deepSkyObjects: [
      // Bộ ba thiên hà Leo Triplet (M65, M66, NGC 3628) ngay dưới Chertan
      { type: 'nebula_glow', name: 'Leo Triplet (M65/M66)', pos: [-78, -68, -75], scale: 74, inner: 'rgba(255,235,195,0.78)', mid: 'rgba(135,180,255,0.34)' },
    ],
  },
  {
    id: 'const_andromeda',
    name: 'Chòm Sao Tiên Nữ (Andromeda)',
    enName: 'Andromeda · Alpheratz, Almach & M31 Gateway',
    category: 'Chòm Sao · Cánh cổng tới Thiên Hà M31',
    group: 'constellation',
    dotColor: '#c4a6ff',
    position: [2480, 2280, -1420],
    viewOffset: [0, 12, 560],
    closeViewOffset: [0, 6, 305],
    labelOffset: 230,
    paper: 'Gaia DR3 · Dalcanton et al., ApJS 2012 (M31) · Hubble NGC 7662',
    description:
      'Dải sao thanh mảnh hình chữ A nối dài từ góc đông bắc Hình Vuông Pegasus (Alpheratz) qua Mirach tới sao đôi vàng–lam ngọc nổi tiếng Almach! Từ sao Mirach nhích lên qua Mu Andromedae chính là "cánh cổng" chỉ thẳng tới Thiên Hà Tiên Nữ (M31) — vật thể xa nhất mắt thường có thể thấy.',
    stats: [
      { label: 'Sao sáng nhất', value: 'Alpheratz (2,06 mag)' },
      { label: 'Sao đôi sắc màu', value: 'Almach (Hệ 4 sao)' },
      { label: 'Thiên hà biểu tượng', value: 'Andromeda M31 (2,5M ly)' },
      { label: 'Tinh vân hành tinh', value: 'Blue Snowball NGC 7662' },
    ],
    extra: 'Almach (γ Andromedae) thực chất là một hệ 4 ngôi sao gồm một sao khổng lồ vàng kim rực rỡ sánh đôi cùng cụm 3 sao xanh lam ngọc tuyệt đẹp!',
    stars: [
      { name: 'Alpheratz', bayer: 'α And', pos: [148, -28, 56], mag: 2.06, color: '#b8dcff', dist: '97 ly' },
      { name: 'Delta And', bayer: 'δ And', pos: [78, -22, 52], mag: 3.27, color: '#ffbe70', dist: '105 ly' },
      { name: 'Mirach', bayer: 'β And', pos: [2, -8, 12], mag: 2.06, color: '#ff7d48', dist: '197 ly' },
      { name: 'Almach', bayer: 'γ And', pos: [-112, 34, -44], mag: 2.10, color: '#ffbe68', dist: '350 ly' },
      { name: 'Mu And', bayer: 'μ And', pos: [18, 44, 42], mag: 3.86, color: '#e2f0ff', dist: '130 ly' },
      { name: 'Nu And', bayer: 'ν And', pos: [34, 88, -68], mag: 4.53, color: '#a8d4ff', dist: '620 ly' },
      { name: 'Pi And', bayer: 'π And', pos: [88, 32, -82], mag: 4.34, color: '#a4d0ff', dist: '598 ly' },
      { name: 'Upsilon And', bayer: 'υ And', pos: [-66, 52, 84], mag: 4.09, color: '#fff3d4', dist: '44 ly' },
    ],
    lines: [
      [0, 1], [1, 2], [2, 3],
      [2, 4], [4, 5],
      [0, 6], [6, 4],
      [4, 7], [7, 3],
    ],
    deepSkyObjects: [
      // Đĩa thiên hà Tiên Nữ M31 ngay cạnh Nu Andromedae!
      { type: 'nebula_glow', name: 'M31 Andromeda Galaxy', pos: [48, 108, -95], scale: 112, inner: 'rgba(255,244,215,0.88)', mid: 'rgba(180,145,255,0.42)' },
      // Tinh vân Quả Cầu Tuyết Xanh (Blue Snowball NGC 7662)
      { type: 'ring_nebula', name: 'Blue Snowball (NGC 7662)', pos: [142, 82, -55], scale: 34, inner: '#4ff2ff', outer: '#3b82ff' },
    ],
  },
];
