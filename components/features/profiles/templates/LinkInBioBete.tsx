'use client'

import { useState, type ReactNode } from 'react'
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
  variable: '--font-bete-display',
  display: 'swap',
})
const sans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-bete-sans',
  display: 'swap',
})

const DISPLAY = 'var(--font-bete-display), system-ui, sans-serif'
const MASQUE_SACRE_IMG = '/assets/afro-art/masque-sacre-ouest.jpg'
const MOTIFS_BORDEAUX_IMG = '/assets/afro-art/motifs-bordeaux-creme.jpg'

interface LinkInBioBeteProps {
  profile: any
  showAddToContacts?: boolean
  isPreview?: boolean
}

/**
 * Template "Bété · Masque Sacré & Bordeaux" :
 * Composition sculpturale et puissante : fond ébène sombre, frise haute en motifs tribaux
 * bordeaux sur crème, masque sculpté aux yeux vermeil et spirales cuivre, et barre d'action basse.
 */
export function LinkInBioBete({
  profile,
  showAddToContacts = true,
  isPreview = false,
}: LinkInBioBeteProps) {
  const [isExchangeOpen, setIsExchangeOpen] = useState(false)
  const { trackAndOpen } = useLinkTracker(profile?.id)
  const d = useTemplateData(profile)

  // primary_color = ébène sculptural, secondary_color = rouge-cuivre du masque
  const { bg, accent: crimson, onBg, onBgMuted, onAccent, isDarkBg } = getThemeColors(profile, {
    bg: '#181210',
    accent: '#c43c26',
  })

  const copper = '#d8a567'
  const cardBg = isDarkBg ? 'rgba(34, 24, 20, 0.90)' : 'rgba(255, 250, 245, 0.94)'
  const border = isDarkBg ? 'rgba(216,165,103,0.28)' : 'rgba(24,18,16,0.16)'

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
      backdropImage={MOTIFS_BORDEAUX_IMG}
      className={`${display.variable} ${sans.variable}`}
      style={{ fontFamily: 'var(--font-bete-sans), system-ui, sans-serif' }}
    >
      <div className="relative flex flex-col min-h-full overflow-hidden" style={{ color: onBg }}>
        {/* Bannière haute en motifs tribaux bordeaux & crème */}
        <div
          className="relative h-[156px] w-full shrink-0 overflow-hidden"
          style={{ borderBottom: `3px solid ${crimson}` }}
        >
          <img
            src={d.coverUrl || MOTIFS_BORDEAUX_IMG}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, rgba(24,18,16,0.28) 0%, rgba(24,18,16,0.55) 75%, ${bg} 100%)`,
            }}
          />

          <div className="absolute top-4 left-5 right-4 flex items-center justify-between gap-2">
            <span
              className="px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-[0.18em] shadow-md"
              style={{ backgroundColor: crimson, color: onAccent }}
            >
              {d.location || 'Ouest · Bété'}
            </span>
            <ProfileShareButton profileName={d.name} profileSlug={d.slug || ''} theme="dark" />
          </div>
        </div>

        {/* En-tête sculptural : Portrait + Masque Sacré côte à côte */}
        <div className="relative z-10 px-5 -mt-12 flex flex-col gap-4 flex-1 pb-6">
          <div
            className="rounded-2xl p-4 shadow-[0_24px_50px_-18px_rgba(0,0,0,0.7)]"
            style={{ backgroundColor: cardBg, border: `1.5px solid ${border}` }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="w-[82px] h-[94px] rounded-xl overflow-hidden shrink-0 flex items-center justify-center shadow-md"
                  style={{ border: `2px solid ${copper}`, backgroundColor: `${crimson}22` }}
                >
                  {d.imageUrl ? (
                    <img
                      src={d.imageUrl}
                      alt={d.name}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <span className="text-2xl font-extrabold" style={{ fontFamily: DISPLAY, color: copper }}>
                      {d.initials}
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  {d.company && (
                    <div className="text-[10px] font-bold uppercase tracking-[0.18em] truncate" style={{ color: copper }}>
                      {d.company}
                    </div>
                  )}
                  <h1
                    className="m-0 mt-0.5 font-extrabold leading-[1.05] tracking-[-0.02em] break-words"
                    style={{ fontFamily: DISPLAY, fontSize: fluid(d.name.length > 14 ? 19 : 22, 16) }}
                  >
                    {d.name}
                  </h1>
                  {d.jobTitle && (
                    <p className="m-0 mt-1 text-xs font-medium" style={{ color: onBgMuted }}>
                      {d.jobTitle}
                    </p>
                  )}
                </div>
              </div>

              {/* Masque sacré sculpté en blason latéral */}
              <div
                className="w-[50px] h-[62px] rounded-xl overflow-hidden shrink-0 bg-[#120d0c] p-1 flex items-center justify-center shadow-inner"
                style={{ border: `1px solid ${copper}66` }}
                aria-hidden="true"
              >
                <img
                  src={MASQUE_SACRE_IMG}
                  alt=""
                  className="w-full h-full object-contain"
                />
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

          {/* Contacts directs */}
          {contacts.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {contacts.map((c, i) => (
                <button
                  key={`${c.id}-${i}`}
                  type="button"
                  onClick={() => trackAndOpen(c.id, c.url)}
                  aria-label={c.label}
                  className="h-10 px-3.5 rounded-xl flex items-center gap-2 text-xs font-bold transition-transform active:scale-95"
                  style={{ backgroundColor: cardBg, border: `1px solid ${border}`, color: onBg }}
                >
                  <span style={{ color: copper }}>{c.node}</span>
                  <span>{c.label}</span>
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
                  className="group w-full rounded-xl overflow-hidden flex items-stretch text-left transition-transform active:scale-[0.99]"
                  style={{ backgroundColor: cardBg, border: `1px solid ${border}`, color: onBg }}
                >
                  <span
                    className="w-[10px] shrink-0 block"
                    style={{
                      backgroundImage: `url(${MOTIFS_BORDEAUX_IMG})`,
                      backgroundSize: '180px auto',
                      backgroundPosition: `${(i * 35) % 100}% ${(i * 40) % 100}%`,
                    }}
                    aria-hidden="true"
                  />
                  <span className="flex-1 min-w-0 px-4 py-3.5 flex items-center justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block text-[14.5px] font-bold truncate">{link.label}</span>
                      {link.description && (
                        <span className="block text-xs truncate mt-0.5" style={{ color: onBgMuted }}>
                          {link.description}
                        </span>
                      )}
                    </span>
                    <span
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: crimson, color: onAccent }}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </span>
                </button>
              ))}
            </nav>
          )}

          <PublicReviewsSection profileId={profile?.id} />

          <div className="pt-2 text-center">
            <a href="/onboarding/public-page" className="inline-block hover:scale-105 transition-transform">
              <OfikaBlinkingLogo fontSize="text-base" isDark={isDarkBg} />
            </a>
          </div>
        </div>

        {/* Dock d'action ancré en bas */}
        {showAddToContacts && (
          <div
            className="sticky bottom-0 z-20 mt-auto px-5 pt-3 pb-5 flex gap-2.5"
            style={{ background: `linear-gradient(to top, ${bg} 74%, ${bg}00)` }}
          >
            <AddToContactsAuto
              profile={profile}
              variant="auto"
              size="lg"
              className="flex-1 h-[52px] rounded-xl text-[13px] font-extrabold uppercase tracking-[0.08em] shadow-xl hover:opacity-90"
              style={{ backgroundColor: crimson, color: onAccent }}
            />
            <button
              type="button"
              onClick={() => setIsExchangeOpen(true)}
              aria-label="Échanger les coordonnées"
              className="w-[52px] h-[52px] rounded-xl flex items-center justify-center shrink-0 backdrop-blur-md transition-transform active:scale-95"
              style={{ backgroundColor: cardBg, border: `1.5px solid ${copper}`, color: copper }}
            >
              <Mail className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      <ContactExchangeForm
        profileId={profile?.id}
        profileName={d.name}
        isOpen={isExchangeOpen}
        onClose={() => setIsExchangeOpen(false)}
        accentColor={crimson}
        onSuccess={() => toast.success('Coordonnées envoyées avec succès')}
      />
    </TemplateShell>
  )
}
