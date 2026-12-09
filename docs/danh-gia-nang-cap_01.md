# AQ FRAM DESIGN — Đánh giá khả năng thiết kế farm tôm thực tế và nâng cấp 2.0

Ngày lập: 09/12/2026 · Phiên bản phần mềm: 2.0.0 · Phạm vi: toàn bộ mã nguồn `js/`, 7 dự án mẫu và 95 bài kiểm thử.

## 1. Câu hỏi và cách kiểm tra

| Câu hỏi | Cách kiểm tra |
|---|---|
| Phần mềm có thiết kế được mọi trường hợp farm thực tế không? | Lập ma trận các trường hợp (khu đất, nguồn nước, quy mô, loại ao, số giai đoạn, đối tượng nuôi, oxy, điện), dựng 7 dự án mẫu đại diện, chạy thiết kế tự động, đếm lỗi / cảnh báo |
| Còn thiếu hạng mục thiết kế nào? | Đối chiếu bản 1.0 với các hạng mục của một hồ sơ thiết kế farm tôm: khu đất, hạ tầng, công trình phụ trợ, sản xuất, kinh tế, an toàn sinh học, vận hành |
| Còn thiếu thông tin quan trọng nào? | Liệt kê số liệu đầu vào mà kết quả phụ thuộc nhưng bản 1.0 không có chỗ nhập |
| Xuất được bộ hồ sơ hoàn chỉnh không? | So danh mục tài liệu xuất ra với một bộ hồ sơ thiết kế cơ sở / kỹ thuật thông thường |

## 2. Giả thuyết và kết luận

| # | Giả thuyết (trước nâng cấp) | Kết quả kiểm tra bản 1.0 | Sau nâng cấp 2.0 |
|---|---|---|---|
| G1 | Phần mềm thiết kế tốt **phần ao và đường ống** của farm ao tròn lót bạt | **Đúng.** Ao, siphon, hố ga, ao phụ trợ, thiết bị, tuyến, tính toán đều có kiểm tra và test chuẩn TAOAO | Giữ nguyên, bổ sung hố ga tự bố trí theo cụm ao |
| G2 | Phần mềm **không biết khu đất** nên không thiết kế được farm có ranh giới, địa hình, lũ cho trước | **Đúng.** Chỉ có một Z đất cho toàn khu, không có ranh giới, không kiểm tra lũ, nước ngầm, địa chất, mưa | Đã thêm bước Khu đất: ranh giới, khoảng lùi, điểm cao độ (IDW), san nền, lũ, nước ngầm, 6 loại đất, nước mưa, chồng lấn |
| G3 | Hồ sơ **thiếu công trình phụ trợ, kế hoạch sản xuất và hiệu quả kinh tế**, nên chưa phải bộ hồ sơ hoàn chỉnh | **Đúng.** Không có kho, nhà máy, trạm điện, nhà ở; không có lịch vụ, khái toán, hoàn vốn | Đã thêm bước Công trình và bước Kinh tế; thuyết minh từ 11 lên 19 chương |
| G4 | Có **trường hợp ao vuông / chữ nhật** bị kiểm tra sai | **Đúng.** Ao chữ nhật bị coi là hình tròn bán kính lớn nhất nên báo chồng lấn giả (mẫu tôm sú 4 lỗi) | Đã sửa: dùng đúng đường bao thực của ao; mẫu tôm sú 0 lỗi |
| G5 | Farm **lớn** vượt khả năng chọn máy phát | **Đúng.** Farm 28 ao: không máy phát nào đủ khởi động trực tiếp nên không chọn máy | Đã sửa: tự ghép 2–12 máy song song đến khi đạt kiểm tra khởi động |
| G6 | Farm **2–3 giai đoạn** có thể thiếu ao ương mà không ai biết | **Đúng.** Không kiểm tra cân đối con giống giữa các giai đoạn | Đã thêm cân đối giai đoạn + nút tự thêm ao ương |
| G7 | Nền **đất phèn / cát** cần lót bạt và mái thoải hơn | **Đúng.** Ao phụ trợ luôn mái 1:1,5 ao đất | Thiết kế tự động lấy mái theo loại đất, tự lót bạt ao phụ trợ trên đất phèn / cát |

