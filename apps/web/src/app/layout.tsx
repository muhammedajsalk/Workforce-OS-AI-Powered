import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/store/provider';

export const metadata: Metadata = {
  title: 'Workforce OS — Enterprise Workforce Operations',
  description: 'Single-organization AI-powered workforce operations platform.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F6F7F8] text-[#18212F] antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
