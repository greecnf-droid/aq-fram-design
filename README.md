# AQ FRAM DESIGN

Phần mềm **vẽ, tính toán và xuất hồ sơ thiết kế farm nuôi tôm ao tròn lót bạt**, chạy trên trình duyệt.
Nội dung tính toán chuyển đầy đủ từ bộ AutoLISP **TAOAO 9.1 / TAOFARM** (ao nuôi, hố siphon, ống siphon,
hố ga, ao phụ trợ, thiết bị, mạng tuyến, tính toán farm, vật tư, kiểm tra) và được kiểm thử theo bộ `TAOAOTEST`.
Bản **2.0** bổ sung khu đất (ranh giới, địa hình, lũ, nước ngầm, địa chất, nước mưa), công trình phụ trợ, kế hoạch sản xuất,
khái toán đầu tư – hiệu quả kinh tế, an toàn sinh học, 7 dự án mẫu cho các trường hợp farm thực tế và bộ bản vẽ 7 tờ.
Bản **2.1** thêm **chế độ Tối giản** cho hộ nhỏ: 3 ao phụ trợ gộp, công trình gộp, so sánh vốn với chế độ Đầy đủ.
Bản **2.2** thêm **chọn ao phụ trợ**: khi bấm thiết kế tự động, hộp thoại cho chọn từng ao (gợi ý Nên có / Tùy chọn / Không cần theo nguồn nước, cách xả thải, quy mô), ao bỏ được gộp thể tích vào ao còn lại.
Bản **2.3** gộp các chỉnh sửa của bản offline AQ_07: giao diện **Tiếng Việt / English**, ao phụ trợ **bo góc R**, tạo **lưới ao** từ ao đang chọn với khoảng hở X/Y riêng, **nhóm sao chép** (sửa một ao hỏi áp dụng cho cả nhóm), công cụ **Gán tính năng** (phím I) và cảnh báo chồng lắp khi tạo lưới.
Bản **2.4** nâng cấp **quạt nước**: 4 loại (dàn cánh, dàn dài, tuabin, phun mưa), 6 kiểu bố trí (tự động, vòng, góc, cạnh, quanh hố siphon, rải đều), chỉnh chiều dòng chảy, khoảng cách mép nước, góc xoay, góc lệch, số bánh cánh; bản vẽ và DXF vẽ đúng ký hiệu từng loại kèm hướng đẩy.
Đánh giá khả năng, các trường hợp và giới hạn: [docs/danh-gia-nang-cap_01.md](docs/danh-gia-nang-cap_01.md).

- **Dùng trực tuyến:** https://greecnf-droid.github.io/aq-fram-design/
- **Bản offline một tệp:** `dist/AQ-FRAM-DESIGN-offline.html`: tải về, nhấp đúp để mở, không cần mạng.
- **Trang kiểm thử:** https://greecnf-droid.github.io/aq-fram-design/tests/

## Chức năng

| Bước | Nội dung |
|---|---|
| 1. Dự án | Thông tin chung, thủy văn (Z đất, triều), mô hình nuôi 1–3 giai đoạn, công nghệ oxy, sản lượng; chế độ bố trí Tự động / Đầy đủ / Tối giản |
| 2. Khu đất | Ranh giới (vẽ hoặc nhập tọa độ), khoảng lùi, điểm cao độ (nội suy IDW), san nền, lũ / triều cường, nước ngầm, địa chất (6 loại đất), mưa → rãnh thoát, điều kiện cơ sở nuôi, thông tin còn thiếu |
| 3. Ao nuôi | Ao tròn / chữ nhật bo góc / đa giác; mái, dốc đáy, bạt loe, cụp mép; hố siphon; ống siphon Bình Minh; tạo lưới ao |
| 4. Ao phụ trợ | 9 loại: chứa, lắng, lọc, xử lý, sẵn sàng, lắng bùn, lắng thải, xử lý thải, xử lý cuối; tự lót bạt và tăng mái theo địa chất |
| 5. Hố ga | Cao độ sàn theo ống vào thấp nhất, kiểm tra nắp, khối lượng bê tông; tự bố trí theo cụm ao |
| 6. Thiết bị | Quạt (HP/tấn), ống nano, máy thổi, bơm, máy phát (kiểm tra khởi động, tự ghép nhiều máy khi tải lớn) |
| 7. Công trình | Kho thức ăn / hóa chất, nhà máy thổi / bơm / máy phát, trạm biến áp, phòng kiểm nghiệm, nhà điều hành, nhà ở, nhà ăn, khu khử trùng, sân phơi bùn, xưởng — tính theo quy mô, tự bố trí |
| 8. Tuyến & rãnh | Cấp áp lực, tự chảy, thải, xả, khí, điện 3 pha; rãnh hình thang Manning; rãnh thoát mưa theo ranh giới |
| 9. Tính toán | Cân bằng nước, oxy, điện năng, bơm (điểm làm việc, NPSH, PN), chất thải, đào đắp, phụ tải cáp, rãnh chôn ống |
| 10. Kinh tế | So sánh Đầy đủ / Tối giản, kế hoạch sản xuất (cân đối giai đoạn, lịch năm), khái toán đầu tư theo đơn giá sửa được, chi phí vận hành, doanh thu, hoàn vốn, độ nhạy |
| 11. Vật tư | Bảng chi tiết và tổng hợp có hao hụt |
| 12. Kiểm tra | Toàn bộ lỗi / cảnh báo, thông tin còn thiếu, an toàn sinh học |
| 13. Hồ sơ | Thuyết minh 19 chương (PDF), bộ bản vẽ DXF 7 tờ KT-01…KT-07, Excel 17 sheet, HTML, CSV, JSON |

