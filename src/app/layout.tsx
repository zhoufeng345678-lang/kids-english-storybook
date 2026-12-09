import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '儿童英语绘本',
  description: '根据英文单词卡生成儿童英文故事读本',
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