**Kết luận chung:** bản 1.0 thiết kế đúng phần ao – ống – thiết bị cho farm ao tròn trên khu đất phẳng, nhưng **chưa đủ** cho khu đất thực tế và chưa ra bộ hồ sơ hoàn chỉnh. Bản 2.0 xử lý được 7 nhóm trường hợp đại diện với 0 lỗi. Với các trường hợp ở mục 7, phần mềm cho kết quả sơ bộ, còn lại phải thiết kế ngoài.

## 3. Ma trận các trường hợp farm thực tế

✅ xử lý đầy đủ · ⚠ xử lý một phần / cần kỹ sư quyết định · ❌ chưa hỗ trợ

| Nhóm | Trường hợp | Bản 1.0 | Bản 2.0 | Cách xử lý trong phần mềm |
|---|---|---|---|---|
| **Khu đất** | Đất phẳng, chưa có ranh giới | ✅ | ✅ | Tự tạo ranh giới bao công trình + lề |
| | Ranh giới cho trước (đa giác bất kỳ) | ❌ | ✅ | Nhập tọa độ hoặc vẽ (phím B); kiểm tra ngoài ranh (LỖI), khoảng lùi (cảnh báo); căn bố cục vào giữa |
| | Đất dốc / gồ ghề | ❌ | ✅ | Điểm cao độ x y z → nội suy cho từng ao → đào đắp từng ao; san nền khu trống |
| | Vùng ngập lũ / triều cường | ❌ | ✅ | So Z bờ ao với Z lũ + an toàn; tự đặt cao độ nền công trình và tính đắp tôn nền |
| | Nước ngầm cao | ❌ | ✅ | Cảnh báo đội bạt / đẩy nổi khi Z ngầm > Z đáy ao, hố ga |
| | Đất phèn, cát, đất yếu, sỏi | ❌ | ✅ | 6 loại đất: mái tối thiểu, hệ số thấm, khuyến nghị; tự lót bạt, tăng mái |
| | Mưa lớn | ❌ | ✅ | Q = C·i·A cho phần đất ngoài ao → rãnh thoát mưa theo ranh giới, kiểm tra khả năng thoát |
| **Nguồn nước** | Nước biển / cửa sông, sông / kênh, giếng khoan, ao chứa có sẵn | ✅ | ✅ | Có sẵn từ TAOFARM |
| | Cửa xả dưới triều cao | ✅ | ✅ | Cảnh báo cần van 1 chiều / cửa phai (mọi mẫu đều có cảnh báo này — đúng thực tế ven biển) |
| | Chưa có phân tích nước nguồn | ❌ | ✅ | Đưa vào danh sách thông tin còn thiếu |
| **Quy mô** | Hộ nhỏ 2–4 ao | ✅ | ⚠ | Thiết kế được; khái toán cho thấy **hoàn vốn ~40 năm** nếu đầu tư đủ 9 ao phụ trợ và 13 công trình → nên gộp ao phụ trợ |
| | Trang trại 6–15 ao | ✅ | ✅ | Mẫu chuẩn, 3 giai đoạn, ao đất lót bạt |
| | Farm lớn 20–40 ao | ⚠ | ✅ | Ghép máy phát song song, hố ga theo cụm, trạm biến áp theo tải |
| | Farm > 200 ao / nhiều khu | ❌ | ⚠ | Giới hạn 200 ao / lần tạo lưới; nên chia khu, mỗi khu một dự án |
| **Loại ao** | Ao tròn nổi khung + bạt | ✅ | ✅ | Thêm diện tích vách ao tròn nổi vào vật tư và khái toán |
| | Ao đất / ao đất lót bạt chữ nhật | ⚠ | ✅ | Sửa lỗi chồng lấn giả; đầm nén đáy + mái cho ao đất |
| | Bể bê tông / bể nổi | ⚠ | ✅ | Khối lượng bê tông bể theo diện tích × chiều dày |
| | Ao đa giác bất kỳ | ✅ | ✅ | Mẫu khu đất dốc có ao đa giác |
| | Ao trong nhà màng / nhà kính | ⚠ | ⚠ | Có hạng mục nhà màng ao ương trong khái toán; kết cấu nhà màng chưa thiết kế |
| **Giai đoạn** | 1 giai đoạn | ✅ | ✅ | Mẫu hộ nhỏ, tôm sú |
| | 2 giai đoạn (ương + nuôi) | ⚠ | ✅ | Cân đối con giống ương → nuôi, tự thêm ao ương |
| | 3 giai đoạn | ⚠ | ✅ | Cân đối từng cặp giai đoạn, lịch sản xuất năm |
| **Đối tượng** | Tôm thẻ chân trắng | ✅ | ✅ | |
| | Tôm sú | ✅ | ✅ | Giá bán, giá giống riêng trong mẫu tôm sú |
| | Tôm càng xanh, cá, nuôi ghép | ❌ | ❌ | Chưa có thông số sinh học |
| **Oxy** | Quạt, nano + máy thổi, kết hợp | ✅ | ✅ | |
| | Oxy lỏng / máy tạo oxy | ❌ | ⚠ | Có đơn giá trong khái toán; chưa tính lưu lượng oxy |
| **Điện** | Lưới điện + máy phát dự phòng | ✅ | ✅ | Trạm biến áp chọn theo cỡ chuẩn, đường trung thế theo km |
| | Không có lưới (chạy máy phát) | ⚠ | ✅ | Nhập khoảng cách lưới = 0 |
| | Điện mặt trời | ❌ | ❌ | Chưa hỗ trợ |
| **Công nghệ nước** | Thay nước, ít thay nước | ✅ | ✅ | |
| | RAS / biofloc tuần hoàn | ❌ | ⚠ | Dùng ao xử lý + % thay nước thấp; chưa tính lọc sinh học |

