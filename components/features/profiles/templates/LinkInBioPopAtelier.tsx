'use client'

import { useState } from 'react'
import { DM_Sans, Syne } from 'next/font/google'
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

const display = Syne({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-pop-display',
  display: 'swap',
})
const sans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-pop-sans',
  display: 'swap',
})

const DISPLAY = 'var(--font-pop-display), system-ui, sans-serif'

interface LinkInBioPopAtelierProps {
  profile: any
  showAddToContacts?: boolean
  isPreview?: boolean
}

/**
 * Template "Pop Atelier" : esthétique néo-brutaliste propre et énergique.
 * Bordures franches 2px, ombres portées dures décalées et retour tactile au clic.
 */
export function LinkInBioPopAtelier({
  profile,
  showAddToContacts = true,
  isPreview = false,
}: LinkInBioPopAtelierProps) {
  const [isExchangeOpen, setIsExchangeOpen] = useState(false)
  const { trackAndOpen } = useLinkTracker(profile?.id)
  const d = useTemplateData(profile)

  const { bg, accent, onBg, onAccent, isDarkBg } = getThemeColors(profile, {
    bg: '#fffdf4',
    accent: '#ff5c28',
  })

  const stroke = isDarkBg ? '#ffffff' : '#111111'
  const cardBg = isDarkBg ? '#18181b' : '#ffffff'
  const cardText = isDarkBg ? '#ffffff' : '#111111'
  const mutedText = isDarkBg ? 'rgba(255,255,255,0.7)' : 'rgba(17,17,17,0.68)'
  const hardShadow = `4px 4px 0px ${stroke}`
  const smallShadow = `3px 3px 0px ${stroke}`

  const quickActions = [
    d.whatsappUrl && { id: 'whatsapp', label: 'WhatsApp', url: d.whatsappUrl, Icon: MessageCircle },
    d.phoneUrl && { id: 'phone', label: 'Appeler', url: d.phoneUrl, Icon: Phone },
    d.emailUrl && { id: 'email', label: 'E-mail', url: d.emailUrl, Icon: Mail },
    d.mapsUrl && { id: 'maps', label: 'Lieu', url: d.mapsUrl, Icon: MapPin },
  ].filter(Boolean) as { id: string; label: string; url: string; Icon: typeof Phone }[]

  const socials = d.socials.filter((s) => s.platform !== 'whatsapp')

  return (
    <TemplateShell
      isPreview={isPreview}
      background={bg}
      className={`${display.variable} ${sans.variable}`}
      style={{ fontFamily: 'var(--font-pop-sans), system-ui, sans-serif' }}
    >
      <div className="flex flex-col gap-4 min-h-full px-5 pt-6 pb-7" style={{ color: onBg }}>
        {/* Barre haute */}
        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.08em]"
            style={{
              backgroundColor: accent,
              color: onAccent,
              border: `2px solid ${stroke}`,
              boxShadow: `2px 2px 0px ${stroke}`,
            }}
          >
            {d.location || d.company || 'Atelier'}
          </span>
          <ProfileShareButton
            profileName={d.name}
            profileSlug={d.slug || ''}
            theme={isDarkBg ? 'dark' : 'light'}
          />
        </div>

        {/* Bloc Identité Brutaliste */}
        <div
          className="rounded-2xl p-5 flex flex-col gap-4"
          style={{
            backgroundColor: cardBg,
            color: cardText,
            border: `2px solid ${stroke}`,
            boxShadow: hardShadow,
          }}
        >
          <div className="flex items-center gap-4">
            <div
              className="w-[82px] h-[82px] rounded-xl overflow-hidden shrink-0 flex items-center justify-center font-extrabold text-2xl"
              style={{
                backgroundColor: accent,
                color: onAccent,
                border: `2px solid ${stroke}`,
              }}
            >
              {d.imageUrl ? (
                <img src={d.imageUrl} alt={d.name} className="w-full h-full object-cover" />
              ) : (
                <span style={{ fontFamily: DISPLAY }}>{d.initials}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h1
                className="m-0 font-extrabold leading-[0.98] tracking-[-0.03em] [overflow-wrap:anywhere]"
                style={{ fontFamily: DISPLAY, fontSize: fluid(d.name.length > 18 ? 24 : 30, 21) }}
              >
                {d.name}
              </h1>
              {(d.jobTitle || d.company) && (
                <p className="m-0 mt-1.5 text-xs font-bold uppercase tracking-[0.06em]" style={{ color: mutedText }}>
                  {[d.jobTitle, d.company].filter(Boolean).join(' / ')}
                </p>
              )}
            </div>
          </div>

          {d.bio && (
            <p
              className="m-0 pt-3 text-[13px] font-medium leading-relaxed"
              style={{ borderTop: `2px dashed ${stroke}33`, color: mutedText }}
            >
              {d.bio}
            </p>
          )}
        </div>

        {/* Actions rapides tactiles */}
        {quickActions.length > 0 && (
          <div className="grid gap-2.5" style={{ gridTemplateColumns: `repeat(${quickActions.length}, minmax(0, 1fr))` }}>
            {quickActions.map(({ id, label, url, Icon }, i) => (
              <button
                key={`${id}-${i}`}
                type="button"
                onClick={() => trackAndOpen(id, url)}
                className="flex flex-col items-center justify-center gap-1.5 py-3 rounded-xl text-[11px] font-bold transition-transform active:translate-x-[3px] active:translate-y-[3px]"
                style={{
                  backgroundColor: cardBg,
                  color: cardText,
                  border: `2px solid ${stroke}`,
                  boxShadow: smallShadow,
                }}
              >
                <Icon className="w-4 h-4" strokeWidth={2.25} />
                <span className="truncate max-w-full px-1">{label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Boutons Contact */}
        {showAddToContacts && (
          <div className="grid grid-cols-[1fr_auto] gap-2.5">
            <AddToContactsAuto
              profile={profile}
              variant="auto"
              size="lg"
              className="h-[52px] rounded-xl text-sm font-extrabold uppercase tracking-[0.04em] transition-transform active:translate-x-[3px] active:translate-y-[3px]"
              style={{
                backgroundColor: accent,
                color: onAccent,
                border: `2px solid ${stroke}`,
                boxShadow: hardShadow,
              }}
            />
            <button
              type="button"
              onClick={() => setIsExchangeOpen(true)}
              aria-label="Échanger nos coordonnées"
              className="w-[54px] h-[52px] rounded-xl flex items-center justify-center transition-transform active:translate-x-[3px] active:translate-y-[3px]"
              style={{
                backgroundColor: cardBg,
                color: cardText,
                border: `2px solid ${stroke}`,
                boxShadow: hardShadow,
              }}
            >
              <Mail className="w-5 h-5" strokeWidth={2.25} />
            </button>
          </div>
        )}

        {/* Liens */}
        {d.links.length > 0 && (
          <div className="flex flex-col gap-3 pt-1">
            {d.links.map((link, i) => (
              <button
                key={`${link.trackId}-${i}`}
                type="button"
                onClick={() => trackAndOpen(link.trackId, link.url)}
                className="group w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl text-left transition-transform active:translate-x-[3px] active:translate-y-[3px]"
                style={{
                  backgroundColor: i === 0 ? (isDarkBg ? '#27272a' : '#fef08a') : cardBg,
                  color: cardText,
                  border: `2px solid ${stroke}`,
                  boxShadow: hardShadow,
                }}
              >
                <span className="min-w-0">
                  <span className="block text-[15px] font-bold leading-snug truncate">{link.label}</span>
                  {link.description && (
                    <span className="block text-xs font-medium truncate mt-0.5" style={{ color: mutedText }}>
                      {link.description}
                    </span>
                  )}
                </span>
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: accent,
                    color: onAccent,
                    border: `1.5px solid ${stroke}`,
                  }}
                >
                  <ArrowUpRight className="w-4 h-4" strokeWidth={2.5} />
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Réseaux */}
        {socials.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2.5 pt-1">
            {socials.map((s, i) => (
              <button
                key={`${s.platform}-${i}`}
                type="button"
                onClick={() => trackAndOpen(s.platform, s.url)}
                aria-label={s.label}
                className="w-11 h-11 rounded-xl flex items-center justify-center transition-transform active:translate-x-[2px] active:translate-y-[2px]"
                style={{
                  backgroundColor: cardBg,
                  color: cardText,
                  border: `2px solid ${stroke}`,
                  boxShadow: smallShadow,
                }}
              >
                <SocialIcon platform={s.platform} className="w-[18px] h-[18px]" />
              </button>
            ))}
          </div>
        )}

        <PublicReviewsSection profileId={profile?.id} />

        <div className="mt-auto pt-4 text-center">
          <a href="/onboarding/public-page" className="inline-block hover:scale-105 transition-transform">
            <OfikaBlinkingLogo fontSize="text-base" isDark={isDarkBg} />
          </a>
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
