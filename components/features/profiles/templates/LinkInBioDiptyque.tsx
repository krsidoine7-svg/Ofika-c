'use client'

import { useState } from 'react'
import { DM_Sans, Playfair_Display } from 'next/font/google'
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { toast } from 'sonner'
import { AddToContactsAuto } from '@/components/AddToContactsAuto'
import { ContactExchangeForm } from '@/components/features/contacts/ContactExchangeForm'
import { PublicReviewsSection } from '@/components/features/reviews/PublicReviewsSection'
import { OfikaBlinkingLogo } from '@/components/brand/OfikaBlinkingLogo'
import { SocialIcon } from '@/components/ui/social-icons'
import { useLinkTracker } from '@/lib/hooks/useLinkTracker'
import { getThemeColors, isDarkColor } from '@/lib/utils/theme-colors'
import { ProfileShareButton } from '../ProfileShareButton'
import { TemplateShell, fluid } from './TemplateShell'
import { useTemplateData } from './useTemplateData'

const serif = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '700'],
  style: ['normal', 'italic'],
  variable: '--font-diptyque-serif',
  display: 'swap',
})
const sans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-diptyque-sans',
  display: 'swap',
})

const SERIF = 'var(--font-diptyque-serif), Georgia, serif'

interface LinkInBioDiptyqueProps {
  profile: any
  showAddToContacts?: boolean
  isPreview?: boolean
}

/**
 * Template "Diptyque" : en-tête architectural divisé en 2 colonnes (photo verticale à gauche,
 * panneau couleur d'identité à droite) suivi de cartes showroom numérotées en filigrane.
 */