## 4. Hạng mục thiết kế còn thiếu ở bản 1.0 và cách đã bổ sung

| Hạng mục | Bổ sung trong 2.0 |
|---|---|
| Ranh giới, khoảng lùi, sử dụng đất | `site.js`: ranh giới đa giác, khoảng lùi, bảng sử dụng đất (% mặt nước, bờ, công trình, đất trống) |
| Địa hình, san nền | Điểm cao độ, nội suy IDW, san nền theo lưới, đắp tôn nền công trình |
| Thủy văn, địa chất | Lũ / triều cường, chiều cao an toàn, nước ngầm, mưa, 6 loại đất |
| Thoát nước mưa | Phương pháp hợp lý + rãnh hình thang Manning theo ranh giới |
| Hố ga tự động | Gom ao theo cặp hàng × cặp cột, nối chuỗi ga, ga cuối về ao lắng thải |
| Công trình phụ trợ | `buildings.js`: 15 loại công trình, diện tích theo quy mô (thức ăn cao điểm, số máy, nhân sự, bùn), tự bố trí |
| Điện trung thế | Trạm biến áp theo tải (cỡ chuẩn 50–2500 kVA), đường dây theo km |
| Kế hoạch sản xuất | `economics.js`: chu kỳ vụ, số vụ tối đa, cân đối giai đoạn, lịch năm (biểu đồ) |
| Khái toán đầu tư | 34 đơn giá sửa được, khối lượng lấy từ thiết kế, phí tư vấn, dự phòng |
| Hiệu quả kinh tế | Chi phí / vụ, giá thành / kg, lợi nhuận, ROI, hoàn vốn, giá hòa vốn, 6 kịch bản độ nhạy |
| An toàn sinh học | 15 điều kiện cơ sở nuôi (tham chiếu QCVN 02-19:2014/BNNPTNT), biện pháp tối thiểu |
| Vận hành & bảo trì | Lịch vận hành ngày, bảo trì định kỳ, xử lý sự cố trong thuyết minh |

## 5. Thông tin quan trọng phần mềm sẽ hỏi (danh sách “còn thiếu”)

Phần mềm tự liệt kê ở bước **Khu đất** và **Kiểm tra** khi chưa nhập:

1. Chủ đầu tư, đơn vị thiết kế, địa điểm (bìa, khung tên, thủ tục).
2. Tọa độ ranh giới khu đất.
3. Khảo sát địa hình (điểm cao độ).
4. Khảo sát địa chất (loại đất nền).
5. Mực nước ngầm cao nhất.
6. Cao độ lũ / triều cường lớn nhất.
7. Kết quả phân tích nước nguồn.
8. Khoảng cách tới lưới điện trung thế.

Ngoài ra kỹ sư nên kiểm tra lại các giả thiết mặc định: đơn giá, giá tôm / thức ăn / giống, FCR, mật độ, tỷ lệ sống, số vụ.

## 6. Bộ hồ sơ xuất ra

