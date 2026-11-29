# Lab 2 Photo Sharing

Bài làm của Nguyễn Lê Đăng Quang.

## Chạy ứng dụng

Dùng Node.js 18 trở lên. Tạo file `.env` trong `photo-sharing-server` theo `.env.example` và đặt `DB_URL` thành URI kết nối MongoDB Atlas. Ứng dụng dùng database `photo_sharing_lab2` trên cụm đã cấu hình.

Chạy từ thư mục `lab2` trong PowerShell.

```powershell
cd photo-sharing-client
npm ci
npm run build
cd ../photo-sharing-server
npm ci
node db/dbLoad.js
npm start
```

Mở [Photo Sharing](http://127.0.0.1:8081). Chọn người dùng ở thanh bên, rồi chọn **View photos** để xem ảnh, bình luận và liên kết đến hồ sơ của người bình luận. Script `dbLoad.js` có thể chạy lại để bổ sung dữ liệu mẫu còn thiếu.

Số màu xanh là số ảnh của người dùng. Bấm số màu đỏ để xem các bình luận họ đã viết, kèm ảnh thu nhỏ. Bấm vào ảnh thu nhỏ hoặc dòng bình luận để mở đúng ảnh và xem tất cả bình luận của ảnh đó.

## API

| Đường dẫn | Dữ liệu trả về |
| --- | --- |
| `GET /user/list` | Danh sách gồm `_id`, `first_name` và `last_name`. |
| `GET /user/:id` | Hồ sơ người dùng, gồm thêm `location`, `description` và `occupation`. |
| `GET /photosOfUser/:id` | Ảnh của người dùng và bình luận kèm tên người viết. |
| `GET /user/counts` | Số ảnh và số bình luận đã viết của từng người dùng. |
| `GET /user/:id/comments` | Bình luận người dùng đã viết cùng thông tin ảnh tương ứng. |

Các API nhận `:id` trả HTTP 400 kèm thông báo nếu ID sai định dạng hoặc người dùng không tồn tại.

Khi sửa giao diện, có thể chạy `npm start` trong `photo-sharing-client` khi backend đang chạy. Máy chủ phát triển chuyển tiếp yêu cầu API và ảnh đến cổng 8081.
