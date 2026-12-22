'use client'

import { useState } from 'react'
import { Libre_Baskerville, Plus_Jakarta_Sans } from 'next/font/google'
import {
  ArrowRight,
  Building2,
  Calendar,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react'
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

const serif = Libre_Baskerville({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-cabinet-serif',
  display: 'swap',
})
const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cabinet-sans',
  display: 'swap',
})

const SERIF = 'var(--font-cabinet-serif), Georgia, serif'

interface LinkInBioCabinetProps {
  profile: any
  showAddToContacts?: boolean
  isPreview?: boolean
}

/**
 * Template "Cabinet" : autorité calme et institutionnelle pour médecins, avocats, notaires,
 * experts-comptables et banques privées. Bandeau profond, fiche coordonnées directe et liens sobres.
 */
export function LinkInBioCabinet({
  profile,
  showAddToContacts = true,
  isPreview = false,
}: LinkInBioCabinetProps) {
  const [isExchangeOpen, setIsExchangeOpen] = useState(false)
  const { trackAndOpen } = useLinkTracker(profile?.id)
  const d = useTemplateData(profile)

  // primary_color = couleur institutionnelle du bandeau, secondary_color = filet / accent
  const { bg: headerBg, accent, onBg: onHeader, onAccent } = getThemeColors(profile, {
    bg: '#14332a',
    accent: '#b8944f',
  })

  const pageBg = '#f7f6f2'
  const ink = '#141917'
  const muted = '#59635f'
  const border = 'rgba(20,25,23,0.10)'

  const bookingLink = d.links.find((l) => l.kind === 'appointment')
  const regularLinks = d.links.filter((l) => l !== bookingLink)

  const directRows = [
    d.phone && d.phoneUrl && { id: 'phone', label: 'Téléphone', value: d.phone, url: d.phoneUrl, Icon: Phone },
    d.whatsappUrl && { id: 'whatsapp', label: 'WhatsApp Direct', value: 'Écrire un message', url: d.whatsappUrl, Icon: MessageCircle },
    d.email && d.emailUrl && { id: 'email', label: 'Courriel', value: d.email, url: d.emailUrl, Icon: Mail },
    d.location && d.mapsUrl && { id: 'maps', label: 'Cabinet / Adresse', value: d.location, url: d.mapsUrl, Icon: MapPin },
  ].filter(Boolean) as { id: string; label: string; value: string; url: string; Icon: typeof Phone }[]

  const socials = d.socials.filter((s) => s.platform !== 'whatsapp')

  return (
    <TemplateShell
      isPreview={isPreview}
      background={pageBg}
      className={`${serif.variable} ${sans.variable}`}
      style={{ fontFamily: 'var(--font-cabinet-sans), system-ui, sans-serif' }}
    >
      <div className="flex flex-col min-h-full" style={{ color: ink }}>
        {/* En-tête institutionnel */}
        <div className="relative px-6 pt-5 pb-16" style={{ backgroundColor: headerBg, color: onHeader }}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Building2 className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
              <span className="text-[11px] uppercase tracking-[0.16em] font-semibold truncate opacity-90">
                {d.company || 'Cabinet Professionnel'}
              </span>
            </div>
            <ProfileShareButton
              profileName={d.name}
              profileSlug={d.slug || ''}
              theme={isDarkColor(headerBg) ? 'dark' : 'light'}
            />
          </div>

          <div
            className="mt-4 h-px w-full opacity-35"
            style={{ backgroundColor: accent }}
            aria-hidden="true"
          />
        </div>

        {/* Portrait sobre à cheval */}
        <div className="relative px-6 -mt-12 flex flex-col items-center text-center">
          <div
            className="w-[96px] h-[96px] rounded-full overflow-hidden flex items-center justify-center shadow-lg"
            style={{
              backgroundColor: '#ffffff',
              border: `3px solid ${pageBg}`,
              boxShadow: `0 0 0 1px ${accent}`,
            }}
          >
            {d.imageUrl ? (
              <img src={d.imageUrl} alt={d.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-2xl font-bold" style={{ fontFamily: SERIF, color: headerBg }}>
                {d.initials}
              </span>
            )}
          </div>

          <h1
            className="m-0 mt-4 leading-[1.15] tracking-[-0.015em] [overflow-wrap:anywhere]"
            style={{ fontFamily: SERIF, fontWeight: 700, fontSize: fluid(d.name.length > 20 ? 22 : 26, 19) }}
          >
            {d.name}
          </h1>

          {d.jobTitle && (
            <p className="m-0 mt-1.5 text-[13px] font-semibold" style={{ color: isDarkColor(headerBg) ? headerBg : ink }}>
              {d.jobTitle}
            </p>
          )}

          {d.bio && (
            <p className="m-0 mt-2.5 text-[13px] leading-relaxed max-w-[330px]" style={{ color: muted }}>
              {d.bio}
            </p>
          )}
        </div>

        {/* Actions principales */}
        <div className="px-6 mt-5 flex flex-col gap-2.5">
          {bookingLink && (
            <button
              type="button"
              onClick={() => trackAndOpen(bookingLink.trackId, bookingLink.url)}
              className="w-full h-[50px] rounded-lg px-4 flex items-center justify-center gap-2 text-sm font-semibold transition-opacity hover:opacity-90"
              style={{ backgroundColor: headerBg, color: onHeader }}
            >
              <Calendar className="w-4 h-4 shrink-0" style={{ color: accent }} />
              <span className="truncate">{bookingLink.label}</span>
            </button>
          )}

          {showAddToContacts && (
            <div className="grid grid-cols-2 gap-2.5">
              <AddToContactsAuto
                profile={profile}
                variant="auto"
                size="lg"
                className="h-[46px] rounded-lg text-[13px] font-semibold hover:opacity-90"
                style={
                  bookingLink
                    ? { backgroundColor: '#ffffff', color: ink, border: `1px solid ${border}` }
                    : { backgroundColor: headerBg, color: onHeader }
                }
              />
              <button
                type="button"
                onClick={() => setIsExchangeOpen(true)}
                className="h-[46px] rounded-lg text-[13px] font-semibold bg-white transition-colors hover:bg-neutral-50"
                style={{ border: `1px solid ${border}`, color: ink }}
              >
                Laisser ma carte
              </button>
            </div>
          )}
        </div>

        {/* Coordonnées directes vérifiées */}
        {directRows.length > 0 && (
          <section className="px-6 mt-5">
            <div className="text-[10px] font-bold uppercase tracking-[0.16em] mb-2" style={{ color: muted }}>
              Coordonnées directes
            </div>
            <div className="bg-white rounded-xl overflow-hidden" style={{ border: `1px solid ${border}` }}>
              {directRows.map(({ id, label, value, url, Icon }, i) => (
                <button
                  key={`${id}-${i}`}
                  type="button"
                  onClick={() => trackAndOpen(id, url)}
                  className="w-full flex items-center gap-3.5 px-4 py-3.5 text-left hover:bg-black/[0.02] border-b last:border-b-0 transition-colors"
                  style={{ borderColor: border }}
                >
                  <span
                    className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${accent}18`, color: isDarkColor(headerBg) ? headerBg : ink }}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] uppercase tracking-[0.1em] font-semibold" style={{ color: muted }}>
                      {label}
                    </span>
                    <span className="block text-[13px] font-semibold truncate mt-0.5" style={{ color: ink }}>
                      {value}
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" style={{ color: muted }} />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Liens & Documentation */}
        {regularLinks.length > 0 && (
          <section className="px-6 mt-5">
            <div className="text-[10px] font-bold uppercase tracking-[0.16em] mb-2" style={{ color: muted }}>
              Informations & Liens
            </div>
            <div className="flex flex-col gap-2">
              {regularLinks.map((link, i) => (
                <button
                  key={`${link.trackId}-${i}`}
                  type="button"
                  onClick={() => trackAndOpen(link.trackId, link.url)}
                  className="w-full bg-white rounded-xl px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-neutral-50 transition-colors"
                  style={{ border: `1px solid ${border}`, borderLeft: `3px solid ${accent}` }}
                >
                  <span className="min-w-0">
                    <span className="block text-[14px] font-semibold truncate">{link.label}</span>
                    {link.description && (
                      <span className="block text-xs truncate mt-0.5" style={{ color: muted }}>
                        {link.description}
                      </span>
                    )}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" style={{ color: muted }} />
                </button>
              ))}
            </div>
          </section>
        )}

        {socials.length > 0 && (
          <div className="px-6 mt-6 flex flex-wrap justify-center gap-2.5">
            {socials.map((s, i) => (
              <button
                key={`${s.platform}-${i}`}
                type="button"
                onClick={() => trackAndOpen(s.platform, s.url)}
                aria-label={s.label}
                className="w-10 h-10 rounded-lg bg-white flex items-center justify-center transition-colors hover:bg-neutral-50"
                style={{ border: `1px solid ${border}`, color: ink }}
              >
                <SocialIcon platform={s.platform} className="w-4 h-4" />
              </button>
            ))}
          </div>
        )}

        <div className="px-6 mt-5">
          <PublicReviewsSection profileId={profile?.id} />
        </div>

        <div className="mt-auto pt-7 pb-7 text-center">
          <a href="/onboarding/public-page" className="inline-block hover:scale-105 transition-transform">
            <OfikaBlinkingLogo fontSize="text-base" />
          </a>
        </div>
      </div>

      <ContactExchangeForm
        profileId={profile?.id}
        profileName={d.name}
        isOpen={isExchangeOpen}
        onClose={() => setIsExchangeOpen(false)}
        accentColor={isDarkColor(headerBg) ? headerBg : accent}
        onSuccess={() => toast.success('Coordonnées envoyées avec succès')}
      />
    </TemplateShell>
  )
}
