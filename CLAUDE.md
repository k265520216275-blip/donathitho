# donathitho (tên cũ: donalingo)

Trước khi sửa, đọc `GHI-CHU-SUA-DOI.md`: phần "Làm việc nhanh" (lệnh, phát hành, kiểm tra, lỗi đã gặp) và "Quy ước cần giữ". Sau mỗi đợt sửa đáng kể, thêm một mục "Đợt N" vào cuối tệp đó và cập nhật quy ước nếu có quy ước mới.

- Trả lời và viết giao diện bằng tiếng Việt.
- Kho GitHub công khai: không commit `data/`, tài liệu gốc (PDF, docx), `ho-so-signpath.md`, email hay thông tin cá nhân.
- Thay chuỗi bằng script: dùng `replace(a, () => b)` hoặc `split/join`, kiểm tra chuỗi gốc xuất hiện đúng một lần.
- Sửa giao diện: kiểm tra cả sáng/tối và cả Bento/Donathitho gốc; tăng `?v=` trong `index.html`.
- Tên hiển thị là donathitho. Giữ nguyên các mã nội bộ để bản đã cài cập nhật đè được và không mất tiến độ: `vn.donalingo.app`, `ThomasDoan.donalingo`, thư mục `%APPDATA%\donalingo`, `donalingoDesktop`, khoá `donalingo-style`, biến `DONALINGO_*`.
- Không nhắc tên hay dùng nhận diện của ứng dụng khác. Việc dùng AI ghi trong `SU-DUNG-AI.md`; thêm nội dung do AI soạn thì cập nhật bảng ở đó.
- Phát hành: tăng `version`, đẩy `main`, đẩy thẻ `vX.Y.Z`; nếu cần cập nhật máy người dùng ngay thì `npm run dist:win` rồi cài lặng vào `D:\donalingo`.
