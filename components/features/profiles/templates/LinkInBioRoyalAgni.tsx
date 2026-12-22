'use client'

import { useState, type ReactNode } from 'react'
import { Cinzel, Plus_Jakarta_Sans } from 'next/font/google'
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

const royalSerif = Cinzel({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-agni-serif',
  display: 'swap',
})
const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-agni-sans',
  display: 'swap',
})

const ROYAL_SERIF = 'var(--font-agni-serif), Georgia, serif'
const KITA_DRAPE_IMG = '/assets/afro-art/kita-drape-royal.jpg'
const MASQUE_OR_IMG = '/assets/afro-art/masque-or-royal.jpg'

interface LinkInBioRoyalAgniProps {
  profile: any
  showAddToContacts?: boolean
  isPreview?: boolean
}

/**
 * Template "Royal Agni · Drapé Kita & Masque d'Or" :
 * Véritable drapé 3D de pagne Kita en soie (or, émeraude, rouge, noir) sur fond bleu pétrole profond,
 * sceau du masque royal en or patiné et cartes velours vitrées bordées d'or.
 */
export function LinkInBioRoyalAgni({
  profile,
  showAddToContacts = true,
  isPreview = false,
}: LinkInBioRoyalAgniProps) {
  const [isExchangeOpen, setIsExchangeOpen] = useState(false)
  const { trackAndOpen } = useLinkTracker(profile?.id)
  const d = useTemplateData(profile)

  // primary_color = bleu pétrole profond du drapé Kita, secondary_color = or Kita lumineux
  const { bg, accent: gold, onBg, onBgMuted, onAccent, isDarkBg } = getThemeColors(profile, {
    bg: '#062d42',
    accent: '#f5b700',
  })

  const glassCard = isDarkBg ? 'rgba(5, 31, 46, 0.80)' : 'rgba(255, 253, 248, 0.90)'
  const goldBorder = `${gold}88`

  const contacts = [
    d.whatsappUrl && { id: 'whatsapp', label: 'WhatsApp', url: d.whatsappUrl, node: <MessageCircle className="w-4 h-4" /> },
    d.phoneUrl && { id: 'phone', label: 'Appeler', url: d.phoneUrl, node: <Phone className="w-4 h-4" /> },
    d.emailUrl && { id: 'email', label: 'E-mail', url: d.emailUrl, node: <Mail className="w-4 h-4" /> },
    d.mapsUrl && { id: 'maps', label: 'Lieu', url: d.mapsUrl, node: <MapPin className="w-4 h-4" /> },
    ...d.socials
      .filter((s) => s.platform !== 'whatsapp')
      .map((s) => ({
        id: s.platform,
        label: s.label,
        url: s.url,
        node: <SocialIcon platform={s.platform} className="w-4 h-4" />,
      })),
  ].filter(Boolean) as { id: string; label: string; url: string; node: ReactNode }[]

  return (
    <TemplateShell
      isPreview={isPreview}
      background={bg}
      backdropImage={KITA_DRAPE_IMG}
      className={`${royalSerif.variable} ${sans.variable}`}
      style={{ fontFamily: 'var(--font-agni-sans), system-ui, sans-serif' }}
    >
      <div className="relative flex flex-col min-h-full overflow-hidden" style={{ color: onBg }}>
        {/* Fond artistique plein cadre : drapé soyeux de pagne Kita royal */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src={KITA_DRAPE_IMG}
            alt=""
            className="w-full h-full object-cover object-right-top"
          />
          <div
            className="absolute inset-0"
            style={{
              background: isDarkBg
                ? `linear-gradient(180deg, rgba(6,45,66,0.22) 0%, rgba(6,45,66,0.58) 38%, ${bg}e8 76%, ${bg} 100%)`
                : `linear-gradient(180deg, rgba(255,255,255,0.25) 0%, ${bg}d8 52%, ${bg}f5 100%)`,
            }}
          />
        </div>

        <div className="relative z-10 flex flex-col items-center text-center flex-1 px-5 pt-5 pb-8">
          {/* Barre supérieure */}
          <div className="w-full flex items-center justify-between gap-2">
            <span
              className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] backdrop-blur-md"
              style={{
                backgroundColor: glassCard,
                border: `1px solid ${goldBorder}`,
                color: gold,
              }}
            >
              {d.company || d.location || 'Royal Kita'}
            </span>
            <ProfileShareButton profileName={d.name} profileSlug={d.slug || ''} theme="dark" />
          </div>

          {/* Portrait + Sceau Masque Royal en Or */}
          <div className="relative mt-8">
            <div
              className="w-[134px] h-[154px] rounded-t-[67px] rounded-b-[20px] p-[4px] shadow-[0_24px_50px_-14px_rgba(0,0,0,0.75)]"
              style={{
                background: `linear-gradient(145deg, #ffe27a, ${gold}, #9a6507)`,
              }}
            >
              <div
                className="w-full h-full rounded-t-[63px] rounded-b-[16px] overflow-hidden flex items-center justify-center"
                style={{ backgroundColor: bg }}
              >
                {d.imageUrl ? (
                  <img
                    src={d.imageUrl}
                    alt={d.name}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <span
                    className="text-4xl font-semibold tracking-[0.1em]"
                    style={{ fontFamily: ROYAL_SERIF, color: gold }}
                  >
                    {d.initials}
                  </span>
                )}
              </div>
            </div>

            {/* Badge circulaire Masque Royal en Or patiné */}
            <div
              className="absolute -bottom-3 -right-3 w-12 h-12 rounded-full overflow-hidden bg-white shadow-xl flex items-center justify-center p-0.5"
              style={{ border: `2px solid ${gold}` }}
              aria-hidden="true"
            >
              <img
                src={MASQUE_OR_IMG}
                alt=""
                className="w-full h-full object-cover rounded-full"
              />
            </div>
          </div>

          {/* Carte identité verre sombre posée sur le drapé Kita */}
          <div
            className="mt-6 w-full rounded-2xl p-5 backdrop-blur-xl shadow-xl"
            style={{ backgroundColor: glassCard, border: `1px solid ${goldBorder}` }}
          >
            <h1
              className="m-0 uppercase leading-[1.06] tracking-[0.08em] [overflow-wrap:anywhere]"
              style={{
                fontFamily: ROYAL_SERIF,
                fontWeight: 700,
                fontSize: fluid(d.name.length > 20 ? 22 : 27, 19),
              }}
            >
              {d.name}
            </h1>

            {d.jobTitle && (
              <p className="m-0 mt-1.5 text-[13px] font-semibold" style={{ color: gold }}>
                {d.jobTitle}
              </p>
            )}

            {d.bio && (
              <p className="m-0 mt-2.5 text-[13px] leading-relaxed" style={{ color: onBgMuted }}>
                {d.bio}
              </p>
            )}

            {d.location && d.company && (
              <p className="m-0 mt-2 text-[10px] uppercase tracking-[0.2em]" style={{ color: onBgMuted }}>
                {d.location}
              </p>
            )}
          </div>

          {/* Actions Contact */}
          {showAddToContacts && (
            <div className="mt-4 w-full grid grid-cols-[1fr_auto] gap-2.5">
              <AddToContactsAuto
                profile={profile}
                variant="auto"
                size="lg"
                className="h-[52px] rounded-xl text-xs font-extrabold uppercase tracking-[0.14em] shadow-lg hover:opacity-90"
                style={{ backgroundColor: gold, color: onAccent }}
              />
              <button
                type="button"
                onClick={() => setIsExchangeOpen(true)}
                className="h-[52px] px-4 rounded-xl text-xs font-bold uppercase tracking-[0.12em] backdrop-blur-md transition-opacity hover:opacity-85"
                style={{ backgroundColor: glassCard, border: `1.5px solid ${gold}`, color: gold }}
              >
                Échanger
              </button>
            </div>
          )}

          {/* Liens */}
          {d.links.length > 0 && (
            <nav className="mt-4 w-full flex flex-col gap-2.5" aria-label="Liens">
              {d.links.map((link, i) => (
                <button
                  key={`${link.trackId}-${i}`}
                  type="button"
                  onClick={() => trackAndOpen(link.trackId, link.url)}
                  className="group w-full rounded-xl px-4 py-3.5 flex items-center justify-between gap-3 text-left backdrop-blur-xl shadow-md transition-transform active:scale-[0.99]"
                  style={{
                    backgroundColor: glassCard,
                    border: `1px solid ${goldBorder}`,
                    color: onBg,
                  }}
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
                    style={{ backgroundColor: `${gold}24`, color: gold }}
                  >
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </button>
              ))}
            </nav>
          )}

          {/* Contacts & réseaux */}
          {contacts.length > 0 && (
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {contacts.map((c, i) => (
                <button
                  key={`${c.id}-${i}`}
                  type="button"
                  onClick={() => trackAndOpen(c.id, c.url)}
                  aria-label={c.label}
                  className="w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md transition-transform active:scale-95"
                  style={{
                    backgroundColor: glassCard,
                    border: `1px solid ${goldBorder}`,
                    color: gold,
                  }}
                >
                  {c.node}
                </button>
              ))}
            </div>
          )}

          <div className="w-full mt-5 text-left">
            <PublicReviewsSection profileId={profile?.id} />
          </div>

          <div className="mt-auto pt-6">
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
        accentColor={gold}
        onSuccess={() => toast.success('Coordonnées envoyées avec succès')}
      />
    </TemplateShell>
  )
}
