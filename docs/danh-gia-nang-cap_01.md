# AQ FRAM DESIGN — Đánh giá khả năng thiết kế farm tôm thực tế và nâng cấp 2.0

Ngày lập: 09/12/2026 · Phiên bản phần mềm: 2.4.0 · Phạm vi: toàn bộ mã nguồn `js/`, 7 dự án mẫu và 110 bài kiểm thử.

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
| **Quy mô** | Hộ nhỏ 2–4 ao | ✅ | ✅ | **Chế độ Tối giản** (tự bật khi ≤ 6 ao nuôi và ≤ 3.000 m² mặt nước): 3 ao phụ trợ gộp, công trình gộp — vốn giảm 33 % (mục 9) |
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

1. **Hộ nhỏ:** đã có chế độ Tối giản (mục 9). Kể cả khi tối giản, farm 4 ao D20 một giai đoạn vẫn lỗ khoảng 93 triệu đồng/vụ khi tính khấu hao (hoàn vốn ~26 năm): quy mô này chỉ hiệu quả nếu tận dụng hạ tầng có sẵn hoặc tăng mật độ, số vụ.
2. **Bố trí tự động** theo lưới chữ nhật; chưa tối ưu xếp ao theo ranh giới méo hoặc tránh vùng cấm.
3. **Kết cấu:** khung ao tròn, hố ga, bể BT mới có khối lượng, chưa tính bền.
4. **Đối tượng nuôi khác, RAS, điện mặt trời, oxy lỏng:** chưa có mô hình tính.
5. **Khái toán** dùng đơn giá tham khảo; cần cập nhật theo địa phương và thời điểm.
6. **Lịch sản xuất** giả thiết các lứa ương nối tiếp đều; chưa xếp lịch theo mùa vụ / thời tiết.

## 8. Kết quả kiểm tra 7 dự án mẫu (thiết kế tự động)

| Mẫu | Ao nuôi / ương | Ao phụ trợ | Hố ga | Công trình | Lỗi | Cảnh báo | Đầu tư (tỷ đ) | Sản lượng / năm (kg) | Hoàn vốn (năm) |
|---|---|---|---|---|---|---|---|---|---|
| Mẫu chuẩn 2 giai đoạn | 8 | 9 | 3 | 14 | 0 | 1 | 8,85 | 38.938 | 5,2 |
| Hộ nhỏ 4 ao D20 (tối giản tự động) | 4 | 3 | 1 | 6 | 0 | 1 | 3,22 | 6.808 | 26,3 |
| 3 giai đoạn | 15 | 9 | 6 | 14 | 0 | 1 | 11,32 | 44.500 | 6,2 |
| Ao đất lót bạt chữ nhật | 9 | 9 | 4 | 14 | 0 | 1 | 9,70 | 42.565 | 5,5 |
| Farm lớn 28 ao | 30 | 9 | 9 | 14 | 0 | 1 | 41,69 | 223.778 | 4,0 |
| Khu đất dốc, đất phèn, có lũ | 7 | 9 | 2 | 14 | 0 | 1 | 11,35 | 31.941 | 9,0 |
| Tôm sú ao đất 50 × 40 | 4 | 9 | 1 | 13 | 0 | 2 | 6,36 | 8.817 | 7,7 |

Cảnh báo chung của mọi mẫu: cửa xả thấp hơn triều cao, cần van một chiều / cửa phai (đúng với farm ven biển). Mẫu tôm sú thêm cảnh báo không dùng lưới chắn chim (cố ý tắt để minh họa).

Kiểm thử tự động: **110/110 bài đạt** (`tests/index.html`), gồm 1 bài cho mỗi dự án mẫu: 0 lỗi, thuyết minh đủ 19 chương, DXF đủ tờ KT-07, Excel ≥ 15 sheet.

## 9. Chế độ bố trí Tối giản (bản 2.1)

Chọn ở bước **Dự án → Chế độ bố trí**: *Tự động* (mặc định — tối giản khi ≤ 6 ao nuôi **và** ≤ 3.000 m² mặt nước), *Đầy đủ*, *Tối giản*. Đổi chế độ sẽ thiết kế lại ao phụ trợ, trạm, tuyến, công trình (hoàn tác được).

