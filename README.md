# AQ FRAM DESIGN

Phần mềm **vẽ, tính toán và xuất hồ sơ thiết kế farm nuôi tôm ao tròn lót bạt**, chạy trên trình duyệt.
Nội dung tính toán chuyển đầy đủ từ bộ AutoLISP **TAOAO 9.1 / TAOFARM** (ao nuôi, hố siphon, ống siphon,
hố ga, ao phụ trợ, thiết bị, mạng tuyến, tính toán farm, vật tư, kiểm tra) và được kiểm thử theo bộ `TAOAOTEST`.

- **Dùng trực tuyến:** https://greecnf-droid.github.io/aq-fram-design/
- **Bản offline một tệp:** `dist/AQ-FRAM-DESIGN-offline.html`: tải về, nhấp đúp để mở, không cần mạng.
- **Trang kiểm thử:** https://greecnf-droid.github.io/aq-fram-design/tests/

## Chức năng

| Bước | Nội dung |
|---|---|
| 1. Dự án | Thông tin chung, thủy văn (Z đất, triều), mô hình nuôi 1–3 giai đoạn, công nghệ oxy, sản lượng |
| 2. Ao nuôi | Ao tròn / chữ nhật bo góc / đa giác; mái, dốc đáy, bạt loe, cụp mép; hố siphon; ống siphon Bình Minh (chọn cỡ nhỏ nhất đạt Manning hoặc Darcy-Weisbach); tạo lưới ao |
| 3. Ao phụ trợ | 9 loại: chứa, lắng, lọc, xử lý, sẵn sàng, lắng bùn, lắng thải, xử lý thải, xử lý cuối; gợi ý thể tích và kích thước; bờ bao, vách ngăn |
| 4. Hố ga | Cao độ sàn theo ống vào thấp nhất, kiểm tra nắp, khối lượng bê tông |
| 5. Thiết bị | Quạt (HP/tấn), ống nano, máy thổi, bơm, máy phát (kiểm tra khởi động trực tiếp); catalogue nạp thêm bằng CSV |
| 6. Tuyến & rãnh | Cấp áp lực, tự chảy, thải, xả, khí, điện 3 pha: kiểm tra dốc, cột nước, Q/Q đầy, vận tốc, sụt áp; rãnh hình thang Manning |
| 7. Tính toán | Cân bằng nước, oxy, điện năng, bơm (điểm làm việc, NPSH, PN), chất thải, đào đắp, phụ tải cáp, rãnh chôn ống |
| 8. Vật tư | Bảng chi tiết và tổng hợp có hao hụt |
| 9. Kiểm tra | Toàn bộ lỗi / cảnh báo, bấm vào để tới đối tượng |
| 10. Hồ sơ | Thuyết minh PDF, bản vẽ DXF (AutoCAD), Excel XLSX, HTML, CSV, JSON |

**Vẽ trên mặt bằng:** chọn / kéo thả ao, hố ga, trạm (V), di chuyển khung nhìn (H), vẽ tuyến (L), vẽ rãnh (R),
đặt ao (P), đặt hố ga (G), đo (M), vừa khung (F), Delete để xóa, Ctrl+Z / Ctrl+Y để hoàn tác / làm lại, Ctrl+S để lưu.
Dữ liệu tự lưu trong trình duyệt; dùng **Tệp → Lưu dự án** để lưu ra tệp `.aqfram.json`.

**Thiết kế tự động** (nút ⚙): chọn ống siphon đạt, gợi ý ao phụ trợ theo cao độ bậc thang, chọn trạm bơm cấp / bơm thải /
máy thổi / máy phát, tự nối mạng tuyến theo hành lang không cắt qua ao.

## Chạy trên máy (Windows PowerShell)

```powershell
cd "D:\CLAUDE STUDY\MCP\aq-fram-design_01"
python -m http.server 8000
```

Mở http://localhost:8000 (ứng dụng) hoặc http://localhost:8000/tests/ (kiểm thử).
Tạo lại bản offline: `python tools/bundle.py`.

## Kiểm thử

- `tests/core.test.js`: 79 bài, chuyển từ `TAOAOTEST` với cùng giá trị chuẩn và sai số, cộng thêm các bài cho thiết kế tự động và xuất hồ sơ.
- GitHub Actions (`.github/workflows/ci.yml`) chạy `node tests/run-node.mjs`, đóng gói bản offline, kiểm tra cú pháp,
  rồi triển khai GitHub Pages (nhánh `gh-pages`) sau mỗi lần đẩy lên `main`.

## Cấu trúc

```
index.html, css/app.css        giao diện
js/app.js                      ứng dụng: trạng thái, hoàn tác, tự lưu, điều hướng
js/ui/                         dom.js (tiện ích), canvas.js (bản vẽ tương tác), views.js (10 bước)
js/draw/                       scene.js (hình học bản vẽ dùng chung), svg.js (vẽ SVG)
js/core/                       lõi tính toán: geom, hydraulics, farm, equipment, network, calc, ditch, bom, catalog, pipes, project
js/export/                     dxf.js, xlsx.js, report.js (thuyết minh), files.js (bảng dữ liệu, CSV)
tests/                         harness.js, core.test.js, run-node.mjs, index.html
tools/bundle.py                đóng gói bản offline một tệp
```

## Lưu ý

- Đơn vị nhập: chiều dài / cao độ **mm**, lưu lượng m³/h, công suất kW. Số liệu catalogue (Bình Minh, AQUA MINA, Cummins)
  lấy từ catalogue của TAOAO 9.1; cần đối chiếu báo giá thực tế trước khi đặt hàng.
- Kết quả là tính toán sơ bộ / kỹ thuật; kỹ sư thiết kế chịu trách nhiệm kiểm tra giả thiết và số liệu đầu vào.
