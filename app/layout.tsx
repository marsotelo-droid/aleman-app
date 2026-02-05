import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Deutsch Lernen | Tu compañero de alemán',
  description: 'Aprende alemán con juegos interactivos usando tu propio vocabulario',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
