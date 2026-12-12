import { Plus_Jakarta_Sans } from 'next/font/google';
import ThemeRegistry from '@/theme/ThemeRegistry';
import { AuthProvider } from '@/context/AuthContext';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata = {
  title: 'Mediterranée Aquasal | Gestión de Condominio',
  description: 'Plataforma residencial para gestión de condominio y reservación de áreas comunes',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={plusJakarta.className}>
      <body style={{ margin: 0 }}>
        <ThemeRegistry>
          <AuthProvider>{children}</AuthProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