**Vẽ trên mặt bằng:** chọn / kéo thả ao, hố ga, trạm (V), di chuyển khung nhìn (H), vẽ tuyến (L), vẽ rãnh (R),
vẽ ranh giới khu đất (B), đặt ao (P), đặt hố ga (G), đo (M), vừa khung (F), Delete để xóa, Ctrl+Z / Ctrl+Y để hoàn tác / làm lại, Ctrl+S để lưu.
Dữ liệu tự lưu trong trình duyệt; dùng **Tệp → Lưu dự án** để lưu ra tệp `.aqfram.json`.

**Thiết kế tự động** (nút ⚙): bố trí hố ga theo cụm ao, chọn ống siphon đạt, gợi ý ao phụ trợ (theo địa chất), áp cao độ địa hình,
chọn trạm bơm / máy thổi / máy phát, nối mạng tuyến, gợi ý và bố trí công trình phụ trợ, tạo / căn ranh giới, rãnh thoát mưa.

**Dự án mẫu** (Tệp → Mẫu): mẫu chuẩn 2 giai đoạn, hộ nhỏ 4 ao, 3 giai đoạn, ao đất lót bạt chữ nhật, farm lớn 28 ao,
khu đất dốc có ranh giới / địa hình / đất phèn / lũ, tôm sú ao đất — tất cả thiết kế tự động 0 lỗi.

## Chạy trên máy (Windows PowerShell)

```powershell
cd "D:\CLAUDE STUDY\MCP\aq-fram-design_01"
python -m http.server 8000
```

Mở http://localhost:8000 (ứng dụng) hoặc http://localhost:8000/tests/ (kiểm thử).
Tạo lại bản offline: `python tools/bundle.py`.

## Kiểm thử

- `tests/core.test.js`: 110 bài, chuyển từ `TAOAOTEST` với cùng giá trị chuẩn và sai số, cộng thêm các bài cho thiết kế tự động,
  khu đất, công trình, kinh tế, xuất hồ sơ và từng dự án mẫu (0 lỗi, đủ 19 chương, đủ 7 tờ bản vẽ).
- GitHub Actions (`.github/workflows/ci.yml`) chạy `node tests/run-node.mjs`, đóng gói bản offline, kiểm tra cú pháp,
  rồi triển khai GitHub Pages (nhánh `gh-pages`) sau mỗi lần đẩy lên `main`.

## Cấu trúc

```
index.html, css/app.css        giao diện
js/app.js                      ứng dụng: trạng thái, hoàn tác, tự lưu, điều hướng
js/ui/                         dom.js (tiện ích), canvas.js (bản vẽ tương tác), views.js (13 bước)
js/draw/                       scene.js (hình học bản vẽ dùng chung), svg.js (vẽ SVG)
js/core/                       lõi tính toán: geom, hydraulics, farm, equipment, network, calc, ditch, bom, catalog, pipes, project,
                               site (khu đất), buildings (công trình), economics (kế hoạch SX, khái toán, hiệu quả)
js/export/                     dxf.js, xlsx.js, report.js (thuyết minh), files.js (bảng dữ liệu, CSV)
tests/                         harness.js, core.test.js, run-node.mjs, index.html
tools/bundle.py                đóng gói bản offline một tệp
docs/                          đánh giá khả năng, các trường hợp farm, giới hạn
```

## Lưu ý

- Đơn vị nhập: chiều dài / cao độ **mm**, lưu lượng m³/h, công suất kW. Số liệu catalogue (Bình Minh, AQUA MINA, Cummins)
  lấy từ catalogue của TAOAO 9.1; cần đối chiếu báo giá thực tế trước khi đặt hàng.
- Kết quả là tính toán sơ bộ / kỹ thuật; kỹ sư thiết kế chịu trách nhiệm kiểm tra giả thiết và số liệu đầu vào.
- Khái toán dùng đơn giá tham khảo (sửa trong bước Kinh tế), không thay dự toán lập theo định mức.
