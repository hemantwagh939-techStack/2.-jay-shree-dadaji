
import { Noto_Sans_Devanagari } from 'next/font/google';
import './globals.css';

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-devanagari',
});

export const metadata = {
  title: 'जय श्री दादाजी, सांगवी - देणगी व्यवस्थापन प्रणाली',
  description: 'Temple Donation Management System',
};

export default function RootLayout({ children }) {
  return (
    <html lang="mr">
      <body
        className={`${notoDevanagari.className} bg-[#FDF8F3] text-gray-800 antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
