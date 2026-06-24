import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "카피라이트 스튜디오",
  description: "상품 정보를 실무용 홍보 콘텐츠로 바꾸고 기록하는 웹앱",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
