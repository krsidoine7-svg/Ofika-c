'use client'

import { useState, type ReactNode } from 'react'
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google'
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { toast } from 'sonner'
import { AddToContactsAuto } from '@/components/AddToContactsAuto'
import { ContactExchangeForm } from '@/components/features/contacts/ContactExchangeForm'
import { PublicReviewsSection } from '@/components/features/reviews/PublicReviewsSection'
import { OfikaBlinkingLogo } from '@/components/brand/OfikaBlinkingLogo'
import { SocialIcon } from '@/components/ui/social-icons'
import { useLinkTracker } from '@/lib/hooks/useLinkTracker'
import { getThemeColors } from '@/lib/utils/theme-colors'
import { ProfileShareButton } from '../ProfileShareButton'
import { TemplateShell, fluid } from './TemplateShell'
import { useTemplateData } from './useTemplateData'

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-dioula-serif',
  display: 'swap',
})
const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dioula-sans',
  display: 'swap',
})

const SERIF = 'var(--font-dioula-serif), Georgia, serif'
const GALON_ROUGE_NOIR_IMG = '/assets/afro-art/galon-rouge-noir.jpg?v=2'
const SYMBOLES_OR_BLANC_IMG = '/assets/afro-art/symboles-or-blanc.jpg'
const REINE_DUALE_NB_IMG = '/assets/afro-art/reine-duale-nb.jpg'

interface LinkInBioDioulaProps {
  profile: any
  showAddToContacts?: boolean
  isPreview?: boolean
}

/**
 * Template "Dioula · Galerie Afro Monochrome & Galon Perlé" :
 * Composition éditoriale haute couture sur fond blanc pur habillé de fins symboles dorés,
 * long galon vertical perlé rouge & noir sur le bord gauche et icône graphique Reine Duale N&B.
 */
