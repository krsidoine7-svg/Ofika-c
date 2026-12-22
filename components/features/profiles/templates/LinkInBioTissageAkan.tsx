'use client'

import { useState, type ReactNode } from 'react'
import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google'
import { ArrowUpRight, Calendar, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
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

const serif = Fraunces({
  subsets: ['latin'],
  weight: ['500', '700'],
  style: ['normal', 'italic'],
  variable: '--font-tissage-serif',
  display: 'swap',
})
const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-tissage-sans',
  display: 'swap',
})

const SERIF = 'var(--font-tissage-serif), Georgia, serif'
const CADRE_PANIERS_IMG = '/assets/afro-art/cadre-paniers-tresses.jpg'
const CASCADE_PANIERS_IMG = '/assets/afro-art/cascade-paniers.jpg'

interface LinkInBioTissageAkanProps {
  profile: any
  showAddToContacts?: boolean
  isPreview?: boolean
}

/**
 * Template "Vannerie & Paniers Tressés" (Tissage Akan) :
 * Véritable cadre artistique plein écran avec paniers tressés multicolores dans les coins
 * (haut-gauche et bas-droite) et frises géométriques orange/rouge/noir qui encadrent un centre blanc pur.
 */
export function LinkInBioTissageAkan({
  profile,
  showAddToContacts = true,
  isPreview = false,
}: LinkInBioTissageAkanProps) {
  const [isExchangeOpen, setIsExchangeOpen] = useState(false)
  const { trackAndOpen } = useLinkTracker(profile?.id)
  const d = useTemplateData(profile)

  // primary_color = blanc pur central, secondary_color = orange terre des paniers & frises
  const { bg, accent, onBg, onBgMuted, onAccent, isDarkBg } = getThemeColors(profile, {
    bg: '#ffffff',
    accent: '#d94e1f',
  })

  const cardBg = isDarkBg ? 'rgba(20,16,14,0.86)' : 'rgba(255,255,255,0.92)'
  const cardBorder = isDarkBg ? 'rgba(255,255,255,0.16)' : 'rgba(217,78,31,0.22)'

  const bookingLink = d.links.find((l) => l.kind === 'appointment')
  const primaryAction = bookingLink
    ? { label: bookingLink.label, track: bookingLink.trackId, url: bookingLink.url, Icon: Calendar }
    : d.whatsappUrl
      ? { label: 'Écrire sur WhatsApp', track: 'whatsapp', url: d.whatsappUrl, Icon: MessageCircle }
      : d.phoneUrl
        ? { label: 'Appeler directement', track: 'phone', url: d.phoneUrl, Icon: Phone }
        : null

  const otherLinks = d.links.filter((l) => l !== bookingLink)

  const chips = [
    d.phoneUrl && primaryAction?.track !== 'phone' && { id: 'phone', label: 'Appeler', url: d.phoneUrl, node: <Phone className="w-3.5 h-3.5" /> },
    d.whatsappUrl && primaryAction?.track !== 'whatsapp' && { id: 'whatsapp', label: 'WhatsApp', url: d.whatsappUrl, node: <MessageCircle className="w-3.5 h-3.5" /> },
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
      backdropImage={CASCADE_PANIERS_IMG}
      className={`${serif.variable} ${sans.variable}`}
      style={{ fontFamily: 'var(--font-tissage-sans), system-ui, sans-serif' }}
    >
      <div className="relative flex flex-col min-h-full overflow-hidden" style={{ color: onBg }}>
        {/* Cadre artistique plein écran : paniers tressés aux coins + frises verticales latérales */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src={CADRE_PANIERS_IMG}
            alt=""
            className="w-full h-full object-cover object-center"
            style={{ opacity: isDarkBg ? 0.3 : 1 }}
          />
        </div>

        {/* Colonne centrale protégée entre les deux frises latérales */}
        <div className="relative z-10 flex flex-col items-center text-center flex-1 px-11 pt-7 pb-10 gap-4">
          {/* Partage en haut à droite (hors collision avec le panier haut-gauche) */}
          <div className="w-full flex items-center justify-end">
            <ProfileShareButton
              profileName={d.name}
              profileSlug={d.slug || ''}
              theme={isDarkBg ? 'dark' : 'light'}
            />
          </div>

          {/* Portrait circulaire encadré chaud */}
          <div
            className="w-[106px] h-[106px] rounded-full p-[4px] shadow-lg mt-2"
            style={{ background: `linear-gradient(135deg, ${accent}, #f59e0b, #15803d)` }}
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-white flex items-center justify-center p-[2px]">
              <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center" style={{ backgroundColor: `${accent}16` }}>
                {d.imageUrl ? (
                  <img
                    src={d.imageUrl}
                    alt={d.name}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <span className="text-3xl italic font-bold" style={{ fontFamily: SERIF, color: accent }}>
                    {d.initials}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Identité nette sur le centre blanc */}
          <div className="space-y-1">
            {d.company && (
              <div className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: accent }}>
                {d.company}
              </div>
            )}
            <h1
              className="m-0 leading-[1.03] tracking-[-0.02em] [overflow-wrap:anywhere]"
              style={{
                fontFamily: SERIF,
                fontWeight: 700,
                fontSize: fluid(d.name.length > 20 ? 24 : 30, 21),
              }}
            >
              {d.firstName}{' '}
              {d.lastName && (
                <span className="italic font-medium" style={{ color: accent }}>
                  {d.lastName}
                </span>
              )}
            </h1>
            {d.jobTitle && (
              <p className="m-0 text-xs font-semibold" style={{ color: onBgMuted }}>
                {d.jobTitle}
              </p>
            )}
            {d.location && (
              <p className="m-0 text-[11px]" style={{ color: onBgMuted }}>
                {d.location}
              </p>
            )}
          </div>

          {d.bio && (
            <p
              className="m-0 text-[12.5px] leading-relaxed rounded-2xl px-3.5 py-2.5 backdrop-blur-sm"
              style={{ backgroundColor: cardBg, color: onBgMuted }}
            >
              {d.bio}
            </p>
          )}

          {/* Bouton principal */}
          {primaryAction && (
            <button
              type="button"
              onClick={() => trackAndOpen(primaryAction.track, primaryAction.url)}
              className="w-full h-[50px] rounded-full px-4 flex items-center justify-center gap-2 text-[13.5px] font-bold shadow-md transition-transform active:scale-[0.98]"
              style={{ backgroundColor: accent, color: onAccent }}
            >
              <primaryAction.Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{primaryAction.label}</span>
            </button>
          )}

          {/* Boutons Contact & Échange */}
          {showAddToContacts && (
            <div className="w-full grid grid-cols-2 gap-2">
              <AddToContactsAuto
                profile={profile}
                variant="auto"
                size="lg"
                className="h-[44px] rounded-full text-xs font-bold hover:opacity-90"
                style={{ backgroundColor: isDarkBg ? '#ffffff' : '#181412', color: isDarkBg ? '#181412' : '#ffffff' }}
              />
              <button
                type="button"
                onClick={() => setIsExchangeOpen(true)}
                className="h-[44px] rounded-full text-xs font-bold backdrop-blur-sm transition-colors"
                style={{ backgroundColor: cardBg, border: `1.5px solid ${accent}`, color: accent }}
              >
                Échanger
              </button>
            </div>
          )}

          {/* Liens */}
          {otherLinks.length > 0 && (
            <nav className="w-full flex flex-col gap-2" aria-label="Liens">
              {otherLinks.map((link, i) => (
                <button
                  key={`${link.trackId}-${i}`}
                  type="button"
                  onClick={() => trackAndOpen(link.trackId, link.url)}
                  className="group w-full rounded-2xl px-4 py-3 flex items-center justify-between gap-2.5 text-left backdrop-blur-md shadow-xs transition-transform active:scale-[0.99]"
                  style={{ backgroundColor: cardBg, border: `1.5px solid ${cardBorder}`, color: onBg }}
                >
                  <span className="min-w-0">
                    <span className="block text-[13.5px] font-bold truncate">{link.label}</span>
                    {link.description && (
                      <span className="block text-[11px] truncate mt-0.5" style={{ color: onBgMuted }}>
                        {link.description}
                      </span>
                    )}
                  </span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" style={{ color: accent }} />
                </button>
              ))}
            </nav>
          )}

          {chips.length > 0 && (
            <div className="flex flex-wrap justify-center gap-1.5 pt-1">
              {chips.map((c, i) => (
                <button
                  key={`${c.id}-${i}`}
                  type="button"
                  onClick={() => trackAndOpen(c.id, c.url)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[11px] font-semibold backdrop-blur-md transition-transform active:scale-95"
                  style={{ backgroundColor: cardBg, border: `1px solid ${cardBorder}`, color: onBg }}
                >
                  <span style={{ color: accent }}>{c.node}</span>
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          )}

          <div className="w-full">
            <PublicReviewsSection profileId={profile?.id} />
          </div>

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
        accentColor={accent}
        onSuccess={() => toast.success('Coordonnées envoyées avec succès')}
      />
    </TemplateShell>
  )
}
