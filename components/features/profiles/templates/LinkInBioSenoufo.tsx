'use client'

import { useState, type ReactNode } from 'react'
import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google'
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

const serif = Fraunces({
  subsets: ['latin'],
  weight: ['500', '700'],
  style: ['normal', 'italic'],
  variable: '--font-senoufo-serif',
  display: 'swap',
})
const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-senoufo-sans',
  display: 'swap',
})

const SERIF = 'var(--font-senoufo-serif), Georgia, serif'
const FRESQUE_KORHOGO_IMG = '/assets/afro-art/fresque-korhogo-danseurs.jpg'

interface LinkInBioSenoufoProps {
  profile: any
  showAddToContacts?: boolean
  isPreview?: boolean
}

/**
 * Template "Sénoufo · Fresque de Korhogo" :
 * Véritable fresque narrative africaine peinte terre sur sable (danseurs au djembé, porteuses
 * de calebasses, oiseaux, serpents et soleils) mise en valeur en grand panneau haut et en fond
 * encadré derrière des cartels muséaux très lisibles.
 */
export function LinkInBioSenoufo({
  profile,
  showAddToContacts = true,
  isPreview = false,
}: LinkInBioSenoufoProps) {
  const [isExchangeOpen, setIsExchangeOpen] = useState(false)
  const { trackAndOpen } = useLinkTracker(profile?.id)
  const d = useTemplateData(profile)

  // primary_color = toile sable chaud, secondary_color = terre brun de Korhogo
  const { bg, accent: earth, onBg, onBgMuted, onAccent, isDarkBg } = getThemeColors(profile, {
    bg: '#dccab3',
    accent: '#5c3818',
  })

  const cardBg = isDarkBg ? 'rgba(28, 20, 14, 0.90)' : 'rgba(250, 244, 234, 0.94)'
  const border = isDarkBg ? 'rgba(220,202,179,0.28)' : 'rgba(92,56,24,0.32)'

  const quickContacts = [
    d.whatsappUrl && { id: 'whatsapp', label: 'WhatsApp', url: d.whatsappUrl, node: <MessageCircle className="w-4 h-4" /> },
    d.phoneUrl && { id: 'phone', label: 'Appeler', url: d.phoneUrl, node: <Phone className="w-4 h-4" /> },
    d.emailUrl && { id: 'email', label: 'E-mail', url: d.emailUrl, node: <Mail className="w-4 h-4" /> },
    d.mapsUrl && { id: 'maps', label: 'Lieu', url: d.mapsUrl, node: <MapPin className="w-4 h-4" /> },
  ].filter(Boolean) as { id: string; label: string; url: string; node: ReactNode }[]

  const socials = d.socials.filter((s) => s.platform !== 'whatsapp')

  return (
    <TemplateShell
      isPreview={isPreview}
      background={bg}
      backdropImage={FRESQUE_KORHOGO_IMG}
      className={`${serif.variable} ${sans.variable}`}
      style={{ fontFamily: 'var(--font-senoufo-sans), system-ui, sans-serif' }}
    >
      <div className="relative flex flex-col min-h-full overflow-hidden" style={{ color: onBg }}>
        {/* Fresque narrative plein fond */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src={FRESQUE_KORHOGO_IMG}
            alt=""
            className="w-full h-full object-cover object-top"
            style={{ opacity: isDarkBg ? 0.25 : 0.92 }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: isDarkBg
                ? `linear-gradient(180deg, ${bg}66 0%, ${bg}cc 35%, ${bg}f2 100%)`
                : `linear-gradient(180deg, transparent 0%, rgba(220,202,179,0.18) 28%, rgba(220,202,179,0.52) 100%)`,
            }}
          />
        </div>

        {/* En-tête laissant respirer la fresque narrative (danseurs, djembé, serpents) */}
        <div className="relative z-10 h-[165px] px-5 pt-4 flex items-start justify-between">
          <span
            className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] shadow-sm"
            style={{ backgroundColor: earth, color: onAccent }}
          >
            {d.location || 'Korhogo · Sénoufo'}
          </span>
          <ProfileShareButton profileName={d.name} profileSlug={d.slug || ''} theme="light" />
        </div>

        {/* Cartel principal posé sur la fresque */}
        <div className="relative z-10 px-5 pb-8 flex flex-col gap-4 flex-1">
          <div
            className="rounded-2xl p-5 shadow-[0_18px_40px_-18px_rgba(62,36,14,0.45)] backdrop-blur-md"
            style={{ backgroundColor: cardBg, border: `2px solid ${earth}` }}
          >
            <div className="flex items-center gap-4">
              <div
                className="w-[82px] h-[94px] rounded-xl overflow-hidden shrink-0 flex items-center justify-center shadow-sm"
                style={{ border: `2px solid ${earth}`, backgroundColor: `${earth}18` }}
              >
                {d.imageUrl ? (
                  <img
                    src={d.imageUrl}
                    alt={d.name}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <span className="text-2xl font-bold italic" style={{ fontFamily: SERIF, color: earth }}>
                    {d.initials}
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                {d.company && (
                  <div className="text-[10px] font-bold uppercase tracking-[0.18em] truncate" style={{ color: earth }}>
                    {d.company}
                  </div>
                )}
                <h1
                  className="m-0 mt-0.5 leading-[1.02] tracking-[-0.02em] [overflow-wrap:anywhere]"
                  style={{
                    fontFamily: SERIF,
                    fontWeight: 700,
                    fontSize: fluid(d.name.length > 20 ? 22 : 28, 19),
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
                className="m-0 mt-3.5 pt-3 text-[13px] leading-relaxed"
                style={{ borderTop: `1px solid ${border}`, color: onBgMuted }}
              >
                {d.bio}
              </p>
            )}
          </div>

          {/* Actions Contact */}
          {showAddToContacts && (
            <div className="grid grid-cols-[1fr_auto] gap-2.5">
              <AddToContactsAuto
                profile={profile}
                variant="auto"
                size="lg"
                className="h-[52px] rounded-xl text-xs font-extrabold uppercase tracking-[0.12em] shadow-md hover:opacity-90"
                style={{ backgroundColor: earth, color: onAccent }}
              />
              <button
                type="button"
                onClick={() => setIsExchangeOpen(true)}
                className="h-[52px] px-4 rounded-xl text-xs font-bold uppercase tracking-[0.1em] shadow-sm backdrop-blur-md transition-opacity hover:opacity-85"
                style={{ backgroundColor: cardBg, border: `2px solid ${earth}`, color: earth }}
              >
                Échanger
              </button>
            </div>
          )}

          {/* Actions rapides */}
          {quickContacts.length > 0 && (
            <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${quickContacts.length}, minmax(0, 1fr))` }}>
              {quickContacts.map((c, i) => (
                <button
                  key={`${c.id}-${i}`}
                  type="button"
                  onClick={() => trackAndOpen(c.id, c.url)}
                  className="flex flex-col items-center justify-center gap-1.5 py-2.5 rounded-xl text-[11px] font-bold backdrop-blur-md shadow-xs transition-transform active:scale-95"
                  style={{ backgroundColor: cardBg, border: `1.5px solid ${border}`, color: onBg }}
                >
                  <span style={{ color: earth }}>{c.node}</span>
                  <span className="truncate max-w-full px-1">{c.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Liens */}
          {d.links.length > 0 && (
            <nav className="flex flex-col gap-2.5" aria-label="Liens">
              {d.links.map((link, i) => (
                <button
                  key={`${link.trackId}-${i}`}
                  type="button"
                  onClick={() => trackAndOpen(link.trackId, link.url)}
                  className="group w-full rounded-xl px-4 py-3.5 flex items-center justify-between gap-3 text-left backdrop-blur-md shadow-sm transition-transform active:scale-[0.99]"
                  style={{ backgroundColor: cardBg, border: `1.5px solid ${earth}`, color: onBg }}
                >
                  <span className="flex items-baseline gap-3 min-w-0">
                    <span className="text-xs font-bold tabular-nums shrink-0" style={{ fontFamily: SERIF, color: earth }}>
                      0{i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14.5px] font-bold truncate">{link.label}</span>
                      {link.description && (
                        <span className="block text-xs truncate mt-0.5" style={{ color: onBgMuted }}>
                          {link.description}
                        </span>
                      )}
                    </span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" style={{ color: earth }} />
                </button>
              ))}
            </nav>
          )}

          {socials.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              {socials.map((s, i) => (
                <button
                  key={`${s.platform}-${i}`}
                  type="button"
                  onClick={() => trackAndOpen(s.platform, s.url)}
                  aria-label={s.label}
                  className="w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md shadow-xs transition-transform active:scale-95"
                  style={{ backgroundColor: cardBg, border: `1.5px solid ${earth}`, color: earth }}
                >
                  <SocialIcon platform={s.platform} className="w-4 h-4" />
                </button>
              ))}
            </div>
          )}

          <PublicReviewsSection profileId={profile?.id} />

          <div className="mt-auto pt-4 text-center">
            <a
              href="/onboarding/public-page"
              className="inline-block px-4 py-1.5 rounded-full backdrop-blur-md hover:scale-105 transition-transform"
              style={{ backgroundColor: cardBg }}
            >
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
        accentColor={earth}
        onSuccess={() => toast.success('Coordonnées envoyées avec succès')}
      />
    </TemplateShell>
  )
}