export function LinkInBioDiptyque({
  profile,
  showAddToContacts = true,
  isPreview = false,
}: LinkInBioDiptyqueProps) {
  const [isExchangeOpen, setIsExchangeOpen] = useState(false)
  const { trackAndOpen } = useLinkTracker(profile?.id)
  const d = useTemplateData(profile)

  // primary_color = panneau couleur du diptyque, secondary_color = accent laiton / sable
  const { bg: panelBg, accent, onBg: onPanel, onAccent } = getThemeColors(profile, {
    bg: '#1d3557',
    accent: '#d4a373',
  })

  const pageBg = '#f8f7f4'
  const ink = '#15181f'
  const muted = '#5c6370'
  const hairline = 'rgba(21,24,31,0.10)'
  const heroImage = d.imageUrl || d.coverUrl

  const contactBar = [
    d.phoneUrl && { id: 'phone', label: 'Appeler', url: d.phoneUrl, Icon: Phone },
    d.whatsappUrl && { id: 'whatsapp', label: 'WhatsApp', url: d.whatsappUrl, Icon: MessageCircle },
    d.emailUrl && { id: 'email', label: 'E-mail', url: d.emailUrl, Icon: Mail },
    d.mapsUrl && { id: 'maps', label: 'Adresse', url: d.mapsUrl, Icon: MapPin },
  ].filter(Boolean) as { id: string; label: string; url: string; Icon: typeof Phone }[]

  const socials = d.socials.filter((s) => s.platform !== 'whatsapp')

  return (
    <TemplateShell
      isPreview={isPreview}
      background={pageBg}
      className={`${serif.variable} ${sans.variable}`}
      style={{ fontFamily: 'var(--font-diptyque-sans), system-ui, sans-serif' }}
    >
      <div className="flex flex-col min-h-full" style={{ color: ink }}>
        {/* Diptyque 2 colonnes en tête */}
        <div className="grid grid-cols-2 min-h-[290px] w-full shrink-0">
          {/* Colonne Gauche : Photo verticale plein cadre */}
          <div className="relative overflow-hidden" style={{ backgroundColor: `${panelBg}22` }}>
            {heroImage ? (
              <img src={heroImage} alt={d.name} className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <div
                className="absolute inset-0 flex items-center justify-center select-none italic"
                style={{ fontFamily: SERIF, fontSize: 78, color: panelBg, opacity: 0.45 }}
                aria-hidden="true"
              >
                {d.initials}
              </div>
            )}
            {d.location && (
              <div className="absolute bottom-3 left-3 right-3">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-black/55 backdrop-blur-md text-white text-[10px] font-medium max-w-full truncate">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{d.location}</span>
                </span>
              </div>
            )}
          </div>

          {/* Colonne Droite : Bloc couleur identité */}
          <div
            className="relative p-4 sm:p-5 flex flex-col justify-between min-w-0"
            style={{ backgroundColor: panelBg, color: onPanel }}
          >
            <div className="flex items-start justify-between gap-2">
              <span
                className="text-[10px] uppercase tracking-[0.18em] font-semibold leading-tight line-clamp-2"
                style={{ color: accent }}
              >
                {d.company || 'Showroom'}
              </span>
              <ProfileShareButton
                profileName={d.name}
                profileSlug={d.slug || ''}
                theme={isDarkColor(panelBg) ? 'dark' : 'light'}
                className="shrink-0"
              />
            </div>

            <div className="mt-6 min-w-0">
              <div className="w-8 h-[2px] mb-3" style={{ backgroundColor: accent }} aria-hidden="true" />
              <h1
                className="m-0 leading-[1.02] tracking-[-0.02em] [overflow-wrap:anywhere]"
                style={{
                  fontFamily: SERIF,
                  fontWeight: 700,
                  fontSize: fluid(d.name.length > 18 ? 22 : 27, 18),
                }}
              >
                {d.firstName}
                {d.lastName && (
                  <>
                    <br />
                    <span className="italic font-medium" style={{ color: accent }}>
                      {d.lastName}
                    </span>
                  </>
                )}
              </h1>
              {d.jobTitle && (
                <p className="m-0 mt-2.5 text-[11px] leading-snug opacity-80 line-clamp-3">
                  {d.jobTitle}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Bandeau d'actions directes sous le diptyque */}
        {contactBar.length > 0 && (
          <div
            className="grid bg-white border-b"
            style={{
              gridTemplateColumns: `repeat(${contactBar.length}, minmax(0, 1fr))`,
              borderColor: hairline,
            }}
          >
            {contactBar.map(({ id, label, url, Icon }, i) => (
              <button
                key={`${id}-${i}`}
                type="button"
                onClick={() => trackAndOpen(id, url)}
                className="flex flex-col items-center justify-center gap-1 py-3.5 text-[11px] font-semibold hover:bg-black/[0.02] border-r last:border-r-0 transition-colors"
                style={{ borderColor: hairline, color: ink }}
              >
                <Icon className="w-4 h-4" style={{ color: isDarkColor(panelBg) ? panelBg : ink }} />
                <span className="truncate max-w-full px-1">{label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Corps Showroom */}
        <div className="px-5 pt-5 pb-6 flex flex-col gap-4">
          {d.bio && (
            <p
              className="m-0 text-[13.5px] leading-relaxed pl-3.5"
              style={{ borderLeft: `2px solid ${accent}`, color: muted }}
            >
              {d.bio}
            </p>
          )}

          {/* Cartes Catalogue à grand numéro filigrane */}
          {d.links.length > 0 && (
            <div className="flex flex-col gap-2.5">
              {d.links.map((link, i) => (
                <button
                  key={`${link.trackId}-${i}`}
                  type="button"
                  onClick={() => trackAndOpen(link.trackId, link.url)}
                  className="group relative overflow-hidden bg-white rounded-xl p-4 text-left flex items-center justify-between gap-3 transition-shadow hover:shadow-md"
                  style={{ border: `1px solid ${hairline}` }}
                >
                  <span
                    className="pointer-events-none select-none absolute -right-1 -bottom-3 text-[54px] font-bold leading-none opacity-[0.06]"
                    style={{ fontFamily: SERIF, color: panelBg }}
                    aria-hidden="true"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>

                  <span className="relative min-w-0 flex-1">
                    <span
                      className="block text-[10px] font-bold uppercase tracking-[0.14em]"
                      style={{ color: isDarkColor(panelBg) ? panelBg : muted }}
                    >
                      Sélection {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="block text-[15px] font-bold truncate mt-0.5">{link.label}</span>
                    {link.description && (
                      <span className="block text-xs truncate mt-0.5" style={{ color: muted }}>
                        {link.description}
                      </span>
                    )}
                  </span>

                  <span
                    className="relative w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    style={{ backgroundColor: `${accent}24`, color: ink }}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </button>
              ))}
            </div>
          )}

          {showAddToContacts && (
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <AddToContactsAuto
                profile={profile}
                variant="auto"
                size="lg"
                className="h-[50px] rounded-xl text-[13px] font-bold hover:opacity-90"
                style={{ backgroundColor: panelBg, color: onPanel }}
              />
              <button
                type="button"
                onClick={() => setIsExchangeOpen(true)}
                className="h-[50px] rounded-xl text-[13px] font-bold transition-opacity hover:opacity-90"
                style={{ backgroundColor: accent, color: onAccent }}
              >
                Échanger
              </button>
            </div>
          )}

          {socials.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              {socials.map((s, i) => (
                <button
                  key={`${s.platform}-${i}`}
                  type="button"
                  onClick={() => trackAndOpen(s.platform, s.url)}
                  aria-label={s.label}
                  className="h-9 px-3 rounded-full bg-white flex items-center gap-1.5 text-xs font-semibold hover:bg-neutral-50 transition-colors"
                  style={{ border: `1px solid ${hairline}`, color: ink }}
                >
                  <SocialIcon platform={s.platform} className="w-3.5 h-3.5" />
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          )}

          <PublicReviewsSection profileId={profile?.id} />

          <div className="mt-auto pt-4 text-center">
            <a href="/onboarding/public-page" className="inline-block hover:scale-105 transition-transform">
              <OfikaBlinkingLogo fontSize="text-base" />
            </a>
          </div>
        </div>
      </div>

      <ContactExchangeForm
        profileId={profile?.id}
        profileName={d.name}
        isOpen={isExchangeOpen}
        onClose={() => setIsExchangeOpen(false)}
        accentColor={panelBg}
        onSuccess={() => toast.success('Coordonnées envoyées avec succès')}
      />
    </TemplateShell>
  )
}
