'use client'

import { useState } from 'react'
import { JetBrains_Mono, Space_Grotesk } from 'next/font/google'
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { AddToContactsAuto } from '@/components/AddToContactsAuto'
import { ContactExchangeForm } from '@/components/features/contacts/ContactExchangeForm'
import { PublicReviewsSection } from '@/components/features/reviews/PublicReviewsSection'
import { OfikaBlinkingLogo } from '@/components/brand/OfikaBlinkingLogo'
import { SocialIcon } from '@/components/ui/social-icons'
import { useLinkTracker } from '@/lib/hooks/useLinkTracker'
import { getThemeColors, isDarkColor, readableTextOn } from '@/lib/utils/theme-colors'
import { ProfileShareButton } from '../ProfileShareButton'
import { TemplateShell, fluid } from './TemplateShell'
import { useTemplateData } from './useTemplateData'

const sans = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-badge-sans',
  display: 'swap',
})
const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-badge-mono',
  display: 'swap',
})

const MONO = 'var(--font-badge-mono), ui-monospace, monospace'

interface LinkInBioBadgeVipProps {
  profile: any
  showAddToContacts?: boolean
  isPreview?: boolean
}

/**
 * Template "Badge VIP" : inspiré d'un pass événementiel / carte d'embarquement physique.
 * Encoche de tour de cou en haut, ligne perforée, identifiant monospace et talon d'actions.
 */