export function LinkInBioDioula({
  profile,
  showAddToContacts = true,
  isPreview = false,
}: LinkInBioDioulaProps) {
  const [isExchangeOpen, setIsExchangeOpen] = useState(false)
  const { trackAndOpen } = useLinkTracker(profile?.id)
  const d = useTemplateData(profile)

  // primary_color = blanc galerie pur, secondary_color = rouge carmin du galon perlé
  const { bg, accent: red, onBg, onBgMuted, onAccent, isDarkBg } = getThemeColors(profile, {
    bg: '#ffffff',
    accent: '#b91c1c',
  })

  const ink = isDarkBg ? '#ffffff' : '#111111'
  const cardBg = isDarkBg ? 'rgba(20, 20, 22, 0.90)' : 'rgba(255, 255, 255, 0.94)'
  const border = isDarkBg ? 'rgba(255,255,255,0.18)' : 'rgba(17,17,17,0.16)'

  const quickChips = [
    d.whatsappUrl && { id: 'whatsapp', label: 'WhatsApp', url: d.whatsappUrl, node: <MessageCircle className="w-3.5 h-3.5" /> },
    d.phoneUrl && { id: 'phone', label: 'Appeler', url: d.phoneUrl, node: <Phone className="w-3.5 h-3.5" /> },
    d.emailUrl && { id: 'email', label: 'E-mail', url: d.emailUrl, node: <Mail className="w-3.5 h-3.5" /> },
    d.mapsUrl && { id: 'maps', label: 'Lieu', url: d.mapsUrl, node: <MapPin className="w-3.5 h-3.5" /> },
    ...d.socials
      .filter((s) => s.platform !== 'whatsapp')
      .map((s) => ({
        id: s.platform,
        label: s.label,
        url: s.url,
        node: <SocialIcon platform={s.platform} className="w-3.5 h-3.5" />,
      })),
  ].filter(Boolean) as { id: string; label: string; url: string; node: ReactNode }[]

  return (
    <TemplateShell
      isPreview={isPreview}
      background={bg}
      backdropImage={SYMBOLES_OR_BLANC_IMG}
      className={`${serif.variable} ${sans.variable}`}
      style={{ fontFamily: 'var(--font-dioula-sans), system-ui, sans-serif' }}
    >
      <div className="relative flex min-h-full overflow-hidden" style={{ color: onBg }}>
        {/* Papier peint subtil de symboles dorés sur blanc */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src={SYMBOLES_OR_BLANC_IMG}
            alt=""
            className="w-full h-full object-cover"
            style={{ opacity: isDarkBg ? 0.08 : 0.24 }}
          />
        </div>

        {/* Bande verticale authentique en galon perlé rouge, noir et blanc (bord gauche net sans zoom flou) */}
        <div
          className="relative z-10 w-[34px] shrink-0 bg-white"
          style={{
            borderRight: `1.5px solid ${ink}`,
            backgroundImage: `url(${GALON_ROUGE_NOIR_IMG})`,
            backgroundSize: '100% auto',
            backgroundRepeat: 'repeat-y',
            backgroundPosition: 'top center',
          }}
          aria-hidden="true"
        />

        {/* Colonne éditoriale principale */}
        <div className="relative z-10 flex-1 min-w-0 flex flex-col px-5 pt-5 pb-7 gap-4">
          {/* En-tête : Mention + Partage */}
          <div className="flex items-center justify-between gap-2">
            <span
              className="px-2.5 py-1 rounded-sm text-[10px] font-bold uppercase tracking-[0.2em] truncate"
              style={{ backgroundColor: ink, color: isDarkBg ? '#111111' : '#ffffff' }}
            >
              {d.location || d.company || 'Galerie Afro'}
            </span>
            <ProfileShareButton
              profileName={d.name}
              profileSlug={d.slug || ''}
              theme={isDarkBg ? 'dark' : 'light'}
            />
          </div>

          {/* Carte identité avec illustration graphique Reine Duale N&B */}
          <div
            className="relative rounded-2xl p-4 shadow-sm backdrop-blur-sm overflow-hidden"
            style={{ backgroundColor: cardBg, border: `2px solid ${ink}` }}
          >
            {/* Filigrane graphique Reine Duale N&B à droite */}
            <img
              src={REINE_DUALE_NB_IMG}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -right-3 -bottom-2 w-[92px] h-[126px] object-contain opacity-[0.14]"
            />

            <div className="relative flex items-center gap-3.5">
              <div
                className="w-[78px] h-[90px] rounded-xl overflow-hidden shrink-0 flex items-center justify-center"
                style={{ border: `2px solid ${ink}`, backgroundColor: `${red}14` }}
              >
                {d.imageUrl ? (
                  <img
                    src={d.imageUrl}
                    alt={d.name}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <span className="text-2xl font-bold" style={{ fontFamily: SERIF, color: ink }}>
                    {d.initials}
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                {d.company && (
                  <div className="text-[10px] font-bold uppercase tracking-[0.18em] truncate" style={{ color: red }}>
                    {d.company}
                  </div>
                )}
                <h1
                  className="m-0 mt-0.5 leading-[1.0] tracking-[-0.01em] [overflow-wrap:anywhere]"
                  style={{
                    fontFamily: SERIF,
                    fontWeight: 700,
                    fontSize: fluid(d.name.length > 20 ? 25 : 31, 22),
                  }}
                >
                  {d.name}
                </h1>
                {d.jobTitle && (
                  <p className="m-0 mt-1 text-xs font-semibold" style={{ color: onBgMuted }}>
                    {d.jobTitle}
                  </p>
                )}
              </div>
            </div>

            {d.bio && (
              <p
                className="relative m-0 mt-3 pt-3 text-[13px] leading-relaxed"
                style={{ borderTop: `1px solid ${border}`, color: onBgMuted }}
              >
                {d.bio}
              </p>
            )}
          </div>

          {/* Boutons Contact */}
          {showAddToContacts && (
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <AddToContactsAuto
                profile={profile}
                variant="auto"
                size="lg"
                className="h-[50px] rounded-xl text-xs font-extrabold uppercase tracking-[0.12em] hover:opacity-90 shadow-sm"
                style={{ backgroundColor: red, color: onAccent }}
              />
              <button
                type="button"
                onClick={() => setIsExchangeOpen(true)}
                className="h-[50px] px-4 rounded-xl text-xs font-bold uppercase tracking-[0.1em] backdrop-blur-sm transition-colors"
                style={{ backgroundColor: cardBg, border: `2px solid ${ink}`, color: ink }}
              >
                Échanger
              </button>
            </div>
          )}

          {/* Liens contrastés noir/rouge */}
          {d.links.length > 0 && (
            <nav className="flex flex-col gap-2.5" aria-label="Liens">
              {d.links.map((link, i) => (
                <button
                  key={`${link.trackId}-${i}`}
                  type="button"
                  onClick={() => trackAndOpen(link.trackId, link.url)}
                  className="group w-full rounded-xl px-4 py-3.5 flex items-center justify-between gap-3 text-left backdrop-blur-sm shadow-xs transition-transform active:scale-[0.99]"
                  style={{
                    backgroundColor: cardBg,
                    border: `1.5px solid ${ink}`,
                    borderLeft: `5px solid ${i % 2 === 0 ? red : ink}`,
                    color: onBg,
                  }}
                >
                  <span className="min-w-0">
                    <span className="block text-[14px] font-bold truncate">{link.label}</span>
                    {link.description && (
                      <span className="block text-xs truncate mt-0.5" style={{ color: onBgMuted }}>
                        {link.description}
                      </span>
                    )}
                  </span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" style={{ color: red }} />
                </button>
              ))}
            </nav>
          )}

          {/* Contacts & réseaux */}
          {quickChips.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {quickChips.map((c, i) => (
                <button
                  key={`${c.id}-${i}`}
                  type="button"
                  onClick={() => trackAndOpen(c.id, c.url)}
                  className="h-9 px-3 rounded-lg flex items-center gap-1.5 text-xs font-semibold backdrop-blur-sm transition-transform active:scale-95"
                  style={{ backgroundColor: cardBg, border: `1px solid ${border}`, color: onBg }}
                >
                  <span style={{ color: red }}>{c.node}</span>
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          )}

          <PublicReviewsSection profileId={profile?.id} />

          <div className="mt-auto pt-4">
            <a href="/onboarding/public-page" className="inline-block hover:scale-105 transition-transform">
              <OfikaBlinkingLogo fontSize="text-base" isDark={isDarkBg} />
            </a>
          </div>
        </div>
      </div>

      <ContactExchangeForm
        profileId={profile?.id}
        profileName={d.name}
        isOpen={isExchangeOpen}
        onClose={() => setIsExchangeOpen(false)}
        accentColor={red}
        onSuccess={() => toast.success('Coordonnées envoyées avec succès')}
      />
    </TemplateShell>
  )
}
