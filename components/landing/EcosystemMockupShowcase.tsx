'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface MockupItem {
  id: string
  badge: string
  title: string
  description: string
  image: string
  alt: string
  featured?: boolean
}

const MOCKUPS: MockupItem[] = [
  {
    id: 'obsidienne',
    badge: 'Édition Signature',
    title: 'Carte NFC Noir Obsidienne Mat',
    description:
      'Finition mate anti-traces avec votre logo ou la signature Ofika. Puce NFC haute sensibilité intégrée.',
    image: '/assets/mockups/ofika-mockup-01-carte-obsidienne.png',
    alt: 'Carte de visite NFC Ofika Noir Obsidienne Mat sur pierre basaltique',
    featured: true,
  },
  {
    id: 'tap-nfc',
    badge: 'Expérience 1 Seconde',
    title: 'Tap NFC & Fiche Contact Instantanée',
    description:
      'Approchez la carte d’un iPhone ou Android : votre profil pro, WhatsApp et vCard s’ouvrent sans application.',
    image: '/assets/mockups/ofika-mockup-04-iphone-tap-nfc.png',
    alt: 'iPhone affichant un profil pro Ofika à côté de la carte NFC',
    featured: true,
  },
  {
    id: 'duo',
    badge: 'Deux Finitions',
    title: 'Obsidienne Or VIP & Céramique Blanche',
    description:
      'Choisissez entre le contraste sombre statutaire et la sobriété minérale blanche.',
    image: '/assets/mockups/ofika-mockup-02-duo-cartes-edition.png',
    alt: 'Duo de cartes NFC Ofika Noir Or VIP et Céramique Blanche',
  },
  {
    id: 'coffret',
    badge: 'Unboxing Soigné',
    title: 'Coffret de Présentation Premium',
    description:
      'Chaque carte est livrée dans son écrin rigide prêt à offrir ou à déployer auprès de vos équipes.',
    image: '/assets/mockups/ofika-mockup-03-coffret-unboxing.png',
    alt: 'Coffret unboxing premium Ofika contenant une carte NFC',
  },
  {
    id: 'comptoir',
    badge: 'Commerces & Hôtellerie',
    title: 'Chevalet NFC & QR de Comptoir',
    description:
      'Idéal pour les réceptions, boutiques et restaurants : un seul geste pour partager catalogue, Wi-Fi ou avis.',
    image: '/assets/mockups/ofika-mockup-05-chevalet-comptoir.png',
    alt: 'Chevalet de comptoir NFC et QR Ofika sur comptoir d’accueil',
  },
  {
    id: 'corporate',
    badge: 'Flottes & Entreprises',
    title: 'Kit Identité Corporate Sur-Mesure',
    description:
      'Cartes collaborateurs, badges événementiels et papeterie alignés à la charte de votre entreprise.',
    image: '/assets/mockups/ofika-mockup-06-papeterie-corporate.png',
    alt: 'Kit corporate Ofika avec carnet, badge NFC et papeterie',
  },
]

export function EcosystemMockupShowcase() {
  const featured = MOCKUPS.filter((m) => m.featured)
  const secondary = MOCKUPS.filter((m) => !m.featured)

  return (
    <section
      id="ecosystem"
      className="py-16 sm:py-24 bg-white border-b border-gray-100 overflow-hidden"
    >
      <div className="container mx-auto px-4 max-w-6xl">
        {/* En-tête éditorial sobre */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 sm:mb-14">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200/70 text-[11px] sm:text-xs font-medium text-neutral-700 mb-4 tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Finitions &amp; supports physiques</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-neutral-900 tracking-tight leading-[1.18] sm:leading-[1.15]">
              Une présence physique soignée,{' '}
              <span className="text-neutral-400 font-normal">
                du premier tap jusqu&apos;au comptoir.
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              Gravure haute précision
            </span>
            <span className="text-neutral-300">•</span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              Prêt pour particuliers &amp; équipes
            </span>
          </div>
        </div>

        {/* Grille Bento Supérieure : 2 Cartes Héroïques */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {featured.map((item) => (
            <article
              key={item.id}
              className="group bg-neutral-50/70 rounded-2xl border border-neutral-200/80 overflow-hidden hover:border-neutral-300 hover:shadow-md transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between bg-white">
                <div>
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-orange-600 mb-1.5">
                    {item.badge}
                  </span>
                  <h3 className="text-xl font-bold text-neutral-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Grille Bento Secondaire : 4 Supports */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {secondary.map((item) => (
            <article
              key={item.id}
              className="group bg-white rounded-2xl border border-neutral-200/80 overflow-hidden hover:border-neutral-300 hover:shadow-md transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-5 flex-1">
                <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
                  {item.badge}
                </span>
                <h3 className="text-base font-bold text-neutral-900 mb-1.5 leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Appel à l'action discret */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/get-started" className="w-full sm:w-auto">
            <Button
              size="lg"
              className="w-full sm:w-auto h-12 px-7 bg-neutral-950 hover:bg-black text-white rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Personnaliser ma carte NFC</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/onboarding/public-page" className="w-full sm:w-auto">
            <Button
              variant="outline"
              size="lg"
              className="w-full sm:w-auto h-12 px-7 border-neutral-300 hover:border-neutral-900 bg-white hover:bg-neutral-50 text-neutral-900 rounded-xl text-sm font-semibold transition-all cursor-pointer"
            >
              Créer mon profil gratuit
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}