| Hạng mục | Đầy đủ | Tối giản |
|---|---|---|
| Ao phụ trợ | 9 ao: chứa, lắng, lọc, xử lý, sẵn sàng, lắng bùn, lắng thải, xử lý thải, xử lý cuối | 3 ao: **chứa + lắng (3 vách ngăn) + lọc**; **xử lý + sẵn sàng**; **lắng + xử lý thải** — bùn ra sân phơi |
| Thể tích | Theo TAOFARM | Vẫn đảm bảo: dự trữ ≥ số ngày cấp, nước đã xử lý ≥ ao nuôi lớn nhất, lưu thải ≥ HRT, nhận được nước xả thu hoạch |
| Công trình | Mỗi loại một nhà | Gộp: nhà điều hành + ở + ăn + phòng kiểm nghiệm (× 0,8); kho thức ăn + kho hóa chất (vách ngăn) + dụng cụ (× 0,9); nhà máy chung máy phát + thổi + bơm (× 0,85); cổng khử trùng + bảo vệ |
| An toàn sinh học | 15 điều kiện | Vẫn đạt cả 15 (kho hóa chất, phòng kiểm nghiệm là phòng riêng trong nhà gộp) |

Bước **Kinh tế → So sánh Đầy đủ / Tối giản** thiết kế thử cả hai chế độ trên bản sao dự án và so sánh. Kết quả mẫu hộ nhỏ 4 ao D20:

| Chỉ tiêu | Đầy đủ | Tối giản | Chênh lệch |
|---|---|---|---|
| Số ao phụ trợ | 9 | 3 | −6 |
| Mặt nước ao phụ trợ | 2.125 m² | 1.086 m² | −48,9 % |
| Số công trình / diện tích xây dựng | 13 / 235 m² | 6 / 213 m² | −7 / −9,3 % |
| Diện tích khu đất | 43.577 m² | 24.025 m² | −44,9 % |
| Tổng đầu tư | 4,82 tỷ đ | 3,22 tỷ đ | **−33,2 %** |
| Chi phí / vụ | 433 tr.đ | 366 tr.đ | −15,6 % |
| Hoàn vốn | 40,1 năm | 26,3 năm | −13,8 năm |
| Lỗi / hạng mục cân bằng nước không đạt | 0 / 0 | 0 / 0 | — |

Hạn chế: ao gộp chứa – lắng – lọc trong một ao kém linh hoạt khi cần cách ly xử lý một lô nước; với farm từ 7 ao trở lên nên dùng chế độ Đầy đủ.

## 10. Chọn ao phụ trợ theo yêu cầu và điều kiện thực tế (bản 2.2)

Khi bấm **⚙ Thiết kế tự động** (hoặc bước Ao phụ trợ → **Chọn ao phụ trợ & thiết kế lại**), phần mềm mở hộp thoại liệt kê 9 chức năng ao, mỗi ao có mô tả chức năng, thể tích gợi ý và mức gợi ý theo điều kiện dự án:

| Ao | Nên có | Tùy chọn | Không cần |
|---|---|---|---|
| Chứa | Nguồn biển / sông / giếng | Có ao chứa sẵn | — |
| Lắng | Nước biển / sông (phù sa) | Có ao chứa sẵn | Giếng khoan |
| Lọc sinh học | Thay nước ≤ 5 %/ngày hoặc tái sử dụng toàn bộ | Còn lại | — |
| Xử lý | Luôn có (an toàn sinh học) | — | — |
| Sẵn sàng | Farm > 6 ao | Farm ≤ 6 ao | — |
| Lắng bùn | — | Farm > 6 ao | Farm ≤ 6 ao (dùng sân phơi bùn) |
| Lắng thải | Luôn có | — | — |
| Xử lý thải | Xả ra môi trường (farm > 6 ao), tái sử dụng | Farm nhỏ xả ra môi trường | — |
| Xử lý cuối | — | Xả ra môi trường | Tái sử dụng nước |

- Nút nhanh: **★ Theo điều kiện (khuyến nghị)**, **Đầy đủ 9 ao**, **Tối giản 3 ao**.
- **Gộp thể tích** (mặc định bật): thể tích ao bị bỏ cộng vào ao còn lại cùng chuỗi (ví dụ bỏ lắng → ao chứa lớn thêm; bỏ lọc → ao xử lý; bỏ xử lý cuối → ao xử lý thải), nên dự trữ nước và thời gian lưu thải vẫn đạt. Tắt gộp thì kiểm tra cân bằng nước sẽ báo nếu thiếu.
- Ràng buộc: phải có ít nhất 1 ao xử lý nước cấp và 1 ao nhận nước thải.
- Lựa chọn lưu cùng dự án; thuyết minh ghi ao gộp và ao không bố trí; Excel ghi danh sách chọn; bảng so sánh ở bước Kinh tế có thêm cột **Lựa chọn hiện tại**. Đổi chế độ bố trí sẽ trả lựa chọn về mặc định của chế độ.

