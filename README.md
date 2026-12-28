# TempMail - Email tạm thời miễn phí

Ứng dụng email tạm thời được xây dựng với Next.js 16, tương tự như emailnator.com.

## Tính năng

- ✅ Tạo địa chỉ email tạm thời ngẫu nhiên
- ✅ Tuỳ chỉnh tên email
- ✅ Sao chép địa chỉ email một cách nhanh chóng
- ✅ Xem hộp thư và đọc email
- ✅ Xoá email
- ✅ Tự động làm mới hộp thư mỗi 10 giây
- ✅ Giao diện tiếng Việt, thân thiện với người dùng
- ✅ Responsive design - hoạt động tốt trên mọi thiết bị

## Công nghệ

- **Framework**: Next.js 16.5.3
- **Ngôn ngữ**: TypeScript
- **Styling**: Tailwind CSS 4
- **Icons**: Lucide React
- **Date formatting**: date-fns
- **Email API**: Guerrilla Mail API (miễn phí, không cần đăng ký)

## Cài đặt

1. Clone repository:
```bash
git clone <repository-url>
cd tempmail
```

2. Cài đặt dependencies:
```bash
npm install
```

3. Chạy development server:
```bash
npm run dev
```

4. Mở trình duyệt và truy cập: [http://localhost:3000](http://localhost:3000)

## Build production

```bash
npm run build
npm start
```

## Cấu trúc dự án

```
tempmail/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── email/
│   │   │       └── route.ts      # API route để xử lý email
│   │   ├── page.tsx               # Trang chính
│   │   ├── layout.tsx             # Layout wrapper
│   │   └── globals.css            # Global styles
│   └── ...
├── public/                        # Static assets
└── package.json
```

## API Endpoints

Tất cả API được xử lý thông qua `/api/email`:

- `POST /api/email` với action:
  - `get_email_address`: Tạo email mới
  - `get_email_list`: Lấy danh sách email
  - `fetch_email`: Xem chi tiết email
  - `del_email`: Xoá email
  - `set_email_user`: Đặt tên email tuỳ chỉnh

## Lưu ý

- Email tạm thời được giữ trong 1 giờ
- Không nên dùng cho các dịch vụ quan trọng
- Email sẽ tự động bị xoá sau 1 giờ không hoạt động

## License

MIT License - Tự do sử dụng cho mục đích cá nhân và thương mại.

## Đóng góp

Mọi đóng góp đều được chào đón! Hãy tạo pull request hoặc mở issue.
