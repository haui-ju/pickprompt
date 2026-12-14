import Script from 'next/script';
import type { ReactNode } from 'react';

import './styles.css';

const PICKPROMPT_ORIGIN = process.env.NEXT_PUBLIC_PICKPROMPT_ORIGIN ?? 'http://localhost:4310';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        {children}
        {process.env.NODE_ENV === 'development' && (
          <Script src={`${PICKPROMPT_ORIGIN}/overlay.js`} strategy="afterInteractive" />
        )}
      </body>
    </html>
  );
}
