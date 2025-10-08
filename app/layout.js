import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin', 'vietnamese'] });

export const metadata = {
  title: 'Hệ thống báo cáo điểm danh tuần',
  description: 'Quản lý và thống kê tình hình giảng dạy, điểm danh sinh viên theo tuần',
  keywords: 'báo cáo, điểm danh, giảng dạy, sinh viên, thống kê',
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}