Ví dụ dự án mẫu (nguồn nước biển, xả ra môi trường) theo khuyến nghị: 6 ao — chứa, lắng, xử lý (+ lọc), sẵn sàng, lắng thải, xử lý thải (+ xử lý cuối); bùn ra sân phơi; 0 lỗi, cân bằng nước đạt.

## 11. Gộp chỉnh sửa từ bản offline AQ_07 (bản 2.3)

Bản offline `AQ-FRAM-DESIGN-offline-v2.1.0-AQ_07.html` được sửa trực tiếp trên tệp đóng gói từ bản 2.1.0. Các chỉnh sửa đã được tách theo mô-đun và đưa vào mã nguồn:

| Tính năng | Mô-đun |
|---|---|
| Giao diện Tiếng Việt / English (≈ 1.250 cụm từ + mẫu câu, dịch cả hộp thoại xác nhận) — bổ sung bản dịch cho chữ mới của bản 2.2 | `js/ui/lang.js` (mới), `ui/dom.js`, `app.js` |
| Ao phụ trợ bo góc R: diện tích, thể tích (trừ phần góc (4−π)R² theo chiều cao), đào đắp, bạt / bê tông, vách ngăn, bản vẽ, chọn trên bản vẽ | `core/farm.js`, `core/calc.js`, `core/project.js`, `draw/scene.js`, `ui/canvas.js`, `ui/views.js` |
| Lưới ao: ao đang chọn là ô đầu và gốc lưới, khoảng hở giữa bờ theo X / Y riêng, tên không trùng | `core/project.js`, `ui/views.js`, `app.js` |
| Nhóm sao chép: sửa một ao hỏi áp dụng cho các ao cùng nhóm | `core/project.js`, `app.js` |
| Công cụ Gán tính năng (phím I): chép thông số từ ao nguồn sang các ao được bấm | `ui/canvas.js`, `app.js` |
| Cảnh báo chồng lắp khi tạo lưới (ao, bờ, rãnh) theo diện tích giao thực | `core/site.js`, `app.js` |

Lỗi trong AQ_07 đã sửa khi gộp: hàm `pondCopyGroup` không được xuất sang `app.js`, nên thao tác đặt ao chép trên bản vẽ báo lỗi. Thêm 3 bài kiểm thử (bo góc, lưới X/Y + nhóm sao chép, chồng lắp).

## 12. Quạt nước: loại, bố trí, thông số, ký hiệu bản vẽ (bản 2.4)

Ở bước **Ao nuôi → Quạt nước** (từng ao, áp dụng được cho cả nhóm sao chép hoặc bằng công cụ Gán tính năng):

| Loại quạt | Nhận theo catalogue | Ký hiệu trên bản vẽ | Hệ số O₂ |
|---|---|---|---|
| Dàn quạt cánh (paddlewheel) | Mặc định | Trục, motor giữa, bánh cánh hai bên (số bánh chỉnh được), 2 phao thuyền, mũi tên hướng đẩy | 1,0 |
| Dàn quạt dài nhiều cánh | "dàn dài" | Motor ở đầu phía bờ, trục dài nhiều bánh cánh, phao mỗi 3 bánh | 1,0 |
| Tuabin / oxy cục bộ (aspirator) | "tuabin" | Phao tròn, motor, trục nghiêng, chân vịt, mũi tên dòng đẩy | 0,75 |
| Phun mưa (fountain) | "phun" | Phao tròn, motor, tia phun tỏa 8 hướng | 0,6 |

Kiểu bố trí: **tự động** (ao tròn → vòng; ao chữ nhật → góc khi ≤ 4 quạt, dọc cạnh khi nhiều hơn; tuabin → quanh hố siphon; phun mưa → rải đều), **vòng quanh ao** (đẩy tiếp tuyến tạo dòng xoáy), **các góc** (quạt góc đẩy dọc cạnh kế tiếp, quạt thêm đặt giữa cạnh dài), **dọc hai cạnh dài** (hai hàng đẩy ngược chiều tạo dòng vòng), **quanh hố siphon**, **rải đều**.

Thông số: chiều dòng chảy (ngược / cùng chiều kim đồng hồ), khoảng cách tâm quạt tới mép nước, góc xoay vị trí, góc lệch hướng đẩy vào tâm (mặc định tuabin 25°), số bánh cánh. Vị trí và hướng của từng quạt được tính một lần trong lõi và dùng chung cho màn hình, bản vẽ chi tiết ao (có nhãn Q1, Q2… và dòng chú thích loại / bố trí), mặt bằng tổng thể, DXF (lớp FARM_QUAT) và thuyết minh. O₂ do quạt cấp = kW × SAE × hệ số loại quạt.