export function LinkInBioBadgeVip({
  profile,
  showAddToContacts = true,
  isPreview = false,
}: LinkInBioBadgeVipProps) {
  const [isExchangeOpen, setIsExchangeOpen] = useState(false)
  const { trackAndOpen } = useLinkTracker(profile?.id)
  const d = useTemplateData(profile)

  const { bg, accent, onBg, onAccent, isDarkBg } = getThemeColors(profile, {
    bg: '#e9edf3',
    accent: '#0f172a',
  })

  const cardBg = isDarkBg ? '#161922' : '#ffffff'
  const cardInk = isDarkBg ? '#f8fafc' : '#0f172a'
  const cardMuted = isDarkBg ? 'rgba(248,250,252,0.62)' : 'rgba(15,23,42,0.58)'
  const cardBorder = isDarkBg ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.10)'
  const slotBg = isDarkBg ? '#0b0d12' : '#d5dce6'

  const passCode = `OFK-${(d.slug || d.initials || 'VIP')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 6)
    .toUpperCase()}`

  const quickActions = [
    d.phoneUrl && { id: 'phone', label: 'Appeler', url: d.phoneUrl, Icon: Phone },
    d.whatsappUrl && { id: 'whatsapp', label: 'WhatsApp', url: d.whatsappUrl, Icon: MessageCircle },
    d.emailUrl && { id: 'email', label: 'E-mail', url: d.emailUrl, Icon: Mail },
    d.mapsUrl && { id: 'maps', label: 'Plan', url: d.mapsUrl, Icon: MapPin },
  ].filter(Boolean) as { id: string; label: string; url: string; Icon: typeof Phone }[]

  const socials = d.socials.filter((s) => s.platform !== 'whatsapp')

  return (
    <TemplateShell
      isPreview={isPreview}
      background={bg}
      className={`${sans.variable} ${mono.variable}`}
      style={{ fontFamily: 'var(--font-badge-sans), system-ui, sans-serif' }}
    >
      <div className="flex flex-col min-h-full px-4 pt-6 pb-7" style={{ color: onBg }}>
        {/* Carte Pass Physique */}
        <div
          className="relative rounded-[26px] overflow-hidden shadow-[0_24px_50px_-22px_rgba(15,23,42,0.28)]"
          style={{ backgroundColor: cardBg, color: cardInk, border: `1px solid ${cardBorder}` }}
        >
          {/* Bandeau supérieur avec encoche lanyard */}
          <div
            className="relative px-5 pt-4 pb-5"
            style={{ backgroundColor: accent, color: onAccent }}
          >
            {/* Encoche tour de cou */}
            <div className="flex justify-center mb-3.5" aria-hidden="true">
              <div
                className="w-16 h-3 rounded-full shadow-inner"
                style={{ backgroundColor: slotBg, opacity: 0.9 }}
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] font-semibold opacity-90" style={{ fontFamily: MONO }}>
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>PASS ACCÈS DIRECT</span>
              </div>
              <ProfileShareButton
                profileName={d.name}
                profileSlug={d.slug || ''}
                theme={isDarkColor(accent) ? 'dark' : 'light'}
              />
            </div>

            <div className="mt-4 flex items-center gap-4">
              <div
                className="w-[74px] h-[74px] rounded-2xl overflow-hidden shrink-0 flex items-center justify-center font-bold text-2xl"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.14)',
                  border: `1.5px solid ${onAccent}33`,
                  color: onAccent,
                }}
              >
                {d.imageUrl ? (
                  <img src={d.imageUrl} alt={d.name} className="w-full h-full object-cover" />
                ) : (
                  <span>{d.initials}</span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div
                  className="text-[10px] uppercase tracking-[0.16em] opacity-75 truncate"
                  style={{ fontFamily: MONO }}
                >
                  {passCode}
                </div>
                <h1
                  className="m-0 mt-0.5 font-bold leading-[1.05] tracking-[-0.025em] [overflow-wrap:anywhere]"
                  style={{ fontSize: fluid(d.name.length > 20 ? 22 : 27, 19) }}
                >
                  {d.name}
                </h1>
                {d.jobTitle && (
                  <p className="m-0 mt-1 text-xs opacity-85 truncate">{d.jobTitle}</p>
                )}
              </div>
            </div>
          </div>

          {/* Fiche structurée façon carte d'embarquement */}
          <div className="px-5 pt-4 pb-4 grid grid-cols-2 gap-3 text-left">
            <div className="min-w-0">
              <div className="text-[9px] uppercase tracking-[0.14em]" style={{ fontFamily: MONO, color: cardMuted }}>
                Organisation
              </div>
              <div className="text-xs font-semibold truncate mt-0.5">
                {d.company || 'Indépendant'}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-[9px] uppercase tracking-[0.14em]" style={{ fontFamily: MONO, color: cardMuted }}>
                Localisation
              </div>
              <div className="text-xs font-semibold truncate mt-0.5">
                {d.location || 'Disponible'}
              </div>
            </div>
            {d.bio && (
              <div className="col-span-2 pt-1">
                <div className="text-[9px] uppercase tracking-[0.14em]" style={{ fontFamily: MONO, color: cardMuted }}>
                  Présentation
                </div>
                <p className="m-0 mt-1 text-[13px] leading-relaxed" style={{ color: cardMuted }}>
                  {d.bio}
                </p>
              </div>
            )}
          </div>

          {/* Ligne perforée détachable avec encoches latérales */}
          <div className="relative flex items-center my-1" aria-hidden="true">
            <div className="w-4 h-7 rounded-r-full -ml-1 shrink-0" style={{ backgroundColor: bg }} />
            <div className="flex-1 border-t-2 border-dashed mx-2" style={{ borderColor: cardBorder }} />
            <div className="w-4 h-7 rounded-l-full -mr-1 shrink-0" style={{ backgroundColor: bg }} />
          </div>

          {/* Talon d'actions & liens */}
          <div className="px-5 pt-3 pb-5 flex flex-col gap-3.5">
            {quickActions.length > 0 && (
              <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${quickActions.length}, minmax(0, 1fr))` }}>
                {quickActions.map(({ id, label, url, Icon }, i) => (
                  <button
                    key={`${id}-${i}`}
                    type="button"
                    onClick={() => trackAndOpen(id, url)}
                    className="flex flex-col items-center justify-center gap-1.5 py-2.5 rounded-xl text-[11px] font-semibold transition-transform active:scale-95"
                    style={{
                      backgroundColor: isDarkBg ? 'rgba(255,255,255,0.06)' : '#f4f6f9',
                      border: `1px solid ${cardBorder}`,
                      color: cardInk,
                    }}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="truncate max-w-full px-1">{label}</span>
                  </button>
                ))}
              </div>
            )}

            {showAddToContacts && (
              <div className="grid grid-cols-[1fr_auto] gap-2">
                <AddToContactsAuto
                  profile={profile}
                  variant="auto"
                  size="lg"
                  className="h-[50px] rounded-xl text-sm font-bold hover:opacity-90"
                  style={{ backgroundColor: accent, color: onAccent }}
                />
                <button
                  type="button"
                  onClick={() => setIsExchangeOpen(true)}
                  className="h-[50px] px-4 rounded-xl text-xs font-semibold transition-opacity hover:opacity-80"
                  style={{
                    border: `1.5px solid ${cardBorder}`,
                    color: cardInk,
                    backgroundColor: 'transparent',
                  }}
                >
                  Échanger
                </button>
              </div>
            )}

            {d.links.length > 0 && (
              <div className="flex flex-col gap-2 pt-1">
                <div className="text-[9px] uppercase tracking-[0.16em]" style={{ fontFamily: MONO, color: cardMuted }}>
                  Accès & Ressources
                </div>
                {d.links.map((link, i) => (
                  <button
                    key={`${link.trackId}-${i}`}
                    type="button"
                    onClick={() => trackAndOpen(link.trackId, link.url)}
                    className="group w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl text-left transition-colors"
                    style={{
                      backgroundColor: isDarkBg ? 'rgba(255,255,255,0.04)' : '#f8fafc',
                      border: `1px solid ${cardBorder}`,
                      color: cardInk,
                    }}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span
                        className="text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0"
                        style={{
                          fontFamily: MONO,
                          backgroundColor: `${accent}18`,
                          color: isDarkBg ? '#e2e8f0' : accent,
                        }}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[13px] font-semibold truncate">{link.label}</span>
                        {link.description && (
                          <span className="block text-[11px] truncate" style={{ color: cardMuted }}>
                            {link.description}
                          </span>
                        )}
                      </span>
                    </span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 opacity-60 group-hover:opacity-100 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                ))}
              </div>
            )}

            {socials.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {socials.map((s, i) => (
                  <button
                    key={`${s.platform}-${i}`}
                    type="button"
                    onClick={() => trackAndOpen(s.platform, s.url)}
                    aria-label={s.label}
                    className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform active:scale-95"
                    style={{
                      backgroundColor: isDarkBg ? 'rgba(255,255,255,0.06)' : '#f1f5f9',
                      border: `1px solid ${cardBorder}`,
                      color: cardInk,
                    }}
                  >
                    <SocialIcon platform={s.platform} className="w-4 h-4" />
                  </button>
                ))}
              </div>
            )}

            {/* Pied façon code-barres décoratif minimal */}
            <div className="pt-2 border-t flex items-center justify-between text-[10px]" style={{ borderColor: cardBorder, fontFamily: MONO, color: cardMuted }}>
              <span>VERIFIED · OFIKA</span>
              <span className="tracking-[0.22em]">||| || |||| | |||</span>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <PublicReviewsSection profileId={profile?.id} />
        </div>

        <div className="mt-auto pt-6 text-center">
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
        accentColor={readableTextOn(accent) === '#ffffff' ? accent : '#0f172a'}
        onSuccess={() => toast.success('Coordonnées envoyées avec succès')}
      />
    </TemplateShell>
  )
}
