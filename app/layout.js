import './globals.css';
import Script from 'next/script';
import { Suspense } from 'react';
import localFont from 'next/font/local';
import AuthSessionSync from './AuthSessionSync';
import WebsiteAgent from './components/WebsiteAgent';
import WebsiteAdvertising from './components/WebsiteAdvertising';

const spaceGrotesk = localFont({
    src: './fonts/SpaceGrotesk-Variable.ttf',
    weight: '400 700',
    display: 'swap'
});

export const metadata = {
    title: 'HIVE Whanganui | Tech Incubator & Workspace',
    description: 'HIVE Whanganui is the tech-focused incubator and startup workspace accelerating 1,000 new ventures.',
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://hivehq.nz'),
    manifest: '/manifest.webmanifest',
    appleWebApp: {
        capable: true,
        title: 'HIVE Platform',
        statusBarStyle: 'black-translucent'
    },
    icons: {
        icon: [
            { url: '/icons/icon-192-dark.png', sizes: '192x192', type: 'image/png' },
            { url: '/icons/icon-512-dark.png', sizes: '512x512', type: 'image/png' }
        ],
        apple: [{ url: '/icons/apple-touch-icon-dark.png', sizes: '180x180', type: 'image/png' }]
    },
    openGraph: {
        type: 'website',
        url: '/',
        title: 'HIVE Whanganui | Tech Incubator & Workspace',
        description: 'HIVE Whanganui is the tech-focused incubator and startup workspace accelerating 1,000 new ventures.'
    },
    twitter: {
        card: 'summary_large_image',
        title: 'HIVE Whanganui | Tech Incubator & Workspace',
        description: 'HIVE Whanganui is the tech-focused incubator and startup workspace accelerating 1,000 new ventures.'
    }
};

export const viewport = {
    width: 'device-width',
    initialScale: 1,
    viewportFit: 'cover',
    themeColor: '#0a0c12'
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <head>
                <script dangerouslySetInnerHTML={{ __html: `window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
window.gtag('consent', 'default', {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});` }} />
                {process.env.NODE_ENV === 'development' && (
                    <script
                        async
                        src="http://localhost:3100/api/public/tracking/f19216be-d356-4256-8936-dfe0acf35726/v1.js"
                        data-hive-auto-page="true"
                    />
                )}
            </head>
            <body className={spaceGrotesk.className}>
                <Script
                    src="https://www.googletagmanager.com/gtag/js?id=G-Y3TBH9LDL0"
                    strategy="afterInteractive"
                />
                <Script id="ga-init" strategy="afterInteractive">
                    {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-Y3TBH9LDL0');`}
                </Script>
                <AuthSessionSync />
                {children}
                <WebsiteAgent />
                <Suspense fallback={null}><WebsiteAdvertising /></Suspense>
            </body>
        </html>
    );
}
