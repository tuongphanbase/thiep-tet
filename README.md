# Thiệp và bao lì xì Tết Đinh Mùi 2027

Trang web: https://tuongphanbase.github.io/thiep-tet/

Trang tĩnh: gõ tên và lời chúc, chọn một trong bốn mẫu, tải ảnh PNG để gửi hoặc PDF khổ A4 để in. Không cần khóa, máy chủ hay bước dựng. Mở `index.html` là chạy, kể cả khi mở thẳng từ máy.

- `chu.js`: đường nét của tám bộ chữ (đủ dấu tiếng Việt). Mọi chữ trên thiệp vẽ bằng đường nét nên ảnh và bản in không lệ thuộc phông của máy.
- `ve.js`: hàm vẽ chữ. `to-in.js`: tờ in A4, ảnh, PDF. `app.js`, `kieu.css`: giao diện.
- `mau/*.js`: mỗi tệp một mẫu, đơn vị mm. Thêm mẫu: viết tệp mới gọi `TET.designs.push({...})` rồi thêm thẻ `<script>` trong `index.html`.
- Cỡ thành phẩm: thiệp 100 × 140 mm, bao 80 × 165 mm.
- `GIAY-PHEP-CHU.txt`: giấy phép chữ (SIL OFL 1.1).
