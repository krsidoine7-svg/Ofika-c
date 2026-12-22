'use client'

import { useState } from 'react'
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google'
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

const serif = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-baoule-serif',
  display: 'swap',
})
const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-baoule-sans',
  display: 'swap',
})

const SERIF = 'var(--font-baoule-serif), Georgia, serif'
const ECLAT_OR_WAX_IMG = '/assets/afro-art/eclat-or-foil-wax.jpg'

interface LinkInBioBaouleProps {
  profile: any
  showAddToContacts?: boolean
  isPreview?: boolean
}

/**
 * Template "Baoulé · Éclat Or & Wax Royal" :
 * Composition lumineuse explosive associant or métallique foil, bleu cobalt royal, carmin
 * et ambre autour d'un espace blanc organique où flottent des cartes cristallines ultra-lisibles.
 */
export function LinkInBioBaoule({
  profile,
  showAddToContacts = true,
  isPreview = false,
}: LinkInBioBaouleProps) {
  const [isExchangeOpen, setIsExchangeOpen] = useState(false)
  const { trackAndOpen } = useLinkTracker(profile?.id)
  const d = useTemplateData(profile)

  // primary_color = blanc lumineux, secondary_color = bleu royal cobalt de l'œuvre
  const { bg, accent: cobalt, onBg, onBgMuted, onAccent, isDarkBg } = getThemeColors(profile, {
    bg: '#ffffff',
    accent: '#0d3b7a',
  })

  const foilGold = '#d49d2a'
  const cardBg = isDarkBg ? 'rgba(12, 22, 42, 0.88)' : 'rgba(255, 255, 255, 0.93)'
  const border = isDarkBg ? 'rgba(212,157,42,0.4)' : 'rgba(13,59,122,0.18)'

  const quickBar = [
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
      backdropImage={ECLAT_OR_WAX_IMG}
      className={`${serif.variable} ${sans.variable}`}
      style={{ fontFamily: 'var(--font-baoule-sans), system-ui, sans-serif' }}
    >
      <div className="relative flex flex-col min-h-full overflow-hidden" style={{ color: onBg }}>
        {/* Œuvre plein cadre : Or métallique foil + Wax royal bleu/rouge/ambre */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src={ECLAT_OR_WAX_IMG}
            alt=""
            className="w-full h-full object-cover object-center"
            style={{ opacity: isDarkBg ? 0.35 : 0.95 }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: isDarkBg
                ? `radial-gradient(circle at 50% 42%, ${bg}cc 0%, ${bg}e8 100%)`
                : 'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0.12) 68%, rgba(255,255,255,0.04) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 flex flex-col items-center text-center flex-1 px-5 pt-5 pb-8 gap-4">
          {/* Barre supérieure */}
          <div className="w-full flex items-center justify-between gap-2">
            <span
              className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] shadow-sm backdrop-blur-md"
              style={{ backgroundColor: cobalt, color: onAccent }}
            >
              {d.company || d.location || 'Éclat Royal'}
            </span>
            <ProfileShareButton profileName={d.name} profileSlug={d.slug || ''} theme="light" />
          </div>

          {/* Portrait cerclé d'or métallique posé sur le halo solaire */}
          <div
            className="mt-4 w-[118px] h-[118px] rounded-full p-[4px] shadow-[0_18px_40px_-14px_rgba(13,59,122,0.5)]"
            style={{ background: `linear-gradient(135deg, #fde68a, ${foilGold}, ${cobalt})` }}
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-white flex items-center justify-center p-[2px]">
              <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center" style={{ backgroundColor: `${cobalt}14` }}>
                {d.imageUrl ? (
                  <img
                    src={d.imageUrl}
                    alt={d.name}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <span className="text-3xl font-bold italic" style={{ fontFamily: SERIF, color: cobalt }}>
                    {d.initials}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Carte identité blanche cristalline */}
          <div
            className="w-full rounded-3xl px-5 py-5 backdrop-blur-xl shadow-[0_20px_50px_-22px_rgba(13,59,122,0.35)]"
            style={{ backgroundColor: cardBg, border: `1.5px solid ${foilGold}88` }}
          >
            <h1
              className="m-0 leading-[1.03] tracking-[-0.02em] [overflow-wrap:anywhere]"
              style={{
                fontFamily: SERIF,
                fontWeight: 700,
                fontSize: fluid(d.name.length > 20 ? 25 : 32, 22),
              }}
            >
              {d.firstName}{' '}
              {d.lastName && (
                <span className="italic" style={{ color: cobalt }}>
                  {d.lastName}
                </span>
              )}
            </h1>
            {d.jobTitle && (
              <p className="m-0 mt-1.5 text-[13px] font-bold" style={{ color: foilGold }}>
                {d.jobTitle}
              </p>
            )}
            {d.bio && (
              <p className="m-0 mt-2.5 text-[13px] leading-relaxed" style={{ color: onBgMuted }}>
                {d.bio}
              </p>
            )}
            {d.location && d.company && (
              <p className="m-0 mt-2 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: onBgMuted }}>
                {d.location}
              </p>
            )}
          </div>

          {/* Actions Contact */}
          {showAddToContacts && (
            <div className="w-full grid grid-cols-2 gap-2.5">
              <AddToContactsAuto
                profile={profile}
                variant="auto"
                size="lg"
                className="h-[52px] rounded-2xl text-[13px] font-bold shadow-lg hover:opacity-90"
                style={{ backgroundColor: cobalt, color: onAccent }}
              />
              <button
                type="button"
                onClick={() => setIsExchangeOpen(true)}
                className="h-[52px] rounded-2xl text-[13px] font-bold shadow-md backdrop-blur-md transition-transform active:scale-95"
                style={{ backgroundColor: cardBg, border: `2px solid ${foilGold}`, color: isDarkBg ? '#fde68a' : cobalt }}
              >
                Échanger
              </button>
            </div>
          )}

          {/* Raccourcis */}
          {quickBar.length > 0 && (
            <div className="w-full grid gap-2" style={{ gridTemplateColumns: `repeat(${quickBar.length}, minmax(0, 1fr))` }}>
              {quickBar.map(({ id, label, url, Icon }, i) => (
                <button
                  key={`${id}-${i}`}
                  type="button"
                  onClick={() => trackAndOpen(id, url)}
                  className="flex flex-col items-center justify-center gap-1 py-2.5 rounded-2xl text-[11px] font-bold backdrop-blur-md shadow-sm transition-transform active:scale-95"
                  style={{ backgroundColor: cardBg, border: `1px solid ${border}`, color: onBg }}
                >
                  <Icon className="w-4 h-4" style={{ color: cobalt }} />
                  <span className="truncate max-w-full px-1">{label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Liens */}
          {d.links.length > 0 && (
            <nav className="w-full flex flex-col gap-2.5" aria-label="Liens">
              {d.links.map((link, i) => (
                <button
                  key={`${link.trackId}-${i}`}
                  type="button"
                  onClick={() => trackAndOpen(link.trackId, link.url)}
                  className="group w-full rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 text-left backdrop-blur-xl shadow-md transition-transform active:scale-[0.99]"
                  style={{ backgroundColor: cardBg, border: `1.5px solid ${i === 0 ? foilGold : border}`, color: onBg }}
                >
                  <span className="min-w-0">
                    <span className="block text-[14.5px] font-bold truncate">{link.label}</span>
                    {link.description && (
                      <span className="block text-xs truncate mt-0.5" style={{ color: onBgMuted }}>
                        {link.description}
                      </span>
                    )}
                  </span>
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: cobalt, color: onAccent }}
                  >
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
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
                  className="w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md shadow-sm transition-transform active:scale-95"
                  style={{ backgroundColor: cardBg, border: `1px solid ${border}`, color: cobalt }}
                >
                  <SocialIcon platform={s.platform} className="w-4 h-4" />
                </button>
              ))}
            </div>
          )}

          <div className="w-full">
            <PublicReviewsSection profileId={profile?.id} />
          </div>

          <div className="mt-auto pt-4">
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
        accentColor={cobalt}
        onSuccess={() => toast.success('Coordonnées envoyées avec succès')}
      />
    </TemplateShell>
  )
}
