'use client'

import React, { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSeasonal } from './SeasonalContext'
import {
  SeasonalOrnamentSvg,
  SeasonalParticleSvg,
  SeasonalScrollCornerSvg,
} from './SeasonalSvgAssets'

// Positions déterministes pour éviter tout décalage d'hydratation et garder un espacement harmonieux
const FLOATING_SLOTS = [
  { left: '6%', top: '-8%', size: 'w-5 h-5', duration: '18s', delay: '0s', driftX: '24px', rot: '18deg', opacity: 0.42, mobile: true },
  { left: '19%', top: '-12%', size: 'w-4 h-4', duration: '22s', delay: '-6s', driftX: '-18px', rot: '-14deg', opacity: 0.34, mobile: false },
  { left: '34%', top: '-6%', size: 'w-6 h-6', duration: '20s', delay: '-11s', driftX: '28px', rot: '22deg', opacity: 0.36, mobile: true },
  { left: '54%', top: '-10%', size: 'w-4 h-4', duration: '24s', delay: '-4s', driftX: '-22px', rot: '-16deg', opacity: 0.32, mobile: false },
  { left: '71%', top: '-7%', size: 'w-5 h-5', duration: '19s', delay: '-14s', driftX: '18px', rot: '14deg', opacity: 0.4, mobile: true },
  { left: '86%', top: '-11%', size: 'w-6 h-6', duration: '21s', delay: '-8s', driftX: '-26px', rot: '-20deg', opacity: 0.38, mobile: false },
  { left: '93%', top: '-5%', size: 'w-4 h-4', duration: '17s', delay: '-2s', driftX: '-16px', rot: '12deg', opacity: 0.44, mobile: true },
] as const

/**
 * M06 — Bandeau Discret en Haut de Page
 */
export function SeasonalBanner() {
  const { hasVisibleBanner, preset, bannerMessage, isPreview, dismissBanner } = useSeasonal()

  if (!hasVisibleBanner || !preset) return null

  return (
    <div
      role="region"
      aria-label="Annonce saisonnière"
      className={cn(
        'w-full px-4 py-2 text-xs transition-all duration-300',
        preset.bannerBgClass,
        preset.bannerTextClass,
        preset.bannerBorderClass
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2.5 relative pr-7">
        <SeasonalOrnamentSvg season={preset.id} className="w-4 h-4 shrink-0" />
        <p className="font-medium text-[11px] sm:text-xs text-center leading-snug line-clamp-2 sm:line-clamp-1">
          {isPreview && (
            <span className="inline-block mr-2 px-1.5 py-0.5 rounded bg-white/15 text-[10px] font-semibold uppercase tracking-wide">
              Aperçu {preset.shortLabel}
            </span>
          )}
          {bannerMessage}
        </p>
        <button
          type="button"
          onClick={dismissBanner}
          aria-label="Fermer le bandeau saisonnier"
          className="absolute right-0 top-1/2 -translate-y-1/2 p-1 rounded-md text-white/70 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

/**
 * M06 — Petit Badge Offre Saisonnière sur la Carte Tarif
 */
export function SeasonalOfferBadge() {
  const { isReady, preset, config, offerBadge } = useSeasonal()

  if (!isReady || !preset || !config.bannerEnabled || !offerBadge) return null

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold mb-3',
        preset.badgeClass
      )}
    >
      <SeasonalOrnamentSvg season={preset.id} className="w-3.5 h-3.5 shrink-0" />
      <span>{offerBadge}</span>
    </div>
  )
}

/**
 * M03 — Couche Flottante : Éléments qui se promènent doucement à l'écran
 * 100 % transparente aux clics (pointer-events-none), allégée sur téléphone.
 */
export function SeasonalFloatingLayer() {
  const { isReady, preset, config, isMobile, prefersReducedMotion } = useSeasonal()

  if (!isReady || !preset || !config.showFloatingElements || prefersReducedMotion) {
    return null
  }

  const visibleSlots = isMobile
    ? FLOATING_SLOTS.filter((slot) => slot.mobile)
    : FLOATING_SLOTS

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-20 pointer-events-none select-none overflow-hidden"
    >
      {visibleSlots.map((slot, index) => (
        <div
          key={`${preset.id}-${index}`}
          className={cn(
            'absolute seasonal-drift-item',
            index % 2 === 0 ? preset.particleColorClass : preset.secondaryParticleColorClass
          )}
          style={
            {
              left: slot.left,
              top: slot.top,
              '--drift-duration': slot.duration,
              '--drift-delay': slot.delay,
              '--drift-x': slot.driftX,
              '--drift-rot': slot.rot,
              '--seasonal-opacity': String(slot.opacity),
            } as React.CSSProperties
          }
        >
          <SeasonalParticleSvg season={preset.id} variant={index} className={slot.size} />
        </div>
      ))}
    </div>
  )
}

