# Bản Đồ Vũ Trụ 3D — Cosmos Atlas (Hệ Mặt Trời & Vũ Trụ Sâu)

Dự án mô phỏng 3D tương tác toàn bộ **Hệ Mặt Trời** cùng **30 kỳ quan vũ trụ có thật trong các bài báo khoa học** (Nature, Science, ApJ, EHT, JWST, Hubble, Chandra), xây dựng bằng **Three.js** và **Custom GLSL Shaders**.

## Các phân khu tương tác (52 thiên thể & chòm sao khoa học)

- **☀️ Hệ Mặt Trời (12)**: Mặt Trời, 8 hành tinh (Sao Thủy → Sao Hải Vương), cùng 3 hành tinh lùn **Ceres** (Vành đai tiểu hành tinh), **Sao Diêm Vương**, **Eris**, vành đai tiểu hành tinh, vành đai Kuiper, Đám mây Oort và sao chổi đuôi kép.
- **🪐 Ngoại Hành Tinh (6)**: **Kepler-186f**, **Hệ 7 hành tinh TRAPPIST-1 (1e)**, **55 Cancri e** (hành tinh dung nham), **HD 189733 b** (mưa thủy tinh xanh coban), **J1407b** (Siêu Sao Thổ với vành đai lớn gấp 200× Sao Thổ), **Proxima Centauri b** (thế giới nhãn cầu).
- **⭐ Các Sao & Tinh Vân (7)**: **Betelgeuse** (siêu khổng lồ đỏ & mây bụi Đại tối mờ), **UY Scuti**, **Thiên Lang Đôi Sirius A & B** (sao lùn trắng), **Wolf-Rayet 140** (quỹ đạo Kepler lệch tâm cao, sóng xung kích va chạm gió sao & 17 vòng bụi cacbon giãn nở liên tục theo JWST MIRI 2022–2025), **R136a1**, **Hệ Sao Xung Đôi**, **Tinh vân Orion (M42)**.
- **✨ Chòm Sao (10)**: **Lạp Hộ (Orion + M42 & Barnard’s Loop)**, **Đại Hùng (Bắc Đẩu)**, **Tiên Hậu (Cassiopeia + Cas A)**, **Thiên Hạt (Scorpius + Antares & Rho Ophiuchi)**, **Thiên Nga (Cygnus + Sadr & Bắc Mỹ)**, **Nam Thập Tự (Crux + Jewel Box & Coalsack)**, **Kim Ngưu (Taurus + Pleiades M45 & Crab M1)**, **Thiên Cầm (Lyra + Vega & Ring M57)**, **Song Tử (Gemini + Castor & Pollux)**, **Đại Khuyển (Canis Major + Sirius & Thor’s Helmet)** — dựng theo chiều sâu 3D Gaia DR3 kèm nhãn tên từng ngôi sao!
- **🕳️ Hố Đen (5)**: **M87\* (Powehi — EHT 2019)** kèm tia Jet 5.000 ly, **Sagittarius A\*** (kèm các sao S-Star bay quỹ đạo elip), **Cygnus X-1** (hút khí từ HDE 226868), **OJ 287** (hệ hố đen đôi siêu khối lượng), **Gargantua** (thấu kính hấp dẫn Kerr).
- **⚡ Chuẩn Tinh (4)**: **3C 273** (chuẩn tinh đầu tiên 1963), **TON 618**, **J0529-4351** (thiên thể sáng nhất từng phát hiện 2024), **PKS 0637-752** (tia X siêu trường có nút sóng xung kích).
- **🌀 Thiên Hà (8)**: **Thiên Hà Tiên Nữ (M31)**, **Thiên Hà Xoáy Nước (M51 & NGC 5195)**, **Mũ Rộng Vành (M104)**, **Bánh Xe (Cartwheel — JWST)**, **Thiên Hà Râu (Antennae)**, **Vật Thể Hoag**, **Centaurus A (NGC 5128)**, **Cánh Quạt (M101)**.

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
