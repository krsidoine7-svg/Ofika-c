import type { Metadata, Viewport } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Inter } from 'next/font/google'
import { ConditionalAnalytics } from '@/components/Analytics'
import { Toaster } from 'sonner'
import { QueryProvider } from '@/lib/providers/QueryProvider'
import { AuthProvider } from '@/lib/context/AuthContext'
import { PwaRegister } from '@/components/PwaRegister'
import { PwaInstallPrompt } from '@/components/PwaInstallPrompt'
import { CookieBanner } from '@/components/ui/cookie-banner'
import { OfflineBanner } from '@/components/ui/OfflineBanner'
import { NFC_CARD_BASE_PRICE } from '@/lib/config/pricing'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const viewport: Viewport = {
  themeColor: '#FF6600',
  width: 'device-width',
  initialScale: 1,
  // Pas de maximumScale : laisser zoomer est requis pour l'accessibilité
}

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://ofika.ci'
const SITE_TITLE = "Ofika | Carte de visite NFC et profil pro digital en Côte d'Ivoire"
const SITE_DESCRIPTION =
  "Partagez vos coordonnées d'un simple geste : carte de visite NFC et QR code. Numéro, WhatsApp et réseaux enregistrés en 1 seconde, sans application. Profil gratuit."

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  applicationName: 'Ofika',
  keywords: [
    'carte de visite NFC', 'carte de visite digitale', 'carte de visite Abidjan', "carte NFC Côte d'Ivoire",
    'carte connectée Abidjan', "vCard Côte d'Ivoire", 'QR code carte de visite', 'profil professionnel',
    'link in bio', 'networking Abidjan', 'badge NFC CI', 'Ofika',
  ],
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Ofika',
  },
  other: {
    'mobile-web-app-capable': 'yes',
    'geo.region': 'CI-AB',
    'geo.placename': "Abidjan, Côte d'Ivoire",
    'geo.position': '5.359952;-4.008256',
    'ICBM': '5.359952, -4.008256',
    'dc.coverage': "Côte d'Ivoire, UEMOA",
    'target-country': 'ci',
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  alternates: {
    canonical: SITE_URL,
  },
  // L'image de partage vient de app/opengraph-image.tsx (PNG 1200×630 généré)
  openGraph: {
    type: 'website',
    locale: 'fr_CI',
    url: SITE_URL,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: 'Ofika',
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "Ofika — Carte de visite NFC et profil pro digital en Côte d'Ivoire",
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [`${SITE_URL}/opengraph-image`],
  },
}

// Données structurées (schema.org) : qui est Ofika et ce qu'elle vend
const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Ofika',
      url: SITE_URL,
      logo: `${SITE_URL}/icons/icon-512.png`,
      slogan: 'Tout est là.',
      description: SITE_DESCRIPTION,
      areaServed: { '@type': 'Country', name: "Côte d'Ivoire" },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Abidjan',
        addressRegion: 'Lagunes',
        addressCountry: 'CI',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 5.359952,
        longitude: -4.008256,
      },
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'krsidoine7@gmail.com',
        availableLanguage: ['French', 'English'],
        areaServed: 'CI',
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Ofika',
      inLanguage: 'fr-CI',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'Product',
      '@id': `${SITE_URL}/#carte-nfc`,
      name: 'Carte de visite NFC Ofika',
      description:
        "Carte de visite sans contact : approchée d'un smartphone, elle ouvre votre profil Ofika. Achat unique, utilisable à vie. QR code inclus.",
      brand: { '@id': `${SITE_URL}/#organization` },
      image: `${SITE_URL}/opengraph-image`,
      offers: {
        '@type': 'Offer',
        price: NFC_CARD_BASE_PRICE,
        priceCurrency: 'XOF',
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/get-started`,
        shippingDetails: {
          '@type': 'OfferShippingDetails',
          shippingRate: {
            '@type': 'MonetaryAmount',
            value: 0,
            currency: 'XOF',
          },
          shippingDestination: {
            '@type': 'DefinedRegion',
            addressCountry: 'CI',
            addressRegion: 'Abidjan',
          },
        },
      },
    },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr-CI">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} ${inter.variable}`} suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
        <QueryProvider>
          <AuthProvider>
            <OfflineBanner />
            {children}
            <Toaster
              position="top-right"
              expand={true}
              richColors={true}
              closeButton={true}
            />
            <ConditionalAnalytics />
            <PwaRegister />
            <PwaInstallPrompt />
            <CookieBanner />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