/**
 * M04 — Ornement discret posé sur un mot-clé de titre + soulignement doux
 */
export function SeasonalTitleHighlight({ children }: { children: React.ReactNode }) {
  const { isReady, preset, config } = useSeasonal()

  if (!isReady || !preset || !config.showTitleDecorators) {
    return <>{children}</>
  }

  return (
    <span className="relative inline-block">
      <span>{children}</span>
      {/* Soulignement saisonnier fin */}
      <span
        aria-hidden="true"
        className="absolute left-0 right-0 -bottom-0.5 h-[3px] rounded-full opacity-75 pointer-events-none"
        style={{ background: preset.underlineGradient }}
      />
      {/* Petit ornement perché en haut à droite du mot */}
      <span
        aria-hidden="true"
        className="absolute -top-3.5 -right-4 sm:-top-4 sm:-right-5 pointer-events-none seasonal-bob-ornament"
      >
        <SeasonalOrnamentSvg season={preset.id} className="w-5 h-5 sm:w-6 sm:h-6 drop-shadow-xs" />
      </span>
    </span>
  )
}

/**
 * M04 — Décor et reflet lumineux sur les boutons d'action principaux (CTA)
 */
export function SeasonalButtonDecorator({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const { isReady, preset, config } = useSeasonal()

  if (!isReady || !preset || !config.showButtonDecorators) {
    return <div className={className}>{children}</div>
  }

  return (
    <div className={cn('relative inline-block group seasonal-btn-trigger', className)}>
      <div className="relative overflow-hidden rounded-xl">
        {children}
        {/* Reflet lumineux doux au survol */}
        <span
          aria-hidden="true"
          className="seasonal-btn-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full"
        />
      </div>
      {/* Petit motif saisonnier posé au coin supérieur droit du bouton */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 -right-2 z-10 seasonal-bob-ornament drop-shadow-sm"
      >
        <SeasonalOrnamentSvg season={preset.id} className="w-5 h-5 sm:w-6 sm:h-6" />
      </span>
    </div>
  )
}

function SeasonalScrollAccentInner({
  position,
  seasonId,
  colorClass,
  prefersReducedMotion,
}: {
  position: 'top-right' | 'top-left' | 'bottom-left'
  seasonId: NonNullable<ReturnType<typeof useSeasonal>['preset']>['id']
  colorClass: string
  prefersReducedMotion: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const parallaxY = useTransform(scrollYProgress, [0, 1], [16, -16])

  const posClasses =
    position === 'top-left'
      ? 'top-3 left-3 sm:top-6 sm:left-6 -scale-x-100'
      : position === 'bottom-left'
        ? 'bottom-3 left-3 sm:bottom-6 sm:left-6 rotate-180'
        : 'top-3 right-3 sm:top-6 sm:right-6'

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      initial={prefersReducedMotion ? { opacity: 0.7 } : { opacity: 0, scale: 0.85, y: 12 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      style={prefersReducedMotion ? undefined : { y: parallaxY }}
      className={cn(
        'pointer-events-none select-none absolute z-0 hidden sm:block',
        colorClass,
        posClasses
      )}
    >
      <SeasonalScrollCornerSvg season={seasonId} className="w-14 h-14 sm:w-20 sm:h-20" />
    </motion.div>
  )
}

/**
 * M03 — Motif latéral qui apparaît et réagit doucement au défilement (scroll) sur les sections
 */
export function SeasonalScrollAccent({
  position = 'top-right',
}: {
  position?: 'top-right' | 'top-left' | 'bottom-left'
}) {
  const { isReady, preset, config, prefersReducedMotion } = useSeasonal()

  if (!isReady || !preset || !config.showScrollAccents) return null

  return (
    <SeasonalScrollAccentInner
      position={position}
      seasonId={preset.id}
      colorClass={preset.scrollAccentColorClass}
      prefersReducedMotion={prefersReducedMotion}
    />
  )
}
