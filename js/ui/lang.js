// Chuyển ngôn ngữ giao diện Tiếng Việt ↔ English (dịch theo từ điển cụm từ + mẫu, theo dõi DOM)
export const uiLanguage = (() => {
  const storageKey = 'aqfram.ui.language';
  let language = 'vi';
  try { if (localStorage.getItem(storageKey) === 'en') language = 'en'; } catch {}

  const labels = new Map(`Ngôn ngữ|Language
Tệp ▾|File ▾
Dự án mới|New project
Mở dự án…|Open project…
Lưu dự án|Save project
Nạp dự án mẫu|Load sample project
6 ao tròn D30, hố ga, ao phụ trợ|6 circular D30 ponds, manholes and support ponds
Hoàn tác (Ctrl+Z)|Undo (Ctrl+Z)
Làm lại (Ctrl+Y)|Redo (Ctrl+Y)
Thiết kế tự động toàn bộ|Automatically design the entire farm
⚙ Thiết kế tự động toàn bộ|⚙ Automatically design the entire farm
⚙ Tự động|⚙ Auto design
Xuất hồ sơ ▾|Export ▾
Thuyết minh PDF|Design report (PDF)
Mở bản in → Lưu dạng PDF|Open print view → Save as PDF
Bản vẽ AutoCAD (DXF)|AutoCAD drawing (DXF)
Mặt bằng, mặt cắt, bảng|Plans, sections and schedules
Bảng tính Excel (XLSX)|Excel workbook (XLSX)
Toàn bộ bảng tính toán|All calculation sheets
Thuyết minh HTML|Design report (HTML)
Vật tư CSV|Materials (CSV)
Dữ liệu dự án (JSON)|Project data (JSON)
Dự án|Project
Thông tin, mô hình nuôi|Details and farming model
Khu đất|Site
Ranh giới, địa hình, lũ, địa chất|Boundary, terrain, flooding and geology
Ao nuôi|Production ponds
Hình học, bạt, siphon|Geometry, liners and siphons
Ao phụ trợ|Support ponds
Chứa, lắng, xử lý|Storage, settling and treatment
Hố ga|Manholes
Cao độ, khối lượng|Elevations and quantities
Thiết bị|Equipment
Quạt, oxy, bơm, máy phát|Aerators, oxygen, pumps and generators
Công trình|Buildings
Kho, nhà máy, TBA, nhà ở|Stores, utility buildings, substations and housing
Tuyến & rãnh|Networks & ditches
Cấp, thải, khí, điện|Supply, wastewater, air and power
Tính toán|Calculations
Nước, oxy, điện, đất|Water, oxygen, power and earthworks
Kinh tế|Economics
Kế hoạch SX, khái toán, hoàn vốn|Production plan, cost estimate and payback
Vật tư|Materials
Chi tiết & tổng hợp|Details and summary
Kiểm tra|Validation
Lỗi & cảnh báo|Errors and warnings
Hồ sơ|Design documents
Xuất PDF, DXF, Excel|Export PDF, DXF and Excel
Mặt bằng tổng thể|Site plan
Chi tiết ao nuôi|Production pond detail
Mặt cắt ao phụ trợ|Support pond section
Mặt cắt hố ga|Manhole section
Chọn / kéo|Select / drag
Di chuyển khung nhìn|Pan view
Vẽ tuyến ống / cáp|Draw pipe / cable run
Vẽ rãnh / mương|Draw ditch
Vẽ ranh giới khu đất|Draw site boundary
Đặt ao nuôi|Place production pond
Đặt hố ga|Place manhole
Đo khoảng cách|Measure distance
Loại tuyến khi vẽ|Network type to draw
Phóng to|Zoom in
Thu nhỏ|Zoom out
Vừa khung (F)|Fit to view (F)
Lớp hiển thị|Visible layers
☰ Lớp|☰ Layers
Nhãn|Labels
Chi tiết ao|Pond details
Ranh giới|Boundary
Điểm cao độ|Elevation points
Rãnh|Ditch
Cấp|Supply
Tự chảy|Gravity flow
Thải|Wastewater
Xả|Discharge
Khí|Air
Điện|Power
Nhấp để chọn đối tượng; kéo để di chuyển ao / hố ga / trạm. Lăn chuột để thu phóng, kéo nền để di chuyển.|Click to select an object. Drag a pond, manhole or station to move it. Scroll to zoom or drag the background to pan.
Kéo để di chuyển khung nhìn.|Drag to pan the view.
Nhấp các điểm của tuyến (nhấp vào ao / hố ga / trạm để nối). Nhấp đúp hoặc Enter để kết thúc, Esc để hủy.|Click to place route points. Click a pond, manhole or station to connect it. Double-click or press Enter to finish, or Esc to cancel.
Nhấp các điểm tim rãnh. Nhấp đúp hoặc Enter để kết thúc, Esc để hủy.|Click ditch centerline points. Double-click or press Enter to finish, or Esc to cancel.
Nhấp lần lượt các mốc ranh giới khu đất (≥ 3 điểm). Nhấp đúp hoặc Enter để khép kín, Esc để hủy.|Click at least three boundary points in order. Double-click or press Enter to close, or Esc to cancel.
Nhấp vào vị trí tâm ao nuôi mới (sao chép thông số ao đang chọn).|Click the center of the new pond to copy the selected pond's settings.
Nhấp vào vị trí hố ga mới.|Click to place a new manhole.
Nhấp 2 điểm để đo khoảng cách.|Click two points to measure the distance.
Bản vẽ chi tiết của đối tượng đang chọn. Lăn chuột để thu phóng.|Detail drawing of the selected object. Scroll to zoom.
Thông tin dự án|Project details
Nhập thông tin chung, thủy văn và mô hình nuôi (tương đương TAOFARM GD1).|Enter general information, hydrology and the farming model (equivalent to TAOFARM GD1).
Thông tin chung|General information
Tên dự án|Project name
Địa điểm|Location
Chủ đầu tư|Owner
Đơn vị thiết kế|Designer
Diện tích khu đất|Site area
Nguồn nước & thủy văn|Water source & hydrology
Nguồn nước|Water source
Độ mặn|Salinity
Z đất tự nhiên|Existing ground elevation
Z triều cao|High tide elevation
Z triều thấp|Low tide elevation
Mô hình nuôi|Farming model
Đối tượng nuôi|Cultured species
Số giai đoạn|Number of stages
Loại ao nuôi|Production pond type
Loại ao ương|Nursery pond type
Ao ương có mái che|Covered nursery pond
Công nghệ oxy|Aeration technology
Nước thải|Wastewater
Thay nước|Water exchange
%/ngày|%/day
Số vụ / năm|Cycles per year
Thông số các giai đoạn|Stage parameters
Giai đoạn|Stage
Số ngày|Days
Mật độ (con/m²)|Stocking density (shrimp/m²)
Tỷ lệ sống (%)|Survival rate (%)
Cỡ thu (con/kg)|Harvest size (shrimp/kg)
Ương|Nursery
Nuôi GĐ2|Stage 2 grow-out
Nuôi GĐ3|Stage 3 grow-out
Nuôi thương phẩm|Commercial grow-out
Tóm tắt dự án|Project summary
Bắt đầu nhanh|Quick start
Chế độ bố trí|Layout mode
Chế độ|Mode
Đầy đủ|Full
Tối giản|Compact
ĐẦY ĐỦ|FULL
TỐI GIẢN|COMPACT
So sánh Đầy đủ / Tối giản|Compare full and compact layouts
So sánh ngay|Compare now
Áp dụng Đầy đủ|Apply full layout
Áp dụng Tối giản|Apply compact layout
Tính lại|Recalculate
Số ao phụ trợ|Number of support ponds
Mặt nước ao phụ trợ|Support pond water surface area
V nước ao phụ trợ|Support pond water volume
Số công trình|Number of buildings
Diện tích xây dựng|Building footprint
Tổng đầu tư|Total investment
Chi phí / vụ|Cost per cycle
Lãi / vụ|Profit per cycle
Hoàn vốn|Payback
Lỗi / cảnh báo|Errors / warnings
Chỉ tiêu|Metric
Chênh lệch|Difference
Khu đất, địa hình, thủy văn, địa chất|Site, terrain, hydrology and geology
Vẽ ranh giới (B)|Draw boundary (B)
Tự tạo ranh giới|Generate boundary
Căn bố cục vào giữa|Center layout
Áp cao độ cho ao|Apply elevations to ponds
Tạo rãnh thoát mưa|Create stormwater ditches
Ranh giới & khoảng lùi|Boundary & setbacks
Khoảng lùi tới ranh giới|Boundary setback
Lề khi tự tạo ranh giới|Margin for generated boundary
Địa hình & san nền|Terrain & grading
Cao độ san nền khu trống|Open-area grading elevation
Cao độ nền công trình|Building platform elevation
Thủy văn|Hydrology
Z lũ / triều cường lớn nhất|Maximum flood / storm tide elevation
Chiều cao an toàn trên lũ|Flood freeboard
Z mực nước ngầm cao nhất|Maximum groundwater elevation
Mưa giờ lớn nhất|Maximum hourly rainfall
Mưa ngày lớn nhất|Maximum daily rainfall
Hệ số dòng chảy|Runoff coefficient
Địa chất & hạ tầng ngoài|Geology & off-site infrastructure
Loại đất nền|Subgrade soil type
Khoảng cách tới lưới trung thế|Distance to the medium-voltage grid
Đã có kết quả phân tích nước nguồn|Source water test results available
Có đường vào cho xe tải|Truck access available
An toàn sinh học|Biosecurity
Hàng rào bao|Perimeter fence
Rào chắn cua|Crab barrier
Lưới chắn chim|Bird netting
Khu khử trùng cổng|Gate disinfection area
Sử dụng đất|Land use
Chu vi (hàng rào)|Perimeter (fence)
Mặt nước ao nuôi|Production pond water surface area
Nước mưa|Stormwater
Công trình phụ trợ & hạ tầng|Support buildings & infrastructure
⚙ Gợi ý & bố trí tự động|⚙ Recommend & lay out automatically
Nhu cầu công trình theo quy mô|Building requirements by farm size
Cần m²|Required m²
Đã bố trí m²|Allocated m²
Cơ sở tính|Basis of calculation
+ Thêm|+ Add
+ Thêm ao|+ Add pond
Tên|Name
Loại|Type
Hình|Shape
Hình dạng|Shape
Dài m|Length m
Rộng m|Width m
Diện tích m²|Area m²
Tổng|Total
Xóa|Delete
Thông số|Parameters
Kích thước theo X|Size along X
Kích thước theo Y|Size along Y
Tâm X|Center X
Tâm Y|Center Y
Góc xoay|Rotation angle
Ghi chú|Notes
Tròn|Circular
Chữ nhật bo góc|Rounded rectangle
Đa giác bất kỳ|Custom polygon
Đa giác|Polygon
Áp dụng ống đề nghị|Apply recommended pipe
Tạo lưới ao|Create pond grid
Số hàng|Rows
Số cột|Columns
Khoảng hở giữa bờ theo X|Bank-to-bank gap along X
Khoảng hở giữa bờ theo Y|Bank-to-bank gap along Y
Gán tính năng|Apply pond properties
Chọn ao nguồn rồi bật công cụ Gán tính năng.|Select a source pond before activating Apply pond properties.
Chọn lần lượt các ao đích trên bản vẽ hoặc trong danh sách. Nhấn Esc để kết thúc.|Select target ponds on the plan or in the list. Press Esc to finish.
Đã gán thông số cho ao đích|Applied properties to the target pond
Áp dụng thay đổi vừa sửa cho các ao còn lại trong nhóm sao chép hoặc lưới?|Apply this change to the other ponds in the copy or grid group?
Khoảng hở X và Y phải là số không âm|X and Y gaps must be nonnegative numbers
Kích thước ao theo X và Y phải lớn hơn 0|Pond dimensions along X and Y must be greater than zero
Gốc X|Origin X
Gốc Y|Origin Y
Tạo lưới|Create grid
Tối đa 200 ao mỗi lần|Up to 200 ponds at a time
Chọn một ao nuôi để làm gốc lưới.|Select a production pond as the grid origin.
Tọa độ gốc lưới không hợp lệ.|The grid origin coordinates are invalid.
Cảnh báo chồng lắp trong lưới ao|Pond grid overlap warning
S nước m²|Water area m²
V nước m³|Water volume m³
Bạt m²|Liner m²
Ống|Pipe
Xem chi tiết|View details
Áp dụng cho ao cùng loại|Apply to ponds of the same type
Tên ao|Pond name
Loại ao|Pond type
Đường kính miệng|Top diameter
Dài (X)|Length (X)
Rộng (Y)|Width (Y)
Bán kính bo góc|Corner radius
Đỉnh đa giác (x y; …) mm|Polygon vertices (x y; …) mm
Cao độ & mái|Elevations & slopes
Z miệng ao|Pond top elevation
Z mực nước|Water surface elevation
Chiều cao thành|Wall height
Góc mái|Side slope angle
Dốc đáy về tâm|Bottom slope toward center
Bạt & hố siphon|Liner & siphon sump
Bạt loe ra ngoài|Liner extension beyond crest
Cụp mép bạt|Liner edge turn-down
Đường kính miệng hố|Sump top diameter
Đường kính đáy hố|Sump bottom diameter
Sâu hố siphon|Siphon sump depth
Ống siphon|Siphon pipe
Dốc ống|Pipe slope
Kiểu cửa ống|Pipe inlet type
Hố ga nhận|Receiving manhole
— không —|— none —
Thiết bị trong ao|In-pond equipment
Quạt nước|Paddlewheel aerator
Oxy đáy|Bottom aeration
Kết quả hình học|Geometry results
Diện tích miệng|Top area
Diện tích mặt nước|Water surface area
Diện tích đáy|Bottom area
Thể tích nước|Water volume
Bạt lót (m²)|Liner (m²)
Hạng mục|Item
Diện tích|Area
Mái|Side slope
Đáy|Bottom
Bạt loe|Liner extension
Cụp mép|Edge turn-down
Tổng bạt ao|Total pond liner
Đào / đắp|Cut / fill
Thủy lực ống siphon|Siphon pipe hydraulics
Thiết bị & oxy|Equipment & oxygen
⚙ Gợi ý theo ao nuôi|⚙ Recommend based on production ponds
Thêm ao phụ trợ|Add support pond
Chức năng|Function
Kết cấu|Structure
Kích thước m|Dimensions m
Z nước|Water elevation
V gợi ý|Recommended volume
Đào m³|Cut m³
Đắp m³|Fill m³
Trình tự cao độ mực nước|Water level sequence
Xem mặt cắt|View section
Kích thước & cao độ|Dimensions & elevations
Dài miệng (đỉnh bờ trong)|Top length (inner crest)
Rộng miệng|Top width
Bán kính bo góc R tại miệng|Top corner radius R
Nhập 0 để giữ góc vuông. R phải nhỏ hơn nửa cạnh ngắn.|Enter 0 for square corners. R must be less than half the shorter side.
Mái trong 1:m|Inner slope 1:m
Z đỉnh bờ|Crest elevation
Z đáy|Bottom elevation
Bờ bao & dòng chảy|Embankment & flow
Bề rộng mặt bờ|Crest width
Mái ngoài 1:m|Outer slope 1:m
Số vách ngăn|Number of baffles
Cửa vào|Inlet
Cửa ra|Outlet
Kết quả|Results
Mặt nước|Water surface
Sâu nước|Water depth
Đường dòng chảy|Flow path
Hố ga thu nước thải|Wastewater collection manholes
+ Thêm hố ga|+ Add manhole
Số ống vào|Inlet pipes
Z đỉnh|Top elevation
Z sàn|Floor elevation
Đổ về|Discharges to
Kích thước|Dimensions
Hộp chữ nhật|Rectangular box
Đường kính trong|Internal diameter
Dài trong|Internal length
Rộng trong|Internal width
Dày thành|Wall thickness
Dày đáy|Base thickness
Có nắp|Has cover
Dày nắp|Cover thickness
Cao độ & vị trí|Elevations & position
Ống vào & cao độ|Inlet pipes & elevations
Từ|From
⚙ Chọn trạm tự động|⚙ Select stations automatically
Trạm thiết bị|Equipment stations
+ Thêm trạm|+ Add station
Vai trò|Role
Số lượng|Quantity
Xóa trạm|Delete station
Thiết bị theo ao|Equipment by pond
Quạt|Aerators
Bảng tổng hợp thiết bị|Equipment summary
Mô tả|Description
Tổng công suất (không tính máy phát)|Total power (excluding generators)
Máy phát|Generator
Kết luận|Conclusion
Nạp CSV catalogue|Import catalog CSV
Tải catalogue CSV|Download catalog CSV
Mã|Code
Hãng|Manufacturer
Công suất|Power
Nguồn|Source
Cửa xả|Outfall
Mạng tuyến & rãnh|Networks & ditches
⚙ Tự nối mạng|⚙ Connect networks automatically
Vẽ tuyến|Draw route
Vẽ rãnh|Draw ditch
Lọc:|Filter:
Tất cả|All
Từ → đến|From → to
Cỡ|Size
Tuyến|Route
Loại tuyến|Network type
Điểm đầu|Start point
Điểm cuối|End point
Cỡ ống / cáp|Pipe / cable size
Công suất tải|Load power
Lưu lượng khí|Airflow
Lưu lượng|Flow rate
Độ dốc|Slope
Kết quả kiểm tra|Validation results
Chiều dài|Length
Mặt cắt hình thang|Trapezoidal section
Bề rộng đáy b|Bottom width b
Sâu đầu rãnh h|Ditch depth at start h
Mái 1:m|Side slope 1:m
Độ cao an toàn|Freeboard
Gia cố|Lining
Z mặt đất|Ground elevation
Chiều chảy|Flow direction
Theo chiều vẽ|As drawn
Ngược chiều vẽ|Opposite to drawing direction
Q thiết kế|Design flow
Kết quả rãnh|Ditch results
Vận tốc|Velocity
Đào đất|Excavation
Diện tích gia cố|Lining area
Tính toán farm|Farm calculations
1. Cân bằng nước|1. Water balance
Giá trị|Value
Nhu cầu|Demand
Tổng cấp|Total supply
3. Điện năng|3. Electrical energy
Công suất lắp đặt|Installed power
Điện năng / ngày|Energy per day
Chi phí điện / vụ|Electricity cost per cycle
Điện năng / năm|Energy per year
Sản lượng / vụ|Production per cycle
4. Bơm cấp theo tuyến|4. Supply pumps by route
Bơm đề nghị|Recommended pump
Điểm làm việc|Duty point
5. Chất thải / bùn mỗi vụ|5. Waste and sludge per cycle
Sản lượng|Production
Thức ăn (FCR)|Feed (FCR)
Bùn khô|Dry sludge
Bùn ướt (~2% chất khô)|Wet sludge (~2% solids)
Nitơ thải|Nitrogen discharge
Ao lắng bùn|Sludge settling pond
6. Đào đắp|6. Earthworks
Đào|Cut
Đắp|Fill
Cân bằng|Balance
7. Phụ tải & cáp (9.0)|7. Electrical loads & cables (9.0)
Cáp|Cable
Bảo vệ|Protection
8. Rãnh chôn ống / cáp|8. Pipe / cable trenches
Mạng|Network
Cát m³|Sand m³
Lấp m³|Backfill m³
Co / tê|Elbows / tees
Hệ số tính toán|Calculation factors
Khôi phục mặc định|Restore defaults
Giả thiết|Assumptions
Phương pháp|Method
Họ ống|Pipe family
Khái toán & hiệu quả|Cost estimate & returns
Khái toán đầu tư & hiệu quả kinh tế|Capital cost estimate & economic performance
Cần dữ liệu dự án hợp lệ.|Valid project data is required.
Kế hoạch sản xuất|Production plan
Số vụ tối đa / năm|Maximum cycles per year
Con giống / vụ|Stock per cycle
Sản lượng / năm|Annual production
Số ao|Pond count
Cân đối số ao giữa các giai đoạn|Balance pond counts across stages
Tổng hợp đầu tư (triệu đồng)|Investment summary (million VND)
Nhóm|Group
Chi phí & doanh thu mỗi vụ|Costs & revenue per cycle
Khoản|Item
Triệu đ|Million VND
đ/kg|VND/kg
Tổng chi phí|Total cost
Lợi nhuận / vụ|Profit per cycle
Lợi nhuận / năm|Annual profit
Biên lợi nhuận|Profit margin
ROI / năm|Annual ROI
Giá bán hòa vốn|Break-even selling price
Độ nhạy|Sensitivity
Kịch bản|Scenario
Sản lượng kg|Production kg
Chi tiết khái toán|Cost estimate details
ĐV|Unit
Đơn giá|Unit price
Thành tiền (tr.đ)|Amount (million VND)
Thông số sản xuất & giá|Production & price parameters
Bảng đơn giá|Unit price schedule
Bảng thống kê vật tư|Bill of materials
Xuất Excel|Export Excel
Xuất CSV|Export CSV
Thiết lập vật tư|Material settings
Vật liệu bạt|Liner material
Quy cách bạt|Liner specification
Hao hụt bạt|Liner waste allowance
Vật liệu ống|Pipe material
Hao hụt ống|Pipe waste allowance
Hố siphon|Siphon sump
Vật liệu hố ga|Manhole material
Kết cấu thành ao|Pond wall structure
Bảng vật tư|Materials schedule
Tổng hợp|Summary
Chi tiết theo ao / hạng mục|Details by pond / item
Vật liệu|Material
Quy cách|Specification
KL tịnh|Net quantity
KL đặt hàng|Order quantity
Kiểm tra thiết kế|Design validation
Lỗi|Errors
Cảnh báo|Warnings
LỖI|ERROR
CẢNH BÁO|WARNING
Tuyến đạt|Routes passing checks
Ao đủ oxy|Ponds with adequate oxygen
Danh sách|List
Mức|Severity
Đối tượng|Object
Nội dung|Description
✔ Thiết kế không có lỗi hay cảnh báo.|✔ The design has no errors or warnings.
✔ Không có lỗi|✔ No errors
Thông tin|Information
Dùng để|Used for
Yêu cầu|Requirement
chưa rõ|Unknown
Đạt|Pass
đạt|Pass
Xuất|Export
Hồ sơ thiết kế|Design documents
Thuyết minh tính toán (PDF)|Design calculation report (PDF)
Thống kê nhanh|Quick statistics
Bạt lót|Liner
Bạt|Liner
Công suất điện|Electrical power
Tổng đầu tư (khái toán)|Estimated total investment
Không tự lưu được (bộ nhớ trình duyệt đầy)|Autosave failed (browser storage is full)
Đã xuất bảng tính Excel|Excel workbook exported
Đã xuất thuyết minh HTML|HTML design report exported
Đã xuất bảng vật tư CSV|Materials CSV exported
Đã nạp dự án mẫu|Sample project loaded
Tạo dự án mới? Dự án hiện tại vẫn hoàn tác được bằng Ctrl+Z.|Create a new project? Press Ctrl+Z to restore the current project.
Nạp dự án mẫu (6 ao tròn D30)? Dự án hiện tại vẫn hoàn tác được.|Load the sample project (6 circular D30 ponds)? You can undo this to restore the current project.
ĐẠT|PASS
KHÔNG ĐẠT|FAIL
Ao chứa|Storage pond
Ao xử lý|Treatment pond
Ao xử lý cuối|Final treatment pond
Ao đất|Earthen pond
Ao đất lót bạt HDPE|HDPE-lined earthen pond
Ao đất + bạt HDPE|Earthen pond + HDPE liner
Ao tròn nổi (khung + bạt)|Circular raised pond (frame + liner)
Ao bê tông|Concrete pond
Bể bê tông|Concrete tank
Trái (−X)|Left (−X)
Phải (+X)|Right (+X)
Dưới (−Y)|Below (−Y)
Máy thổi khí|Air blower
Máy tạo oxy|Oxygen generator
Phủ ~3300 m2; đạt SC/T 6017-1999|Covers ~3300 m²; complies with SC/T 6017-1999
STD-B24 quạt 2HP|STD-B24 paddlewheel 2 HP
Đầu thổi khí BTK6 4kW|BTK6 air diffuser 4 kW
3.42-4 m3/ph; 1450-1750 v/ph; Việt Nam|3.42-4 m³/min; 1450-1750 rpm; Vietnam
Đầu thổi khí DTK4 3kW|DTK4 air diffuser 3 kW
1.75-3.2 m3/ph; 1450-1750 v/ph; Việt Nam|1.75-3.2 m³/min; 1450-1750 rpm; Vietnam
Máy thổi khí Turbo 25kPa 7.5kW|Turbo blower 25 kPa 7.5 kW
Máy thổi khí Turbo 25kPa 15kW|Turbo blower 25 kPa 15 kW
Máy thổi khí Turbo 25kPa 22kW|Turbo blower 25 kPa 22 kW
Máy thổi khí Turbo 35kPa 7.5kW|Turbo blower 35 kPa 7.5 kW
Máy thổi khí Turbo 35kPa 15kW|Turbo blower 35 kPa 15 kW
Máy thổi khí Turbo 35kPa 22kW|Turbo blower 35 kPa 22 kW
Máy tạo oxy Aqua-OX03|Aqua-OX03 oxygen generator
Máy tạo oxy Aqua-OX05|Aqua-OX05 oxygen generator
Máy tạo oxy Aqua-OX08|Aqua-OX08 oxygen generator
Máy tạo oxy Aqua-OX20|Aqua-OX20 oxygen generator
Máy tạo oxy Aqua-OX60|Aqua-OX60 oxygen generator
lít/ph|L/min
220V; áp ra ~1 bar|220 V; outlet pressure ~1 bar
Iz >= 1.25 I, sụt áp <= 5%|Iz ≥ 1.25 I, voltage drop ≤ 5%
Quạt: O2 thực tế (kg O2/kWh)|Aerator: actual O2 (kg O2/kWh)
Hiệu suất bơm|Pump efficiency
BƠM|PUMP
Tiêu hao oxy của tôm (g O2/kg.h)|Shrimp oxygen demand (g O2/kg·h)
Đất|Soil
Hệ số k ≥ 1; PN > 0; vmax > 0.|Factor k ≥ 1; PN > 0; vmax > 0.
CƠ SỞ TÍNH THỦY LỰC / HYDRAULIC DESIGN BASIS|HYDRAULIC DESIGN BASIS
FARM TÔM 01|SHRIMP FARM 01
- mật độ|- stocking density
- có mái che|- covered
THIẾU|MISSING
DƯ NHIỀU|EXCESS
CHƯA CÓ MÁY THỔI|NO AIR BLOWER
THIẾU KHÍ|AIR SHORTAGE
Bơm cấp|Supply pump
CHƯA ĐẶT BƠM|NO PUMP PLACED
Xả thu hoạch|Harvest discharge
Nhập số cho tất cả các ô.|Enter a value in every cell.
Sâu h: 0..20000 mm.|Depth h: 0..20000 mm.
Mái 1:m: 0..10.|Side slope 1:m: 0..10.
Dốc dọc i: 0..10 %.|Longitudinal slope i: 0..10 %.
Q thiết kế ≥ 0.|Design flow ≥ 0.
Độ dốc đáy ao phải ≥ 0.|Pond bottom slope must be ≥ 0.
Sét / sét pha (ít thấm)|Clay / sandy clay (low permeability)
Thịt pha cát|Loam with sand
Khảo sát địa chất|Geotechnical survey
Kho hóa chất, chế phẩm|Chemical & product store
Nhà đặt máy thổi khí|Blower house
Nhà trạm bơm|Pump station house
Nhà bảo vệ|Guard house
Đắp đất đầm chặt|Compacted earth fill
Đào đất ao|Pond excavation
Đắp bờ, đầm chặt|Embankment fill, compacted
Mua đất bù thiếu|Purchase fill to make up shortfall
cái|pcs
Cát|Sand
Khác|Other
Hóa chất, chế phẩm|Chemicals & products
Chi phí khác|Other costs
Bảo trì|Maintenance
Khấu hao|Depreciation
Lãi vay|Loan interest
Cơ sở|Basis
FARM TÔM MẪU AQ-01|SAMPLE SHRIMP FARM AQ-01
Bạc Liêu|Bac Lieu
Cà Mau|Ca Mau
Trạm bơm cấp|Supply pump station
Nhà máy thổi khí|Air blower plant
Trạm bơm thải|Discharge pump station
Nhà máy phát|Generator plant
FARM HỘ GIA ĐÌNH 4 AO|FAMILY FARM - 4 PONDS
FARM 3 GIAI ĐOẠN|3-STAGE FARM
FARM AO LÓT BẠT CHỮ NHẬT|RECTANGULAR LINED-POND FARM
FARM QUY MÔ LỚN 24 AO|LARGE FARM - 24 PONDS
FARM ĐẤT DỐC RANH GIỚI CỐ ĐỊNH|SLOPED-SITE FARM - FIXED BOUNDARY
Tôm sú ao đất 50 × 40 m|Tiger shrimp earthen pond 50 × 40 m
FARM TÔM SÚ AO ĐẤT|TIGER SHRIMP EARTHEN-POND FARM
Chưa có điểm cao độ khảo sát.|No survey elevation points yet.
NGUỒN|SOURCE
Bạt lót ao|Pond liner
Đếm theo cái|Counted per piece
Bạt lót ao phụ trợ|Support pond liner
Thiết bị:|Equipment:
Đào = L × B × H|Cut = L × B × H
Đào|Cut
Lót|Liner
Đáy + 2 mái|Bottom + 2 side slopes
(lỗi)|(error)
hố ga|manhole
Chưa có ao phụ trợ hợp lệ|No valid support pond yet
Chưa có hố ga hợp lệ|No valid manhole yet
chưa có|none yet
— chưa khảo sát —|— not surveyed —
kW lắp đặt|installed kW
kg tôm / vụ|kg shrimp / cycle
triệu đ lãi / vụ|million VND profit / cycle
Lứa / vụ sau|Next batch / cycle
triệu đ|million VND
đ/kg|VND/kg
Lãi / vụ (tr.đ)|Profit / cycle (million VND)
Sửa (|Edit (
Đã khôi phục|Restored
Số co|Number of elbows
Đào / đắp ao|Pond cut / fill
Khí cấp|Air supply
Đào / đắp|Cut / fill
Đổ về (hạ lưu)|Discharges to (downstream)
kW/cái|kW/pc
Trạm|Station
Khí m³/h|Air m³/h
Tải chạy kW|Running load kW
Catalogue thiết bị (|Equipment catalog (
lỗi|errors
Cách lấy Z đầu|How to get start Z
Nhập Z đầu|Enter start Z
Đáy ao đầu + h|Pond bottom at start + h
Z đầu → Z cuối|Start Z → end Z
Z đáy đầu → cuối|Bottom Z start → end
Chi tiết ao phụ trợ & hố ga|Support pond & manhole details
BẢNG THỐNG KÊ AO NUÔI|PRODUCTION POND SCHEDULE
BẢNG THỐNG KÊ AO PHỤ TRỢ|SUPPORT POND SCHEDULE
BẢNG CÔNG TRÌNH PHỤ TRỢ|SUPPORT BUILDINGS SCHEDULE
Ký hiệu|Symbol
BẢNG TỔNG HỢP VẬT TƯ|MATERIALS SUMMARY
KHÁI TOÁN ĐẦU TƯ (TRIỆU ĐỒNG)|CAPITAL COST ESTIMATE (MILLION VND)
TỔNG|TOTAL
Ngày xuất|Export date
Tóm tắt|Summary
SỬ DỤNG ĐẤT|LAND USE
ĐỊA HÌNH|TERRAIN
Số điểm cao độ|Number of elevation points
THỦY VĂN|HYDROLOGY
Mưa giờ mm/h|Hourly rainfall mm/h
Q mưa thiết kế m³/s|Design rainfall flow m³/s
ĐỊA CHẤT|GEOLOGY
Loại đất|Soil type
chưa khảo sát|not surveyed
ĐIỀU KIỆN CƠ SỞ NUÔI|FARM BASE CONDITIONS
THÔNG TIN CÒN THIẾU|MISSING INFORMATION
MỐC RANH GIỚI|BOUNDARY POINTS
NHU CẦU THEO QUY MÔ|REQUIREMENTS BY FARM SIZE
CÂN BẰNG NƯỚC|WATER BALANCE
ĐIỆN NĂNG|ELECTRICAL ENERGY
kWh/vụ|kWh/cycle
Chi phí/vụ (đ)|Cost/cycle (VND)
kWh/kg tôm|kWh/kg shrimp
BƠM THEO TUYẾN|PUMPS BY ROUTE
Điểm làm việc|Duty point
CHẤT THẢI / VỤ|WASTE / CYCLE
ĐÀO ĐẮP|EARTHWORKS
PHỤ TẢI & CÁP|LOADS & CABLES
RÃNH CHÔN ỐNG|PIPE TRENCHES
HỆ SỐ TÍNH TOÁN|CALCULATION FACTORS
Kế hoạch SX|Production plan
LỊCH|SCHEDULE
Vụ|Cycle
Vật tư chi tiết|Detailed materials
TỔNG HỢP THEO NHÓM|SUMMARY BY GROUP
TỔNG ĐẦU TƯ|TOTAL INVESTMENT
Hiệu quả|Returns
CHI PHÍ MỖI VỤ|COST PER CYCLE
ĐỘ NHẠY|SENSITIVITY
THÔNG SỐ|PARAMETERS
Mốc|Point
Điểm cao độ khảo sát|Survey elevation point
Z triều cao / thấp|High / low tide Z
chưa có số liệu|no data yet
Có|Yes
đ|VND
kWh / kg tôm|kWh / kg shrimp
Chu kỳ 1 vụ|One-cycle period
Tỷ lệ %|Rate %
Chạy quạt / sục khí|Aerator / air-stone operation
24/24 h cuối vụ|24/24 h at end of cycle
Lỗi:|Error:
Đã mở|Opened
Mẫu:|Template:
Thiết kế tự động sẽ chọn ống siphon đạt thủy lực, gợi ý 9 loại ao phụ trợ theo thể tích, chọn trạm bơm / máy thổi / máy phát và tự nối mạng tuyến.|Automatic design selects hydraulically adequate siphon pipes, recommends 9 support pond types by volume, selects pump / blower / generator stations and connects the network automatically.
Đổi chế độ sẽ thiết kế lại ao phụ trợ, trạm, tuyến, công trình|Changing the mode redesigns support ponds, stations, routes and buildings
Cao độ mặt đất tự nhiên, dùng làm mốc đào đắp|Existing ground elevation, used as the reference for cut and fill
AQ FRAM DESIGN cần bật JavaScript.|AQ FRAM DESIGN requires JavaScript.
Cấp nước áp lực (sau bơm)|Pressurized water supply (after pump)
Cấp nước tự chảy giữa các ao|Gravity water supply between ponds
Thoát / dẫn thải tự chảy|Gravity drainage / wastewater conveyance
Xả ra nguồn tiếp nhận|Discharge to receiving water body
Ống khí (máy thổi → ao)|Air line (blower → pond)
Cấp điện 3 pha 380 V|3-phase 380 V power supply
RANH GIỚI KHU ĐẤT — S = 6.74 ha|SITE BOUNDARY — S = 6.74 ha
Tên dự án|Project name
Mẫu chuẩn: 6 ao tròn D30 + 2 ao ương D12|Standard: 6 circular D30 ponds + 2 D12 nursery ponds
2 giai đoạn, nước biển, quạt + oxy đáy|2 stages, seawater, paddlewheels + bottom aeration
Hộ nhỏ: 4 ao tròn D20|Small farm: 4 circular D20 ponds
1 giai đoạn, giếng khoan, chỉ quạt, 1 ha|1 stage, well water, paddlewheels only, 1 ha
3 giai đoạn: 2 ương D12 + 2 GĐ2 D20 + 6 nuôi D30|3 stages: 2 D12 nursery + 2 stage-2 D20 + 6 grow-out D30
ương có mái che, chuyển ao 2 lần|covered nursery, pond transfer twice
Ao đất lót bạt chữ nhật 40 × 30 m|Rectangular HDPE-lined earthen pond 40 × 30 m
2 giai đoạn, nguồn sông, ương bể bê tông|2 stages, river source, concrete-tank nursery
Farm lớn: 24 ao tròn D40 + 4 ao ương D16|Large farm: 24 circular D40 ponds + 4 D16 nursery ponds
nhiều cụm hố ga, ga gom, ~20 ha|multiple manhole clusters, collector manhole, ~20 ha
Khu đất dốc, ranh giới cho trước|Sloped site, fixed boundary
địa hình IDW, san nền, ao đa giác, lũ, nước ngầm, đất phèn|IDW terrain, grading, polygon ponds, flood, groundwater, acid sulfate soil
1 giai đoạn, mật độ thấp, ao đất không bạt|1 stage, low density, unlined earthen pond
Xuất toàn bộ hồ sơ: thuyết minh tính toán (PDF), bản vẽ (DXF cho AutoCAD), bảng tính (Excel).|Export the full package: calculation report (PDF), drawings (DXF for AutoCAD), spreadsheets (Excel).
Bìa, mục lục, dự án, khu đất – địa hình – thủy văn – địa chất, ao nuôi, ao phụ trợ, hố ga, thiết bị, mạng tuyến, công trình phụ trợ, tính toán farm, kế hoạch sản xuất, vật tư, khái toán – hiệu quả, an toàn sinh học, vận hành – bảo trì, kiểm tra, thông tin còn thiếu, danh mục bản vẽ. Mở bản in rồi chọn "Lưu dạng PDF".|Cover, contents, project, site – terrain – hydrology – geology, production ponds, support ponds, manholes, equipment, networks, support buildings, farm calculations, production plan, materials, cost estimate – returns, biosecurity, operation – maintenance, validation, missing information, drawing list. Open the print view and choose "Save as PDF".
Bộ 7 tờ có khung tên: KT-01 tổng mặt bằng, KT-02 cấp nước, KT-03 thoát – thải, KT-04 điện – khí, KT-05 chi tiết ao nuôi, KT-06 ao phụ trợ – hố ga, KT-07 bảng thống kê. Lớp FARM_*, đơn vị mm.|Set of 7 titled sheets: KT-01 site plan, KT-02 water supply, KT-03 drainage – wastewater, KT-04 power – air, KT-05 production pond detail, KT-06 support pond – manhole, KT-07 schedules. Layers FARM_*, units mm.
Các sheet: Dự án, Khu đất, Ao nuôi, Ao phụ trợ, Hố ga, Thiết bị, Tuyến, Rãnh, Công trình, Tính toán, Kế hoạch SX, Vật tư, Khái toán, Hiệu quả, Kiểm tra.|Sheets: Project, Site, Production ponds, Support ponds, Manholes, Equipment, Routes, Ditches, Buildings, Calculations, Production plan, Materials, Cost estimate, Returns, Validation.
Bản thuyết minh dạng trang web để gửi email / lưu trữ.|Web-page design report for email or archiving.
Bảng vật tư tổng hợp dạng CSV (mở bằng Excel).|Summary materials table in CSV format (open with Excel).
Lưu toàn bộ dữ liệu để mở lại sau bằng Tệp → Mở dự án.|Save all project data to reopen later via File → Open project.
8 ao, S nước 4.269 m², V 8.027 m³|8 ponds, water area 4,269 m², volume 8,027 m³
9.706 m² (đặt hàng)|9,706 m² (order quantity)
38 tuyến, 5.019 m|38 routes, 5,019 m
8,85 tỷ đồng|8.85 billion VND
5,2 năm|5.2 years
RANH GIỚI KHU ĐẤT — S = 6.74 ha|SITE BOUNDARY — S = 6.74 ha
Nước biển / cửa sông|Seawater / river mouth
Sông / kênh|River / canal
Giếng khoan|Well
Ao chứa có sẵn|Existing storage pond
Tôm thẻ chân trắng|Whiteleg shrimp
Tôm sú|Tiger shrimp
1 giai đoạn|1 stage
2 giai đoạn (ương + nuôi)|2 stages (nursery + grow-out)
3 giai đoạn (ương + GĐ2 + GĐ3)|3 stages (nursery + stage 2 + stage 3)
Quạt nước + oxy đáy (máy thổi khí)|Paddlewheels + bottom aeration (air blower)
Chỉ quạt nước|Paddlewheels only
Chỉ máy thổi khí / oxy đáy|Air blower / bottom aeration only
Xử lý rồi xả ra môi trường|Treat, then discharge to the environment
Xử lý, tái sử dụng một phần|Treat, partial reuse
Xử lý, tái sử dụng toàn bộ|Treat, full reuse
vụ|cycle
Tự động (tối giản khi ≤ 6 ao nuôi và ≤ 3.000 m² mặt nước)|Auto (compact when ≤ 6 production ponds and ≤ 3,000 m² water surface)
Đầy đủ: 9 ao phụ trợ, công trình riêng|Full: 9 support ponds, separate buildings
Tối giản: 3 ao phụ trợ, gộp công trình|Compact: 3 support ponds, combined buildings
Đang áp dụng:|Currently applied:
— 9 ao phụ trợ theo TAOFARM, mỗi công trình riêng.|— 9 support ponds per TAOFARM, each building separate.
Tối giản phù hợp hộ nhỏ, farm thử nghiệm: giảm số ao, bờ bao, diện tích xây dựng và vốn đầu tư; vẫn giữ đủ thể tích dự trữ nước cấp, nước đã xử lý, thời gian lưu nước thải và các điều kiện an toàn sinh học (kho hóa chất, phòng kiểm nghiệm là phòng riêng trong nhà gộp).|Compact layout suits small farms and trial farms: fewer ponds, dikes, building area and capital cost; it keeps enough supply-water and treated-water storage, wastewater retention time and biosecurity conditions (chemical store and lab as separate rooms in a combined building).
Đối tượng: Tôm thẻ chân trắng|Species: Whiteleg shrimp
Nguồn nước: Nước biển / cửa sông|Water source: Seawater / river mouth
Độ mặn 20 ‰|Salinity 20 ‰
Z đất TN = 0|Existing ground Z = 0
Z triều -1000 .. 1500 mm|Tide Z -1000 .. 1500 mm
Diện tích đất 6.74 ha|Site area 6.74 ha
Mô hình: 2 giai đoạn (ương + nuôi)|Model: 2 stages (nursery + grow-out)
Ao nuôi: Ao tròn nổi (khung + bạt)|Production ponds: Circular raised pond (frame + liner)
Ao ương: Ao tròn nổi (khung + bạt) - có mái che|Nursery ponds: Circular raised pond (frame + liner) - covered
Oxy: Quạt nước + oxy đáy (máy thổi khí)|Oxygen: Paddlewheels + bottom aeration (air blower)
Nước thải: Xử lý rồi xả ra môi trường|Wastewater: Treat, then discharge to the environment
Ương: 25 ngày|Nursery: 25 days
Nuôi thương phẩm: 60 ngày|Commercial grow-out: 60 days
2000 con/m²|2000 shrimp/m²
1000 con/kg|1000 shrimp/kg
40 con/kg|40 shrimp/kg
sống 90%|survival 90%
sống 85%|survival 85%
Thay nước 10%/ngày|Water exchange 10%/day
3 vụ/năm|3 cycles/year
Sản lượng ước tính GĐ cuối: 3.19 kg/m²/vụ = 31.9 tấn/ha mặt nước/vụ|Estimated final-stage yield: 3.19 kg/m²/cycle = 31.9 t/ha water surface/cycle
Ranh giới, khoảng lùi, điểm cao độ khảo sát, lũ / triều cường, nước ngầm, địa chất, mưa và điều kiện cơ sở nuôi.|Boundary, setbacks, survey elevation points, flood / storm tide, groundwater, geology, rainfall and farm base conditions.
Mốc ranh giới "x y; x y; …" (mm)|Boundary points "x y; x y; …" (mm)
Điểm cao độ khảo sát "x y z" (mm)|Survey elevation points "x y z" (mm)
Cát (thấm mạnh)|Sand (high permeability)
Đất phèn (acid sulfate)|Acid sulfate soil
Đất yếu / bùn|Soft soil / mud
Sỏi / đá phong hóa|Gravel / weathered rock
Chiếm đất ao (gồm bờ)|Pond footprint (incl. dikes)
Đất còn lại (đường, cây xanh, dự trữ)|Remaining land (roads, greenery, reserve)
San nền khu trống|Open-area grading
Cao độ san nền|Grading elevation
Diện tích san|Grading area
Đắp tôn nền công trình|Building platform fill
Diện tích thu nước (ngoài ao)|Catchment area (outside ponds)
Q mưa thiết kế|Design rainfall flow
Rãnh đề nghị|Proposed ditch
B 0,30 × H 1,20 m, mái 1:1|B 0.30 × H 1.20 m, side slope 1:1
Rãnh hiện có|Existing ditch
Điều kiện cơ sở nuôi / an toàn sinh học|Farm base conditions / biosecurity
Ao chứa / lắng xử lý nước cấp riêng|Separate storage / settling pond for supply water
Cần ít nhất ao chứa hoặc ao lắng trước khi cấp vào ao nuôi.|At least one storage or settling pond is needed before supplying production ponds.
Ao / khu xử lý nước thải trước khi xả|Pond / area to treat wastewater before discharge
Nước thải, nước xả thu hoạch phải qua lắng / xử lý.|Wastewater and harvest discharge must pass through settling / treatment.
Nơi chứa, xử lý bùn thải|Area to store and treat sludge
Ao lắng bùn hoặc sân phơi bùn; không xả bùn ra kênh.|Sludge settling pond or drying yard; do not discharge sludge into canals.
Tách riêng đường cấp và đường thải|Separate supply and drainage lines
Không dùng chung kênh cấp – thoát.|Do not share supply and drainage canals.
Hàng rào bao quanh khu nuôi|Perimeter fence around the farm
Cần ranh giới khu đất và hàng rào.|Site boundary and fence are required.
Rào chắn cua, động vật trung gian|Crab barrier, intermediate-host animals
Lưới chắn chim trên ao nuôi|Bird netting over production ponds
Hố / khu khử trùng xe, người tại cổng|Disinfection pit / area for vehicles and people at the gate
Thêm công trình "Khu khử trùng".|Add the "Disinfection area" building.
Kho thức ăn riêng|Separate feed store
Kho hóa chất, chế phẩm riêng|Separate chemical and product store
Nhà vệ sinh, sinh hoạt tách khỏi khu ao|Toilets and staff rooms separated from the pond area
Phòng kiểm tra chất lượng nước|Water quality testing room
Nguồn điện dự phòng (máy phát)|Backup power (generator)
Mất điện quá 30 phút ở mật độ cao có thể làm tôm chết hàng loạt.|A power outage longer than 30 minutes at high density can kill shrimp en masse.
Cao độ bờ ao trên mực lũ / triều cường|Pond dike crest above flood / storm-tide level
Chưa nhập Z lũ.|Flood Z not entered yet.
Tham chiếu QCVN 02-19:2014/BNNPTNT (cơ sở nuôi tôm nước lợ) — kiểm tra định tính, cần đối chiếu văn bản hiện hành.|Reference: QCVN 02-19:2014/BNNPTNT (brackish-water shrimp farms) — qualitative check; verify against the current regulation.
Thông tin quan trọng còn thiếu (6)|Important missing information (6)
Khảo sát địa hình (điểm cao độ)|Terrain survey (elevation points)
San nền, đào đắp từng ao, cao độ tự chảy.|Grading, cut and fill per pond, gravity elevations.
Mái dốc, thấm, nền móng khung ao, hố ga.|Slopes, seepage, pond frame foundation, manholes.
Mực nước ngầm cao nhất|Maximum groundwater level
Chống đội bạt, chống đẩy nổi hố ga, bể.|Liner uplift control, flotation control of manholes and tanks.
Cao độ lũ / triều cường lớn nhất|Maximum flood / storm-tide elevation
Cao độ bờ ao, nền nhà, trạm điện.|Dike crest, building platform and substation elevation.
Kết quả phân tích nước nguồn|Source water test results
Độ mặn, pH, kiềm, kim loại, vi sinh → quy trình xử lý nước cấp.|Salinity, pH, alkalinity, metals, microbes → supply water treatment process.
Khoảng cách tới lưới điện trung thế|Distance to medium-voltage grid
Chi phí đấu nối, trạm biến áp; quyết định chạy máy phát.|Connection cost, substation; decides whether generators run.
Tọa độ hệ bản vẽ; để trống = chưa có|Drawing coordinates; leave blank = not available
Từ mép bờ ao / công trình tới ranh|From pond dike / building edge to boundary
0 điểm — nội suy IDW cho từng ao|0 points — IDW interpolation per pond
x y z (mm) mỗi dòng, ví dụ: 0 0 800 100000 0 650|x y z (mm) per line, e.g.: 0 0 800 100000 0 650
Trống = tự lấy trung bình địa hình|Blank = use average terrain
Trống = tự đặt Z lũ + an toàn khi có số liệu lũ|Blank = set flood Z + freeboard automatically when flood data is available
Chọn sau khi có khảo sát địa chất|Select after geotechnical survey
0 = không có lưới, chạy máy phát|0 = no grid connection, generators run
Ao tròn / chữ nhật / đa giác lót bạt, hố siphon trung tâm và ống siphon về hố ga (TAOAO 9.1).|Circular / rectangular / polygon HDPE-lined ponds, central siphon sump and siphon pipe to manhole (TAOAO 9.1).
Sao chép thông số của ao mẫu mặc định thành lưới hàng × cột.|Copy the default sample-pond settings into a rows × columns grid.
Danh sách ao nuôi|Production pond list
Ao ương|Nursery pond
Chọn một ao trong danh sách hoặc trên bản vẽ để sửa thông số. Dùng công cụ "Đặt ao nuôi" (P) để thêm ao bằng chuột.|Select a pond in the list or on the drawing to edit its parameters. Use the "Place production pond" tool (P) to add ponds with the mouse.
Ao chứa, lắng, lọc, xử lý, sẵn sàng, lắng bùn, lắng thải, xử lý thải, xử lý cuối (TAOFARM GD2).|Storage, settling, filtration, treatment, ready, sludge settling, wastewater settling, wastewater treatment, final treatment (TAOFARM GD2).
Ao lắng|Settling pond
Ao lọc sinh học|Biological filter pond
Ao sẵn sàng|Ready pond
Ao lắng phân / bùn|Manure / sludge settling pond
Ao lắng thải|Wastewater settling pond
Ao xử lý thải sinh học|Biological wastewater treatment pond
Danh sách|List
— cần bơm|— pump needed
Chọn một ao phụ trợ để sửa. Bấm "Gợi ý theo ao nuôi" để tự tính thể tích và kích thước 9 loại ao.|Select a support pond to edit. Click "Recommend based on production ponds" to calculate the volume and size of the 9 pond types automatically.
Cao độ sàn ga theo ống siphon thấp nhất, khối lượng bê tông thành / đáy / nắp (TAOAO 2 – hố ga).|Manhole floor elevation follows the lowest siphon pipe; concrete quantities for walls / base / cover (TAOAO 2 – manholes).
BT thành m³|Wall concrete m³
Chọn hố ga để sửa. Dùng công cụ "Đặt hố ga" (G) trên bản vẽ để thêm bằng chuột.|Select a manhole to edit. Use the "Place manhole" tool (G) on the drawing to add with the mouse.
Quạt nước, oxy đáy, máy thổi khí, bơm, máy phát — chọn theo sinh khối và catalogue (TAOFARM GD3, 9.0).|Paddlewheels, bottom aeration, air blowers, pumps, generators — selected by biomass and catalog (TAOFARM GD3, 9.0).
Quạt nước / tuabin|Paddlewheel / turbine aerator
Hệ oxy đáy (ống nano / vi bọt)|Bottom oxygen system (nano tube / micro-bubble)
Bơm nước|Water pump
Thiết bị xử lý nước|Water treatment equipment
Máy phát điện|Generator
Sinh khối kg|Biomass kg
HP/tấn|HP/ton
Ống nano m|Nano tube m
ĐẠT|PASS
DƯ NHIỀU|EXCESS
kW tổng|Total kW
Máy phát tối thiểu (kVA = kW·0,8/0,8)|Minimum generator (kVA = kW·0.8/0.8)
Ống nano toàn farm|Farm-wide nano tube
Khí cần / khí cấp|Air needed / air supplied
ĐC lớn nhất kW|Largest motor kW
kVA cần khi khởi động|kVA needed at startup
Catalogue thiết bị|Equipment catalog
Bổ sung thiết bị hãng khác bằng CSV dấu chấm phẩy: mã;loại;hãng;model;kW;công suất;đơn vị;công suất 2;đơn vị 2;kích thước;ghi chú;nguồn. Cùng mã sẽ thay thế dòng có sẵn.|Add other brands' equipment via semicolon-separated CSV: code;type;brand;model;kW;capacity;unit;capacity 2;unit 2;size;notes;source. Same code replaces an existing row.
Dàn quạt 1Hp - motor giảm tốc trục đứng 0.75kW|Paddlewheel 1 HP - gear motor, vertical shaft, 0.75 kW
Dàn quạt 2Hp - motor giảm tốc, cánh 520mm|Paddlewheel 2 HP - gear motor, 520 mm blade
Dàn quạt 3Hp - motor giảm tốc, cánh 520mm|Paddlewheel 3 HP - gear motor, 520 mm blade
Quạt tuabin 2Hp - oxy cục bộ|Turbine aerator 2 HP - local oxygenation
Quạt tuabin 3Hp - oxy cục bộ|Turbine aerator 3 HP - local oxygenation
YC1.5 quạt 2HP 4 bánh|YC1.5 paddlewheel 2 HP, 4 blades
Ống nano cao su 25/14 mm (cuộn 100 m)|Rubber nano tube 25/14 mm (100 m roll)
Blue Line ống 25 mm|Blue Line pipe 25 mm
Đầu phun vi bọt HSN101|HSN101 micro-bubble diffuser
Đầu phun vi bọt HSN301|HSN301 micro-bubble diffuser
Đầu phun vi bọt HSN501|HSN501 micro-bubble diffuser
Đầu thổi khí Longtech 65 + motor 5Hp|Longtech 65 air head + 5 HP motor
Đầu thổi khí Longtech 80 + motor 7.5Hp|Longtech 80 air head + 7.5 HP motor
Đầu thổi khí Longtech 100 + motor 10Hp|Longtech 100 air head + 10 HP motor
Đầu bơm inox 114 + motor 3Hp|Stainless pump head 114 + 3 HP motor
Đầu bơm inox 200 + motor 10Hp|Stainless pump head 200 + 10 HP motor
Đầu bơm inox 250 + motor 20Hp|Stainless pump head 250 + 20 HP motor
Đầu bơm inox 315 + motor 30Hp|Stainless pump head 315 + 30 HP motor
Máy ozone AQUA.150GF|AQUA.150GF ozone generator
Máy điện hóa siêu âm EC/US|EC/US electrochemical ultrasonic unit
Lọc trống (drum filter) 20-200 m3/h|Drum filter 20–200 m³/h
Kho, nhà máy thổi / bơm / máy phát, trạm biến áp, phòng kiểm nghiệm, nhà điều hành, nhà ở, khu khử trùng, sân phơi bùn — tính theo quy mô farm.|Stores, blower / pump / generator plants, substation, lab, operations office, housing, disinfection area, sludge drying yard — sized by farm scale.
Nhân sự (2 CN + 2 QL)|Staff (2 workers + 2 managers)
kg thức ăn / ngày cao điểm|kg feed / peak day
kVA trạm biến áp đề nghị|Proposed substation kVA
Kho thức ăn|Feed store
Thức ăn cao điểm 333 kg/ngày × 15 ngày dự trữ, xếp 0,8 t/m², +40 % lối đi|Peak feed 333 kg/day × 15 days stock, stacked 0.8 t/m², +40 % aisles
0,4 m² / 100 m² mặt nước ao nuôi, tối thiểu 12 m²|0.4 m² per 100 m² production water surface, minimum 12 m²
1 máy thổi × 6 m² + 8 m² lối thao tác|1 blower × 6 m² + 8 m² working aisle
2 bơm × 6 m² + 6 m²|2 pumps × 6 m² + 6 m²
Nhà máy phát điện|Generator plant
Máy phát 136 kVA|136 kVA generator
Trạm biến áp|Substation
P lắp đặt 49 kW → S cần 54 kVA → máy 75 kVA|Installed P 49 kW → S needed 54 kVA → 75 kVA unit
Phòng kiểm tra nước, bệnh|Water & disease testing lab
Kiểm tra pH, kiềm, NH3, NO2, vi khuẩn, PCR nhanh|Test pH, alkalinity, NH3, NO2, bacteria, rapid PCR
Nhà điều hành|Operations office
24 m² + 3 m² × 2 người quản lý / kỹ thuật|24 m² + 3 m² × 2 managers / technicians
Nhà ở công nhân|Worker housing
4 người × 8 m²|4 persons × 8 m²
Nhà ăn + khu vệ sinh|Canteen + toilets
12 m² + 1,5 m² × 4 người|12 m² + 1.5 m² × 4 persons
Khu khử trùng xe, người (cổng)|Vehicle and personnel disinfection area (gate)
Hố nhúng bánh xe 4 × 3 m + khu thay đồ, rửa tay|Tyre-dip pit 4 × 3 m + changing and hand-washing area
Nhà bảo vệ tại cổng|Guard house at the gate
Sân phơi / chứa bùn|Sludge drying / storage yard
Bùn ướt 84.4 m³/vụ, phơi dày 0,4 m|Wet sludge 84.4 m³/cycle, drying layer 0.4 m
Xưởng sửa chữa, kho dụng cụ|Repair workshop, tool store
Sửa chữa quạt, bơm; kho phụ tùng, bạt|Repair of aerators and pumps; spare parts and liner store
Danh sách công trình|Building list
Công trình khác|Other building
Chọn một công trình trong danh sách hoặc trên bản vẽ (kéo để di chuyển).|Select a building in the list or on the drawing (drag to move).
Cấp nước áp lực, tự chảy, thải, xả, khí, điện 3 pha — kiểm tra cao độ, độ dốc, vận tốc, sụt áp (TAOFARM GD4, 8.4, 9.0).|Pressurized supply, gravity supply, wastewater, discharge, air and 3-phase power — checks of elevation, slope, velocity and voltage drop (TAOFARM GD4, 8.4, 9.0).
Tuyến|Routes
cảnh báo|warning
Rãnh / mương|Ditch / channel
Rãnh thoát nước|Drainage ditch
Cân bằng nước, oxy, điện năng, bơm, chất thải, đào đắp (TAOFARM GD5) và kiểm tra 9.0.|Water balance, oxygen, electrical energy, pumps, waste, earthworks (TAOFARM GD5) and 9.0 checks.
Ao nuôi/ương|Production / nursery ponds
Nước cấp / ngày|Supply water / day
V × 10% + S × 10 mm bay hơi, thấm = 845 m³/ngày|V × 10% + S × 10 mm evaporation, seepage = 845 m³/day
Ao chứa + lắng + xử lý + sẵn sàng|Storage + settling + treatment + ready ponds
Nước đã xử lý / ao nuôi lớn nhất|Treated water / largest production pond
Cần (×an toàn)|Needed (× safety)
Đơn vị kg O₂/h. Nhu cầu = sinh khối × thức ăn % × O₂/kg thức ăn / 24.|Unit kg O₂/h. Demand = biomass × feed % × O₂/kg feed / 24.
Điện năng / vụ (60 ngày)|Electrical energy / cycle (60 days)
Chi phí điện / kg tôm|Electricity cost / kg shrimp
H tĩnh m|Static head m
Tổn thất m|Head loss m
không có|none
Cột áp đóng van|Shut-off head
NPSH có / cần|NPSH available / required
Đất cần (× đầm nén 1.15)|Soil needed (× compaction 1.15)
thiếu 3.259 m³ (mua thêm đất)|short 3,259 m³ (buy additional soil)
RCBO 30mA (thiết bị bên ao)|RCBO 30 mA (equipment in pond)
MCCB + khởi động|MCCB + starter
Sửa hệ số|Edit factors
NƯỚC|WATER
Bay hơi + thấm (mm/ngày)|Evaporation + seepage (mm/day)
Dự trữ nước cấp tối thiểu (ngày)|Minimum supply-water storage (days)
Lưu nước thải tối thiểu (ngày)|Minimum wastewater retention (days)
Giờ bơm cấp / ngày|Supply pumping hours / day
Thức ăn cuối vụ (% sinh khối/ngày)|End-of-cycle feed (% biomass/day)
Nhu cầu O2 (kg O2 / kg thức ăn)|O2 demand (kg O2 / kg feed)
Ống nano: hiệu suất O2 (%/m sâu)|Nano tube: O2 transfer efficiency (%/m depth)
Hệ số an toàn oxy (cấp/nhu cầu)|Oxygen safety factor (supply / demand)
ĐIỆN|ELECTRICAL
Giờ chạy quạt / ngày|Paddlewheel run hours / day
Giờ chạy máy thổi, tạo oxy / ngày|Blower and oxygen generator run hours / day
Giá điện (đ/kWh)|Electricity price (VND/kWh)
Hệ số hiệu chỉnh dòng cho phép cáp|Cable ampacity correction factor
Dòng khởi động trực tiếp / dòng định mức|Direct-start current / rated current
THẢI|WASTEWATER
FCR (kg thức ăn / kg tôm)|FCR (kg feed / kg shrimp)
Bùn khô (kg / kg thức ăn)|Dry sludge (kg / kg feed)
Đạm thức ăn (%)|Feed protein (%)
ĐẤT|SOIL
Mái ngoài bờ ao nuôi 1:m|Outer dike slope of production ponds 1:m
Hệ số đầm nén đất đắp|Fill compaction factor
Hệ số Hazen-Williams C|Hazen-Williams coefficient C
Cột áp bơm khi đóng van / cột áp định mức|Pump shut-off head / rated head
NPSH cần của bơm (m)|Pump NPSH required (m)
Hệ số an toàn nhu cầu oxy (bùn đáy, tảo, ban đêm)|Oxygen demand safety factor (bottom sludge, algae, night)
Hiệu suất chuyển oxy chuẩn / 1 m ngập (1/m)|Standard oxygen transfer efficiency / 1 m submergence (1/m)
Hệ số hiện trường (nước mặn, nhiệt độ, bẩn)|Field factor (salinity, temperature, fouling)
THI CÔNG|CONSTRUCTION
Độ sâu chôn ống/cáp (mm)|Pipe / cable burial depth (mm)
Bề rộng rãnh = D ngoài + (mm)|Trench width = outside D + (mm)
Lớp cát đệm dưới và trên ống (mm)|Sand bedding below and above pipe (mm)
Thủy lực ống siphon (chung)|Siphon pipe hydraulics (general)
Thời gian tháo cạn|Drain-down time
Hệ số k|Factor k
Manning (chảy không áp)|Manning (free-surface flow)
Darcy-Weisbach (có áp)|Darcy-Weisbach (pressurized)
PN tối thiểu|Minimum PN
y/D tối đa|Maximum y/D
v tối đa|Maximum v
Cột nước sẵn có (Darcy)|Available head (Darcy)
Khái toán theo khối lượng thiết kế × đơn giá tham khảo (sửa được), chi phí vận hành, doanh thu, hoàn vốn và độ nhạy. Chỉ dùng để so sánh phương án, không thay dự toán theo định mức.|Estimate from design quantities × reference unit prices (editable), operating costs, revenue, payback and sensitivity. For comparing options only; does not replace a standard-rate estimate.
tỷ đồng tổng đầu tư|billion VND total investment
đ/kg giá thành|VND/kg production cost
năm hoàn vốn|years payback
Thiết kế thử hai chế độ trên bản sao dự án (không thay đổi dự án đang mở) và so sánh vốn đầu tư, chiếm đất, hiệu quả.|Trial design of both modes on a copy of the project (the open project is unchanged) and comparison of capital cost, land use and returns.
Chu kỳ 1 vụ (nuôi + chuẩn bị)|One cycle (grow-out + preparation)
Thả (con)|Stocked (pcs)
Cung / cần|Supply / need
Ương|Nursery
Nuôi thương phẩm|Commercial grow-out
Hạ tầng|Infrastructure
Con giống|Post-larvae
Thức ăn|Feed
Nhân công|Labor
1.558 triệu đ|1,558 million VND
196 triệu đ|196 million VND
587 triệu đ|587 million VND
104.916 đ/kg|104,916 VND/kg
Giá thành đ/kg|Cost VND/kg
Giá bán −10 %|Selling price −10 %
Tỷ lệ sống −10 điểm|Survival −10 points
Giá thức ăn +10 %|Feed price +10 %
Bất lợi kép (giá −10 %, sống −10)|Combined adverse case (price −10 %, survival −10)
Đào rãnh chôn ống / cáp|Trench excavation for pipe / cable
Cát đệm rãnh|Trench sand bedding
Đào rãnh / mương hở|Open ditch / channel excavation
Bạt HDPE (ao nuôi + phụ trợ)|HDPE liner (production + support ponds)
Vách ao tròn nổi|Circular raised pond wall
Hố siphon composite|Composite siphon sump
Bê tông (hố ga, hố siphon BT, bể, tường)|Concrete (manholes, concrete siphon sumps, tanks, walls)
Ống nước, ống khí (4258 m)|Water and air pipes (4,258 m)
trọn gói|lump sum
Cáp điện (951 m)|Power cable (951 m)
Ống nano AM-NANO-25|AM-NANO-25 nano tube
Tủ điện, lắp đặt điện|Switchboard and electrical installation
Trạm biến áp 75 kVA|75 kVA substation
NBV01 — Nhà bảo vệ|NBV01 — Guard house
KKT01 — Khu khử trùng xe, người (cổng)|KKT01 — Vehicle and personnel disinfection area (gate)
NDH01 — Nhà điều hành|NDH01 — Operations office
NOC01 — Nhà ở công nhân|NOC01 — Worker housing
NAV01 — Nhà ăn + khu vệ sinh|NAV01 — Canteen + toilets
LAB01 — Phòng kiểm tra nước, bệnh|LAB01 — Water & disease testing lab
KTA01 — Kho thức ăn|KTA01 — Feed store
KHC01 — Kho hóa chất, chế phẩm|KHC01 — Chemical & product store
XSC01 — Xưởng sửa chữa, kho dụng cụ|XSC01 — Repair workshop, tool store
NMP01 — Nhà máy phát điện|NMP01 — Generator plant
NTK01 — Nhà đặt máy thổi khí|NTK01 — Blower house
NTB01 — Nhà trạm bơm|NTB01 — Pump station house
SPB01 — Sân phơi / chứa bùn|SPB01 — Sludge drying / storage yard
Lưới chắn chim ao nuôi|Bird netting over production ponds
Nhà màng ao ương|Nursery membrane house
Khảo sát, thiết kế, quản lý dự án|Survey, design, project management
Dự phòng|Contingency
Sản xuất|Production
Giá con giống (post-larvae)|Post-larvae price
đ/con|VND/larva
Giá thức ăn|Feed price
Giá bán tôm ở cỡ thu hoạch|Shrimp selling price at harvest size
Hóa chất, chế phẩm sinh học|Chemicals and biological products
% thức ăn|% of feed
Lương bình quân|Average wage
đ/người/tháng|VND/person/month
Số ao nuôi do 1 công nhân phụ trách|Production ponds per worker
ao/người|ponds/person
Quản lý, kỹ thuật, bảo vệ|Management, technical, security
người|persons
Cải tạo, chuẩn bị ao giữa 2 vụ|Pond renovation and preparation between cycles
ngày|days
Dự trữ thức ăn trong kho|Feed kept in store
Tài chính|Finance
Bảo trì (% vốn thiết bị, bạt, ống)|Maintenance (% of equipment, liner, pipe capital)
%/năm|%/year
Chi phí khác (% chi phí biến đổi)|Other costs (% of variable costs)
Thời gian khấu hao bình quân|Average depreciation period
năm|years
Lãi vay tính trên vốn đầu tư|Loan interest on investment capital
Sửa đơn giá|Edit unit prices
Đào đất bằng máy|Mechanical excavation
đ/m³|VND/m³
Đất mua thêm (gồm vận chuyển)|Purchased fill (incl. transport)
Cát đệm ống|Pipe sand bedding
Bạt HDPE (gồm hàn, lắp)|HDPE liner (incl. welding, installation)
đ/m²|VND/m²
Vách ao tròn nổi (khung thép + lưới + công)|Circular raised pond wall (steel frame + mesh + labor)
Đầm nén, gia cố đáy và mái ao đất|Compaction, reinforcement of earthen pond bottom and slopes
Bê tông cốt thép (gồm cốp pha, thép)|Reinforced concrete (incl. formwork, steel)
đ/cái|VND/pc
Ống nhựa: đơn giá ≈ k × OD²|Plastic pipe: unit price ≈ k × OD²
đ/(mm²·m)|VND/(mm²·m)
Cáp điện: đơn giá ≈ k × tiết diện pha|Power cable: unit price ≈ k × phase cross-section
Phụ kiện, van, co, tê (% giá ống)|Fittings, valves, elbows, tees (% of pipe price)
Cống BTCT: đơn giá ≈ k × D|Reinforced concrete culvert: unit price ≈ k × D
đ/(mm·m)|VND/(mm·m)
đ/kW|VND/kW
đ/kVA|VND/kVA
Ống nano / vi bọt|Nano / micro-bubble tube
đ/m|VND/m
Tủ điện, lắp đặt điện (% giá thiết bị)|Switchboard and installation (% of equipment price)
Trạm biến áp trọn gói|Complete substation package
Đường dây trung thế đấu nối|Medium-voltage connection line
đ/km|VND/km
Kho, xưởng, nhà thiết bị|Stores, workshop, equipment house
Nhà ở, điều hành, nhà ăn, bảo vệ|Housing, operations office, canteen, guard house
Phòng thí nghiệm|Laboratory
Sân bê tông (phơi bùn, khử trùng)|Concrete yard (sludge drying, disinfection)
Lưới chắn chim (gồm cột, dây)|Bird netting (incl. posts, wire)
Lót rãnh (bê tông / bạt)|Ditch lining (concrete / liner)
Bạt, hố siphon, ống, hố ga, tuyến, thiết bị, rãnh — có hao hụt (TAOAOBOM + TAOAOHO).|Liner, siphon sumps, pipes, manholes, routes, equipment, ditches — with waste allowance (TAOAOBOM + TAOAOHO).
Composite (đếm cái)|Composite (counted per piece)
Bê tông (m³)|Concrete (m³)
Dày thành hố BT|Concrete sump wall thickness
Dày đáy hố BT|Concrete sump base thickness
Tính bạt lót hố siphon|Include siphon sump liner
Bê tông cốt thép|Reinforced concrete
Tường xây gạch|Brick wall
Kết cấu khác|Other structure
Dày kết cấu thành (0 = bỏ)|Wall structure thickness (0 = omit)
Neo bạt ao phụ trợ|Support pond liner anchorage
Dày tường ao phụ trợ BT|Support pond concrete wall thickness
Tổng hợp từ các dòng chi tiết|Summary from detail rows
Khung thép + lưới|Steel frame + mesh
Ống siphon ao|Pond siphon pipe
Thành hố ga|Manhole wall
Bê tông C30|Concrete C30
Bản đáy hố ga|Manhole base slab
Nắp hố ga|Manhole cover
Tuyến: Cấp nước áp lực (sau bơm)|Route: Pressurized supply (after pump)
Tuyến: Cấp nước tự chảy giữa các ao|Route: Gravity supply between ponds
Tuyến: Thoát / dẫn thải tự chảy|Route: Gravity drainage / wastewater conveyance
Tuyến: Xả ra nguồn tiếp nhận|Route: Discharge to receiving water body
Tuyến: Ống khí (máy thổi → ao)|Route: Air line (blower → pond)
Tuyến: Cấp điện 3 pha 380 V|Route: 3-phase 380 V power supply
Cống|Culvert
Cống BTCT D600|Reinforced concrete culvert D600
Thiết bị: Quạt nước / tuabin|Equipment: Paddlewheel / turbine aerator
Thiết bị: Hệ oxy đáy (ống nano / vi bọt)|Equipment: Bottom oxygen system (nano tube / micro-bubble)
Thiết bị: Bơm nước|Equipment: Water pump
Thiết bị: Máy thổi khí|Equipment: Air blower
Thiết bị: Máy phát điện|Equipment: Generator
Bảng thiết bị|Equipment table
Tuyến (38)|Routes (38)
Lưới B40 + trụ BT|B40 mesh + concrete posts
Bạt / tôn|Liner / sheet metal
Lưới PE + dây cáp|PE mesh + cable wire
mắt 5–10 cm|5–10 cm mesh
Đào|Cut
Đắp|Fill
San nền: đào|Grading: cut
Z san nền 0.00 m|Grading Z 0.00 m
San nền: đắp|Grading: fill
Tổng hợp lỗi (phải sửa) và cảnh báo (nên xem xét) từ tất cả các bước (TFKIEMTRA).|Summary of errors (must fix) and warnings (review) from all steps (validation).
Cửa xả Z=0.19 thấp hơn triều cao 1.50: cần van 1 chiều / cửa phai|Outfall Z = 0.19 is below high-tide 1.50: needs a check valve / flap gate
Đào rãnh|Trench excavation
Sâu chôn 700 mm|Burial depth 700 mm
Cát đệm rãnh|Trench sand bedding
100 mm trên/dưới|100 mm above/below
Công trình: Nhà bảo vệ|Building: Guard house
Công trình: Khu khử trùng xe, người (cổng)|Building: Vehicle and personnel disinfection area (gate)
Công trình: Nhà điều hành|Building: Operations office
Công trình: Nhà ở công nhân|Building: Worker housing
Công trình: Nhà ăn + khu vệ sinh|Building: Canteen + toilets
Công trình: Phòng kiểm tra nước, bệnh|Building: Water & disease testing lab
Công trình: Kho thức ăn|Building: Feed store
Công trình: Kho hóa chất, chế phẩm|Building: Chemical & product store
Công trình: Xưởng sửa chữa, kho dụng cụ|Building: Repair workshop, tool store
Công trình: Nhà máy phát điện|Building: Generator plant
Công trình: Trạm biến áp|Building: Substation
Công trình: Nhà đặt máy thổi khí|Building: Blower house
Công trình: Nhà trạm bơm|Building: Pump station house
Công trình: Sân phơi / chứa bùn|Building: Sludge drying / storage yard
Xây dựng|Construction
Đào Rãnh thoát nước|Cut: Drainage ditch
Z nước|Water Z
Đất|Soil
Đổ về|Discharges to
Vai trò|Role
Số lượng|Quantity
Xóa trạm|Delete station
Thiết bị theo ao|Equipment by pond
Quạt|Aerators
Bảng tổng hợp thiết bị|Equipment summary
Mô tả|Description
Tổng công suất (không tính máy phát)|Total power (excluding generators)
Máy phát|Generator
Kết luận|Conclusion
Nạp CSV catalogue|Import catalog CSV
Tải catalogue CSV|Download catalog CSV
Sửa (13)|Edit (13)
Sản xuất|Production
Cải tạo|Renovation
Thức ăn (FCR)|Feed (FCR)
Khảo sát địa chất|Geotechnical survey
Dự phòng|Contingency
Đếm theo cái|Counted per piece
Thiết bị:|Equipment:
Đào / đắp|Cut / fill
Chi phí điện / vụ|Electricity cost per cycle
Cần ít nhất|At least
Sửa hệ số|Edit factors
Mặc định 10; khoảng 0 .. 100|Default 10; range 0 .. 100
Đã thêm 8 ao|Added 8 ponds
Thiếu / sai số liệu: x|Missing / invalid data: x
Thiếu / sai số liệu|Missing / invalid data
Cần dữ liệu dự án hợp lệ.|Valid project data is required.
Bình Minh PVC-U OD250x6.2 PN6|Binh Minh PVC-U OD250×6.2 PN6
Bình Minh PVC-U OD160x4 PN6|Binh Minh PVC-U OD160×4 PN6
— đoạn này cần bơm|— pump needed for this section
(chưa đặt tên)|(untitled)
Ao|Pond
Chọn ao phụ trợ|Select support ponds
Đóng (Esc)|Close (Esc)
★ Theo điều kiện (khuyến nghị)|★ By site conditions (recommended)
Đầy đủ 9 ao|Full: 9 ponds
Tối giản 3 ao|Compact: 3 ponds
V gợi ý m³|Suggested V m³
Nên có|Recommended
Tùy chọn|Optional
Không cần|Not needed
Gộp thể tích ao bị bỏ vào ao còn lại cùng chuỗi (khuyến nghị)|Add the volume of omitted ponds to the remaining ponds in the same chain (recommended)
Hủy|Cancel
Thiết kế tự động|Auto design
Áp dụng & thiết kế lại|Apply & redesign
⚙ Chọn ao phụ trợ & thiết kế lại|⚙ Select support ponds & redesign
Lựa chọn hiện tại|Current selection
Lựa chọn|Selection
Đủ 9 chức năng.|All 9 functions.
Cần ít nhất 1 ao xử lý nước cấp (chứa, lắng, lọc, xử lý hoặc sẵn sàng).|At least 1 supply-water pond is required (storage, settling, filter, treatment or ready).
Cần ít nhất 1 ao nhận nước thải (lắng thải, xử lý thải hoặc xử lý cuối).|At least 1 wastewater pond is required (settling, treatment or final treatment).
Chưa có ao nuôi hợp lệ để gợi ý ao phụ trợ.|No valid production pond to base the support-pond suggestion on.
Dự trữ nước cấp nhiều ngày, chủ động khi nguồn bị ô nhiễm, triều thấp, mất mặn|Stores supply water for several days; keeps the farm running when the source is polluted, at low tide or when salinity drops
Lắng phù sa, chất lơ lửng của nước nguồn (có vách ngăn dòng chảy)|Settles silt and suspended solids from the source water (with flow baffles)
Lọc sinh học / nhuyễn thể, rong lọc làm sạch hữu cơ, khí độc|Biological filtration with shellfish / seaweed to remove organics and toxic gases
Diệt khuẩn, diệt giáp xác mang mầm bệnh (chlorine…), cân bằng môi trường|Disinfection and removal of disease-carrying crustaceans (chlorine…), water conditioning
Chứa nước đã xử lý, sẵn sàng cấp nhanh cho ao nuôi|Holds treated water ready for fast supply to production ponds
Lắng phân, bùn từ xi-phông đáy (có thể thay bằng sân phơi bùn)|Settles manure and sludge from bottom siphoning (can be replaced by a sludge drying yard)
Lắng nước xi-phông, nước xả thu hoạch trước khi xử lý|Settles siphon water and harvest discharge before treatment
Xử lý sinh học nước thải (vi sinh, cá, rong)|Biological wastewater treatment (microbes, fish, seaweed)
Hồ sinh học cuối, ổn định nước trước điểm xả|Final biological lagoon that stabilises water before the outfall
Đã có ao chứa sẵn: có thể dùng thay, chỉ cần nếu ao sẵn ở ngoài khu / không chủ động|An existing storage pond can be used; only needed if it is off-site or not under your control
Nước giếng khoan ít phù sa: không cần lắng|Well water carries little silt: no settling needed
Ao chứa sẵn đã lắng một phần|The existing storage pond already settles part of the silt
Nước biển / sông nhiều phù sa|Sea / river water carries a lot of silt
Ít thay nước / tái sử dụng toàn bộ: cần lọc sinh học|Low water exchange / full reuse: biological filtration needed
Có thể gộp vào ao lắng / xử lý|Can be combined with the settling / treatment pond
Bắt buộc về an toàn sinh học: diệt mầm bệnh trước khi cấp|Required for biosecurity: kill pathogens before supply
Farm nhỏ: gộp với ao xử lý|Small farm: combine with the treatment pond
Nhiều ao: cần sẵn nước đã xử lý để cấp nhanh|Many ponds: treated water must be ready for fast supply
Dùng sân phơi bùn|Use a sludge drying yard
Có thể thay bằng sân phơi bùn|Can be replaced by a sludge drying yard
Nhận nước xi-phông, nước xả thu hoạch|Receives siphon water and harvest discharge
Farm nhỏ: gộp với ao lắng thải|Small farm: combine with the wastewater settling pond
Xả ra môi trường: phải xử lý đạt quy chuẩn|Discharge to the environment: must be treated to the standard
Tái sử dụng: xử lý trước khi về ao chứa|Reuse: treat before returning to the storage pond
Nên có khi nguồn tiếp nhận nhạy cảm|Recommended when the receiving water is sensitive
Nước tái sử dụng, không xả ra ngoài|Water is reused, not discharged
Ao xử lý + sẵn sàng|Treatment + ready pond
Quạt nước|Aerators
Loại / model quạt|Aerator type / model
— không dùng quạt —|— no aerators —
Dàn quạt cánh (paddlewheel)|Paddlewheel aerator
Dàn quạt dài nhiều cánh|Long-arm paddlewheel aerator
Quạt tuabin / oxy cục bộ (aspirator)|Aspirator / turbine aerator
Quạt phun mưa (fountain)|Fountain (spray) aerator
Motor giảm tốc giữa trục, bánh cánh hai bên, phao thuyền; hòa oxy và tạo dòng chảy mặt.|Gear motor in the middle of the shaft, paddle wheels on both sides, boat floats; adds oxygen and drives surface current.
Một motor ở đầu dàn, trục dài nhiều bánh cánh trên phao; tạo dòng chảy mạnh cho ao lớn.|One motor at the end of a long shaft carrying many paddle wheels on floats; strong current for large ponds.
Phao tròn, trục chân vịt nghiêng hút khí đẩy xuống; tạo dòng chảy đáy, gom chất thải về hố siphon.|Round float with an inclined propeller shaft that draws air and pushes it down; drives bottom current and gathers waste to the siphon pit.
Phao tròn, cánh bơm hở phun nước lên; hòa oxy tầng mặt, hầu như không tạo dòng.|Round float with an open impeller spraying water upwards; aerates the surface layer with almost no current.
Kiểu bố trí|Layout
Tự động theo hình ao và loại quạt|Automatic by pond shape and aerator type
Vòng quanh ao, đẩy tiếp tuyến (dòng xoáy)|Ring around the pond, tangential thrust (circular flow)
Các góc ao, đẩy chéo (ao chữ nhật)|Pond corners, thrust along the sides (rectangular ponds)
Dọc hai cạnh dài, đẩy ngược chiều (ao chữ nhật)|Along both long sides, opposite thrust (rectangular ponds)
Vòng trong quanh hố siphon (gom thải)|Inner ring around the siphon pit (waste gathering)
Rải đều trên mặt ao|Spread evenly over the pond
Các góc ao, đẩy chéo (ao chữ nhật) — chỉ ao chữ nhật|Pond corners (rectangular ponds only)
Dọc hai cạnh dài, đẩy ngược chiều (ao chữ nhật) — chỉ ao chữ nhật|Along both long sides (rectangular ponds only)
Chiều dòng chảy|Flow direction
Ngược chiều kim đồng hồ|Counter-clockwise
Cùng chiều kim đồng hồ|Clockwise
Khoảng cách tâm quạt tới mép nước|Distance from aerator centre to water edge
Bố trí vòng / góc / cạnh: tính từ mép mặt nước vào trong|Ring / corner / side layouts: measured inwards from the water edge
Góc xoay vị trí quạt đầu tiên|Rotation of the first aerator position
Xoay cả vòng quạt (ao tròn, bố trí vòng / tâm / rải đều)|Rotates the whole set (circular ponds; ring / centre / spread layouts)
Góc lệch hướng đẩy vào tâm|Thrust angle towards the centre
Số bánh cánh trên dàn|Paddle wheels per aerator
bánh|wheels
Oxy đáy & sinh khối|Bottom aeration & biomass
Sơ đồ bố trí quạt|Aerator layout diagram
Số quạt (trống = tự tính)|Number of aerators (blank = automatic)
Dàn quạt 1Hp - motor giảm tốc trục đứng 0.75kW|Paddlewheel 1 HP - vertical gear motor 0.75 kW
Dàn quạt 2Hp - motor giảm tốc, cánh 520mm|Paddlewheel 2 HP - gear motor, 520 mm blade
Dàn quạt 3Hp - motor giảm tốc, cánh 520mm|Paddlewheel 3 HP - gear motor, 520 mm blade
Quạt tuabin 2Hp - oxy cục bộ|Aspirator 2 HP - local oxygenation
Quạt tuabin 3Hp - oxy cục bộ|Aspirator 3 HP - local oxygenation
YC1.5 quạt 2HP 4 bánh|YC1.5 paddlewheel 2 HP, 4 wheels
STD-B24 quạt 2HP|STD-B24 paddlewheel 2 HP
Dàn quạt dài 2Hp - 1 motor, 12 bánh cánh|Long-arm paddlewheel 2 HP - 1 motor, 12 wheels
Quạt phun mưa 1Hp - phao tròn|Fountain aerator 1 HP - round float
Gợi ý|Suggestion
Chọn một ao phụ trợ để sửa. Bấm "Chọn ao phụ trợ & thiết kế lại" để chọn loại ao cần có và tự tính thể tích, kích thước.|Select a support pond to edit. Click "Select support ponds & redesign" to choose the pond types you need and size them automatically.`.split('\n').map(line => line.split('|')));

  // Câu "Không bố trí: …" của ghi chú ao phụ trợ
  const auxOff = rest => rest === 'Đủ 9 chức năng.' ? 'All 9 functions.' : rest.replace(/^Không bố trí: (.*?)( \(bùn ra sân phơi\))?\.$/, (m, list, mud) => `Not provided: ${list.split(', ').map(x => tr('Ao ' + x).replace(/ pond$/, '')).join(', ')}${mud ? ' (sludge to drying yard)' : ''}.`);
  const patterns = [
    [/^(.+) \(([\d.,]+) kW\)$/, (m, g, kw) => (labels.has(g) ? `${labels.get(g)} (${kw} kW)` : m)],
    [/^Hệ số oxy so với dàn cánh: ([\d.,]+)\.$/, 'Oxygen factor relative to a paddlewheel: $1.'],
    [/^(.+) · (dàn cánh|dàn dài|tuabin|phun mưa)$/, (m, g, k) => `${tr(g)} · ${{ 'dàn cánh': 'paddlewheel', 'dàn dài': 'long-arm', 'tuabin': 'aspirator', 'phun mưa': 'fountain' }[k]}`],
    [/^Tự tính: (\d+) quạt theo HP\/tấn sinh khối$/, 'Auto: $1 aerators by HP per tonne of biomass'],
    [/^Trống = mặc định \((\d+)°\)\. Dương: đẩy chếch vào tâm, gom chất thải về hố siphon$/, 'Blank = default ($1°). Positive: thrust angled towards the centre, gathering waste to the siphon pit'],
    [/^Trống = theo model \((\d+) bánh\)$/, 'Blank = per model ($1 wheels)'],
    [/^Sơ đồ bố trí: (\d+) × (\S+) \((dàn cánh|dàn dài|tuabin|phun mưa)(?:, (\d+) bánh)?\) — (.+)\. Mũi tên: hướng đẩy nước\.$/, (m, n, model, k, w, lay) => `Layout: ${n} × ${model} (${{ 'dàn cánh': 'paddlewheel', 'dàn dài': 'long-arm', 'tuabin': 'aspirator', 'phun mưa': 'fountain' }[k]}${w ? ', ' + w + ' wheels' : ''}) — ${tr(lay.charAt(0).toUpperCase() + lay.slice(1))}. Arrows: thrust direction.`],
    [/^Điều kiện dự án: nguồn nước (.+?); nước thải: (.+?); thay nước ([\d.,]+) %\/ngày; chế độ (đầy đủ|tối giản)\. Gợi ý dựa trên các điều kiện này — chọn theo yêu cầu và điều kiện thực tế\.$/, (m, a, b, c, d) => `Project conditions: water source ${tr(a)}; wastewater: ${tr(b)}; water exchange ${c} %/day; ${d === 'đầy đủ' ? 'full' : 'compact'} layout. Suggestions are based on these conditions — choose according to your requirements and actual site conditions.`],
    [/^Chọn (\d+)\/9 ao\. Thể tích ao bỏ được gộp vào ao còn lại \(giữ đủ dự trữ, lưu thải\)\. Lắng bùn bỏ → dùng sân phơi bùn\.$/, '$1/9 ponds selected. The volume of omitted ponds is added to the remaining ponds (storage and retention are kept). Omitted sludge pond → sludge drying yard.'],
    [/^Chọn (\d+)\/9 ao\. Không gộp thể tích: phần kiểm tra cân bằng nước có thể báo chưa đạt\. Lắng bùn bỏ → dùng sân phơi bùn\.$/, '$1/9 ponds selected. Volumes are not combined: the water balance check may fail. Omitted sludge pond → sludge drying yard.'],
    [/^Dự trữ ≥ (\d+) ngày nước cấp$/, 'Storage ≥ $1 days of supply water'],
    [/^Đã chọn (\d+) ao phụ trợ và thiết kế tự động$/, 'Selected $1 support ponds and auto-designed the farm'],
    [/^Ao phụ trợ đang chọn tay (\d+)\/9 \(bấm ⚙ Tự động để chọn lại\)\.$/, 'Support ponds selected manually: $1/9 (press ⚙ Auto design to change).'],
    [/^Ao phụ trợ chọn tay: (\d+)\/9 chức năng(, không gộp thể tích|, ao bỏ được gộp thể tích)\.$/, (m, n, g) => `Support ponds selected manually: ${n}/9 functions${g.includes('không') ? ', volumes not combined' : ', omitted volumes combined'}.`],
    [/^Ao phụ trợ theo chế độ (đầy đủ|tối giản)\.$/, (m, mode) => `Support ponds follow the ${mode === 'đầy đủ' ? 'full' : 'compact'} layout.`],
    [/^Không bố trí: (.*)\.$/, m => auxOff(m)],
    [/^Gộp: (.+)$/, (m, g) => `Combined: ${g.split(' + ').map(tr).join(' + ')}`],
    [/^Thiết kế farm tôm ao tròn lót bạt · v(.+)$/, 'Lined circular shrimp pond design · v$1'],
    [/^Mẫu: (.+)$/, (m, g) => `Template: ${tr(g)}`],
    [/^Đã tự lưu (.+)$/, 'Autosaved $1'],
    [/^Xuất tệp lỗi: (.+)$/, 'Export failed: $1'],
    [/^(\d+) lỗi([,·] | · )(\d+) cảnh báo$/, '$1 errors$2$3 warnings'],
    [/^(\d+) ao nuôi · (\d+) ao phụ trợ · (\d+) hố ga · (\d+) tuyến · (\d+) trạm$/, '$1 production ponds · $2 support ponds · $3 manholes · $4 routes · $5 stations'],
    [/^Nạp mẫu "(.+)"\? Dự án hiện tại vẫn hoàn tác được bằng Ctrl\+Z\.$/, 'Load template "$1"? Press Ctrl+Z to restore the current project.'],
    [/^Xóa (.+) khỏi dự án\? \(có thể hoàn tác bằng Ctrl\+Z\)$/, 'Delete $1 from the project? (Undo with Ctrl+Z)'],
    [/^Chuyển sang chế độ "(.+)" và thiết kế lại ao phụ trợ, trạm, tuyến, công trình\? \(Hoàn tác được bằng Ctrl\+Z\)$/, (_, mode) => `Switch to the "${labels.get(mode) || mode}" layout and redesign support ponds, stations, routes and buildings? (Undo with Ctrl+Z)`],
    [/^Mặc định (.+); khoảng (.+)$/, 'Default $1; range $2'],
    [/^Mặc định (.+)$/, 'Default $1'],
    [/^(\d+) tuyến$/, '$1 routes'],
    [/^Tuyến \((\d+)\)$/, 'Routes ($1)'],
    [/^(\d+) ao, S nước ([\d.,]+) m², V (?:nước )?([\d.,]+) m³$/, '$1 ponds, water area $2 m², volume $3 m³'],
    [/^Catalogue thiết bị \((\d+) dòng\)$/, 'Equipment catalog ($1 rows)'],
    [/^Danh sách \((\d+)\)$/, 'List ($1)'],
    [/^Danh sách ao nuôi \((\d+)\)$/, 'Production pond list ($1)'],
    [/^Đã thêm (\d+) ao$/, 'Added $1 ponds'],
    [/^Ao (.+) là ô đầu tiên và là gốc lưới \(X = (.+), Y = (.+) mm\)\.$/, 'Pond $1 occupies the first cell at the grid origin (X = $2, Y = $3 mm).'],
    [/^Lưới gồm (\d+) ao, trong đó có ao gốc\.$/, 'The grid contains $1 pond(s), including the origin pond.'],
    [/^Thiếu \/ sai số liệu: (.+)$/, 'Missing / invalid data: $1'],
    [/^(\d+) mm trên\/dưới$/, '$1 mm above/below'],
    [/^sâu chôn (\d+) mm$/, 'buried $1 mm deep'],
    [/^Đào rãnh (.+)$/, (m, g) => `Trench excavation: ${tr(g)}`],
    [/^Cát đệm rãnh (.+)$/, (m, g) => `Trench sand bedding: ${tr(g)}`],
    [/^Cấp: (\S+) \(Z nước min ([\d.]+)\) → (\S+) \(Z nước max ([\d.]+)\)$/, 'Supply: $1 (min water Z $2) → $3 (max water Z $4)'],
    [/^Thải: (\S+) \(Z nước min ([\d.]+)\) → (\S+) \(Z nước max ([\d.]+)\)$/, 'Wastewater: $1 (min water Z $2) → $3 (max water Z $4)'],
    [/^([\d.,]+) triệu đ$/, '$1 million VND'],
    [/^([\d.,]+) đ\/kg$/, '$1 VND/kg'],
    [/^([\d.,]+) đ$/, '$1 VND'],
    [/^([\d.,]+) tỷ đồng$/, '$1 billion VND'],
    [/^([\d.,]+) năm$/, '$1 years'],
    [/^([\d.,]+) ĐẠT$/, '$1 PASS'],
    [/^([\d.,]+) DƯ NHIỀU$/, '$1 EXCESS'],
    [/^([\d.,]+) m² \(đặt hàng\)$/, '$1 m² (order quantity)'],
    [/^(\d+) tuyến, ([\d.,]+) m$/, '$1 routes, $2 m'],
    [/^(\d+) lít\/ph$/, '$1 L/min'],
    [/^(\d+) m3\/h nước$/, '$1 m³/h water'],
    [/^Z đất TN = (.+)$/, 'Existing ground Z = $1'],
    [/^Z triều (.+) mm$/, 'Tide Z $1 mm'],
    [/^Diện tích đất (.+) ha$/, 'Site area $1 ha'],
    [/^Độ mặn (.+)$/, 'Salinity $1'],
    [/^(\d+) con\/m²$/, '$1 shrimp/m²'],
    [/^(\d+) con\/kg$/, '$1 shrimp/kg'],
    [/^sống (\d+)%$/, 'survival $1%'],
    [/^Thay nước (\d+)%\/ngày$/, 'Water exchange $1%/day'],
    [/^(\d+) vụ\/năm$/, '$1 cycles/year'],
    [/^x y z \(mm\) mỗi dòng, ví dụ:\s*0 0 800\s*100000 0 650$/, 'x y z (mm) per line, e.g.:\n0 0 800\n100000 0 650'],
    [/^AQUA MINA (.+)$/, (m, g) => `AQUA MINA ${tr(g)}`],
    [/^(\d+) m3\/ngày$/, '$1 m³/day'],
    [/^(\d+) ngày$/, '$1 days'],
    [/^([\d.,]+) m³ = ([\d.,]+) ngày cấp \(≥ (\d+)\)$/, '$1 m³ = $2 days of supply (≥ $3)'],
    [/^([\d.,]+) m³ \/ (\S+) ([\d.,]+) m³ \(nạp đầy 1 ao\)$/, '$1 m³ / $2 $3 m³ (fills one pond)'],
    [/^cần ([\d.,]+) m³\/h \((\d+) giờ\/ngày\); đã đặt ([\d.,]+) m³\/h$/, 'needed $1 m³/h ($2 h/day); installed $3 m³/h'],
    [/^([\d.,]+) m³\/ngày; ao lắng\/xử lý thải ([\d.,]+) m³ → lưu ([\d.,]+) ngày \(≥ (\d+)\)$/, '$1 m³/day; settling/treatment pond for wastewater $2 m³ → retention $3 days (≥ $4)'],
    [/^ao (\S+) ([\d.,]+) m³ vào ao thải ([\d.,]+) m³$/, 'pond $1 $2 m³ into wastewater pond $3 m³'],
    [/^([\d.,]+) m → ống (PN\d+)$/, '$1 m → $2 pipe'],
    [/^([\d.,]+) m³ = ([\d.,]+) vụ$/, '$1 m³ = $2 cycles'],
    [/^(.+) \(([A-Z]{2,6})\)$/, (m, g, c) => (labels.has(g) ? `${labels.get(g)} (${c})` : m)],
    [/^(.+) \((\d+)\)$/, (m, g, n) => (labels.has(g) ? `${labels.get(g)} (${n})` : m)],
  ];

  // Dịch một chuỗi đơn (không chứa " | ")
  function translateOne(source) {
    const exact = labels.get(source);
    if (exact !== undefined) return exact;
    const shortcut = source.match(/^(.+) (\([A-Z]\))$/);
    if (shortcut && labels.has(shortcut[1])) return `${labels.get(shortcut[1])} ${shortcut[2]}`;
    const pattern = patterns.find(([test]) => test.test(source));
    if (pattern) return source.replace(pattern[0], pattern[1]);
    return undefined;
  }

  const tr = s => translateOne(s) ?? s;

  function translate(value) {
    if (language !== 'en' || typeof value !== 'string') return value;
    const source = value.trim();
    if (!source) return value;
    // Chuỗi ghép "A | B | C" được dịch từng phần trước, tránh mẫu bắt cả chuỗi
    let english = source.includes(' | ')
      ? source.split(' | ').map(part => tr(part.trim())).join(' | ')
      : translateOne(source);
    return english === undefined ? value : value.replace(source, () => english);
  }

  const textSources = new WeakMap();
  const attributeSources = new WeakMap();
  const attributes = ['title', 'aria-label', 'placeholder'];
  const excluded = 'script,style,[contenteditable],[data-ui-language]';

  function localizeText(node) {
    if (node.parentElement?.closest(excluded) || node.parentElement?.classList.contains('proj')) return;
    const previous = textSources.get(node);
    const source = previous && node.data === previous.display ? previous.source : node.data;
    const display = translate(source);
    if (previous || display !== source) textSources.set(node, { source, display });
    if (node.data !== display) node.data = display;
  }

  function localizeAttribute(element, name) {
    if (element.closest(excluded)) return;
    const value = element.getAttribute(name);
    let sources = attributeSources.get(element);
    if (value === null) { sources?.delete(name); return; }
    const previous = sources?.get(name);
    const source = previous && value === previous.display ? previous.source : value;
    const display = translate(source);
    if (previous || display !== source) {
      if (!sources) { sources = new Map(); attributeSources.set(element, sources); }
      sources.set(name, { source, display });
    }
    if (value !== display) element.setAttribute(name, display);
  }

  function localize(node) {
    if (node.nodeType === Node.TEXT_NODE) { localizeText(node); return; }
    if (node.nodeType !== Node.ELEMENT_NODE || node.closest(excluded)) return;
    for (const name of attributes) localizeAttribute(node, name);
    for (const child of node.childNodes) localize(child);
  }

  function start() {
    document.documentElement.lang = language;
    // Hộp thoại thông báo cũng phải theo ngôn ngữ đang chọn
    const nativeAlert = window.alert.bind(window);
    const nativeConfirm = window.confirm.bind(window);
    window.alert = message => nativeAlert(translate(String(message)));
    window.confirm = message => nativeConfirm(translate(String(message)));
    localize(document.body);
    new MutationObserver(records => {
      for (const record of records) {
        if (!record.target.isConnected) continue;
        if (record.type === 'attributes') localizeAttribute(record.target, record.attributeName);
        else if (record.type === 'characterData') localizeText(record.target);
        else for (const node of record.addedNodes) if (node.isConnected) localize(node);
      }
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes });
  }

  function select(next) {
    if (next !== 'vi' && next !== 'en') return;
    language = next;
    document.documentElement.lang = language;
    try { localStorage.setItem(storageKey, language); } catch {}
    localize(document.body);
  }

  return { translate, select, start, get current() { return language; } };
})();