| Tài liệu | Nội dung | Trạng thái |
|---|---|---|
| Thuyết minh (HTML → PDF) | 19 chương có mục lục tự động: dự án, mặt bằng, khu đất, ao nuôi, ao phụ trợ, hố ga, thiết bị, tuyến, công trình, tính toán, kế hoạch SX, vật tư, khái toán, an toàn sinh học, vận hành, kiểm tra, thông tin thiếu, danh mục bản vẽ, phụ lục | ✅ |
| Bản vẽ DXF | 7 tờ có khung tên: KT-01 tổng mặt bằng, KT-02 cấp nước, KT-03 thoát – thải, KT-04 điện – khí, KT-05 chi tiết ao nuôi, KT-06 ao phụ trợ & hố ga, KT-07 bảng thống kê | ✅ |
| Excel | 17 sheet, gồm Khu đất, Công trình, Kế hoạch SX, Khái toán, Hiệu quả | ✅ |
| CSV vật tư, JSON dự án | | ✅ |

**Phải lập riêng, ngoài phạm vi phần mềm:** báo cáo khảo sát địa hình – địa chất chính thức; thiết kế kết cấu BTCT, kiến trúc nhà, PCCC, chống sét; ĐTM / kế hoạch bảo vệ môi trường, giấy phép xả thải và khai thác nước; dự toán theo định mức – đơn giá nhà nước; thủ tục đất đai và mã số cơ sở nuôi.

## 7. Giới hạn còn lại và đề xuất

1. **Hộ nhỏ:** kế hoạch ao phụ trợ luôn đủ 9 loại nên đầu tư lớn so với 4 ao (hoàn vốn ~40 năm). Đề xuất: chế độ “tối giản” gộp chứa + lắng, lắng thải + xử lý.
2. **Bố trí tự động** theo lưới chữ nhật; chưa tối ưu xếp ao theo ranh giới méo hoặc tránh vùng cấm.
3. **Kết cấu:** khung ao tròn, hố ga, bể BT mới có khối lượng, chưa tính bền.
4. **Đối tượng nuôi khác, RAS, điện mặt trời, oxy lỏng:** chưa có mô hình tính.
5. **Khái toán** dùng đơn giá tham khảo; cần cập nhật theo địa phương và thời điểm.
6. **Lịch sản xuất** giả thiết các lứa ương nối tiếp đều; chưa xếp lịch theo mùa vụ / thời tiết.

## 8. Kết quả kiểm tra 7 dự án mẫu (thiết kế tự động)

| Mẫu | Ao nuôi / ương | Ao phụ trợ | Hố ga | Công trình | Lỗi | Cảnh báo | Đầu tư (tỷ đ) | Sản lượng / năm (kg) | Hoàn vốn (năm) |
|---|---|---|---|---|---|---|---|---|---|
| Mẫu chuẩn 2 giai đoạn | 8 | 9 | 3 | 14 | 0 | 1 | 8,85 | 38.938 | 5,2 |
| Hộ nhỏ 4 ao D20 | 4 | 9 | 1 | 13 | 0 | 1 | 4,82 | 6.808 | 40,1 |
| 3 giai đoạn | 15 | 9 | 6 | 14 | 0 | 1 | 11,32 | 44.500 | 6,2 |
| Ao đất lót bạt chữ nhật | 9 | 9 | 4 | 14 | 0 | 1 | 9,70 | 42.565 | 5,5 |
| Farm lớn 28 ao | 30 | 9 | 9 | 14 | 0 | 1 | 41,69 | 223.778 | 4,0 |
| Khu đất dốc, đất phèn, có lũ | 7 | 9 | 2 | 14 | 0 | 1 | 11,35 | 31.941 | 9,0 |
| Tôm sú ao đất 50 × 40 | 4 | 9 | 1 | 13 | 0 | 2 | 6,36 | 8.817 | 7,7 |

Cảnh báo chung của mọi mẫu: cửa xả thấp hơn triều cao, cần van một chiều / cửa phai (đúng với farm ven biển). Mẫu tôm sú thêm cảnh báo không dùng lưới chắn chim (cố ý tắt để minh họa).

Kiểm thử tự động: **95/95 bài đạt** (`tests/index.html`), gồm 1 bài cho mỗi dự án mẫu: 0 lỗi, thuyết minh đủ 19 chương, DXF đủ tờ KT-07, Excel ≥ 15 sheet.
