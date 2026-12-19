# Bản Đồ Vũ Trụ 3D — Cosmos Atlas (Hệ Mặt Trời & Vũ Trụ Sâu)

Dự án mô phỏng 3D tương tác toàn bộ **Hệ Mặt Trời** cùng **30 kỳ quan vũ trụ có thật trong các bài báo khoa học** (Nature, Science, ApJ, EHT, JWST, Hubble, Chandra), xây dựng bằng **Three.js** và **Custom GLSL Shaders**.

## Các phân khu tương tác (76 thiên thể & chòm sao khoa học)

- **☀️ Hệ Mặt Trời (16)**: Mặt Trời, 8 hành tinh, cùng **Ceres**, **4 Vesta**, **Sao Diêm Vương**, **Haumea** (bầu dục quay siêu nhanh + vành băng), **Makemake**, **Eris** và **90377 Sedna** (quỹ đạo elip lệch tâm Kepler vươn tới Đám mây Oort).
- **🪐 Ngoại Hành Tinh (10)**: **Kepler-186f**, **TRAPPIST-1 (1e)**, **55 Cancri e**, **HD 189733 b**, **J1407b**, **Proxima Centauri b**, **K2-18b** (Thế giới Hycean 2 tầng mây ngược chiều + cực quang), **WASP-12b** (hình quả trứng bị sao mẹ hút plasma), **KELT-9b** (4.600 K + đuôi hydro cực tím), **PSR B1257+12** (3 hành tinh quay quanh sao xung).
- **⭐ Các Sao & Tinh Vân (11)**: **Betelgeuse**, **UY Scuti**, **Sirius A & B**, **Wolf-Rayet 140**, **R136a1**, **Hệ Sao Xung Đôi**, **Tinh vân Orion (M42)**, **Eta Carinae** (đồng hồ cát Homunculus), **Sao Từ SGR 1806-20** (từ trường 3D & vụ nổ tia Gamma), **V838 Monocerotis** (Tiếng vang ánh sáng Hubble), **Tinh vân Con Cua M1** (sóng synchrotron 0,5 c).
- **✨ Chòm Sao (13)**: **Lạp Hộ (Orion)**, **Đại Hùng (Bắc Đẩu)**, **Tiên Hậu (Cassiopeia)**, **Thiên Hạt (Scorpius)**, **Thiên Nga (Cygnus)**, **Nam Thập Tự (Crux)**, **Kim Ngưu (Taurus)**, **Thiên Cầm (Lyra)**, **Song Tử (Gemini)**, **Đại Khuyển (Canis Major)**, **Nhân Mã (Ấm Trà & M8/M20)**, **Sư Tử (Leo & Leo Triplet)**, **Tiên Nữ (Andromeda & M31)**.
- **🕳️ Hố Đen (8)**: **M87\***, **Sagittarius A\***, **Cygnus X-1**, **OJ 287**, **Gargantua**, **GW150914** (cặp hố đen hợp nhất phát lưới Sóng Hấp Dẫn 3D LIGO), **Gaia BH1** (hố đen ngủ yên gần Trái Đất nhất + vòng Einstein), **AT2019qiz** (xé toạc ngôi sao "mì Ý hấp dẫn" TDE).
- **⚡ Chuẩn Tinh (7)**: **3C 273**, **TON 618**, **J0529-4351**, **PKS 0637-752**, **APM 08279+5255** (đại dương hơi nước 140 nghìn tỷ Trái Đất), **Q0957+561** (thấu kính hấp dẫn đôi & Vòng Einstein), **J0313-1806** (chuẩn tinh sơ khai nhất z=7,64).
- **🌀 Thiên Hà (11)**: **Tiên Nữ (M31)**, **Xoáy Nước (M51)**, **Mũ Rộng Vành (M104)**, **Bánh Xe (Cartwheel)**, **Thiên Hà Râu (Antennae)**, **Vật Thể Hoag**, **Centaurus A**, **Cánh Quạt (M101)**, **Mắt Đen (M64 — 2 đĩa quay ngược chiều nhau)**, **Xì Gà (M82 — siêu gió đỏ bùng nổ sao)**, **Bộ Năm Stephan (JWST — 5 thiên hà va chạm & sóng xung kích)**.

## Cấu trúc thư mục

```text
solar-system/
├── index.html                        # Giao diện chính & importmap Three.js
├── css/
│   └── style.css                     # Giao diện kính mờ Glassmorphism HUD, 6 tab & tìm kiếm
├── js/
│   ├── main.js                       # Khởi tạo WebGL, Camera, UnrealBloomPass & vòng lặp 60fps
│   ├── data/
│   │   └── celestialData.js          # Dữ liệu thiên văn & trích dẫn bài báo khoa học cho 42 thiên thể
│   ├── shaders/
│   │   └── shaders.js                # Custom GLSL Shaders (Sao đa phổ, Dung nham, Vành đai, Đĩa bồi tụ, Tia Jet)
│   ├── textures/
│   │   └── proceduralTextures.js     # Bộ tạo texture độ phân giải cao cho Hành tinh & Ngoại hành tinh
│   ├── scene/
│   │   ├── solarSystem.js            # Dựng Hệ Mặt Trời (12 thiên thể, vệ tinh, tiểu hành tinh, sao chổi)
│   │   ├── deepSpaceBuilders.js      # Bộ dựng 8 hình thái Thiên hà, 5 Hố đen, 4 Chuẩn tinh, Sao & Ngoại hành tinh
│   │   └── deepSpace.js              # Điều phối nền sao 360°, Dải Ngân Hà, Đám mây Oort & 5 phân khu vũ trụ sâu
│   └── ui/
│       └── uiController.js           # Tìm kiếm, bay camera đường cong, Du hành Tour, Raycaster hover & nhãn 3D
└── README.md
```

## Cách chạy trên máy tính

Vì dự án sử dụng **ES Modules** (`type="module"`), hãy chạy qua máy chủ cục bộ:

```bash
python -m http.server 8000
```

Sau đó mở trình duyệt tại `http://localhost:8000` (cần kết nối Internet để tải Three.js từ CDN jsDelivr).

## Phím tắt & Tương tác
- **Nhấp trực tiếp** lên bất kỳ thiên thể 3D hoặc nhãn tên nào để bay tới và xem thông tin bài báo khoa học.
- `Space`: Tạm dừng / Tiếp tục chuyển động
- `←` / `→`: Chuyển nhanh sang thiên thể trước / tiếp theo
- `/`: Mở nhanh ô tìm kiếm thiên thể
- `0`, `1` – `9`: Bay nhanh tới Mặt Trời và các hành tinh Hệ Mặt Trời
- `R`: Quay về toàn cảnh Hệ Mặt Trời
- `G`: Mở góc nhìn Toàn Cảnh Vũ Trụ Sâu
- `H`: Ẩn / Hiện toàn bộ giao diện (Chế độ điện ảnh)
