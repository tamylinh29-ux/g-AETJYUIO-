# Block Launcher v1.0.0 (Founder Edition)

React + TypeScript + Tailwind + Framer Motion + React Three Fiber + Supabase.
Đóng gói: Tauri (Windows/macOS), Capacitor (Android/iOS).

## 1. Chạy thử ngay (có sẵn dữ liệu mẫu, chưa cần Supabase)
```bash
npm install
npm run dev
```
Mở http://localhost:5173. Lần đầu sẽ thấy màn hình Founder Edition; muốn xem lại: xóa `app_version` trong localStorage.

## 2. Supabase (đồng bộ thời gian thực)
1. Tạo project tại supabase.com → SQL Editor → chạy toàn bộ `supabase/schema.sql`.
2. Sao chép `.env.example` thành `.env`, điền `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` (Project Settings → API).
3. Chạy lại `npm run dev`. Bấm **Publish** trong Block Studio: game sẽ hiện ngay trên mọi thiết bị đang mở app.
> Policy trong schema cho phép ai cũng đăng game (để demo). Hãy siết Row Level Security trước khi phát hành thật.

## 3. API Key của AI
Block Studio → khung "Trợ lý AI" → chọn OpenAI / Gemini / Claude → dán API Key (lưu trong localStorage của máy bạn).
- Tạo vật thể 3D, Viết script, Quét & sửa lỗi, Dịch code (Lua, Python, C#, C++, Java… → JavaScript của Studio).
- Script chạy một lần khi game bắt đầu và có thể thêm/sửa mảng `scene`.

## 4. Đóng gói
### Cách dễ nhất: GitHub Actions (không cần cài gì)
1. Tạo repo GitHub, push toàn bộ thư mục này lên.
2. (Tùy chọn) Settings → Secrets → thêm `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
3. Tab **Actions** → "Build Block Launcher" → Run workflow (hoặc push tag `v1.0.0`).
4. Tải file ở mục Artifacts: `.exe`/`.msi` (Windows), `.dmg` (macOS), `.apk` (Android).

### Build trên máy
```bash
npm install
npm run icons            # tạo icon từ app-icon.png
npm run desktop:build    # .exe (Windows) hoặc .dmg (macOS) - cần Rust: https://rustup.rs
npm run cap:android && npm run apk   # .apk (cần Android Studio/JDK 17) -> android/app/build/outputs/apk/debug
npm run cap:ios          # mở Xcode: npx cap open ios
```
### iPhone (.ipa)
Bắt buộc có máy Mac + Xcode + tài khoản Apple Developer (ký chứng chỉ). Sau `npm run cap:ios`: `npx cap open ios` → chọn Team ở Signing → Product → Archive → Distribute App để xuất `.ipa`. Không thể tạo `.ipa` cài được mà không có chứng chỉ Apple.

## Cấu trúc
```
src/App.tsx               điều hướng, Supabase Realtime
src/components/Welcome    màn hình Founder Edition (chỉ v1.0.0)
src/components/Launcher   kho game
src/components/Studio     Toolbox, Viewport 3D, Publish
src/components/AIPanel    chat AI + dịch code
src/components/GamePlayer chơi game, WASD hoặc joystick ảo
src-tauri/                Windows/macOS
capacitor.config.ts       Android/iOS
.github/workflows/        tự build
```
