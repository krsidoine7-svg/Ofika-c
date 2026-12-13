'use client'

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  DEFAULT_SEASONAL_CONFIG,
  SeasonId,
  SeasonPreset,
  SeasonalConfig,
  parsePreviewSeasonParam,
  resolveEffectiveSeason,
  sanitizeSeasonalConfig,
} from '@/lib/config/seasons'

interface SeasonalContextValue {
  isReady: boolean
  config: SeasonalConfig
  seasonId: SeasonId
  preset: SeasonPreset | null
  isPreview: boolean
  bannerMessage: string
  offerBadge: string
  bannerDismissed: boolean
  dismissBanner: () => void
  isMobile: boolean
  prefersReducedMotion: boolean
  hasVisibleBanner: boolean
}

const SeasonalContext = createContext<SeasonalContextValue>({
  isReady: false,
  config: DEFAULT_SEASONAL_CONFIG,
  seasonId: 'neutral',
  preset: null,
  isPreview: false,
  bannerMessage: '',
  offerBadge: '',
  bannerDismissed: false,
  dismissBanner: () => {},
  isMobile: false,
  prefersReducedMotion: false,
  hasVisibleBanner: false,
})

export function SeasonalProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false)
  const [config, setConfig] = useState<SeasonalConfig>(DEFAULT_SEASONAL_CONFIG)
  const [previewOverride, setPreviewOverride] = useState<SeasonId | null>(null)
  const [bannerDismissed, setBannerDismissed] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    let mounted = true

    // 1. Détection mobile & préférence accessibilité "réduire les animations"
    const mobileQuery = window.matchMedia('(max-width: 767px)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const updateMedia = () => {
      if (!mounted) return
      setIsMobile(mobileQuery.matches)
      setPrefersReducedMotion(motionQuery.matches)
    }
    updateMedia()

    mobileQuery.addEventListener('change', updateMedia)
    motionQuery.addEventListener('change', updateMedia)

    // 2. Lecture d'un éventuel aperçu privé URL (?saison=... ou ?preview_season=...)
    const params = new URLSearchParams(window.location.search)
    const urlPreview =
      parsePreviewSeasonParam(params.get('saison')) ||
      parsePreviewSeasonParam(params.get('preview_season'))
    if (urlPreview) {
      setPreviewOverride(urlPreview)
    }

    setIsReady(true)

    // 3. Synchronisation avec la configuration enregistrée dans Supabase (Admin 1-clic)
    const fetchSeasonalConfig = async () => {
      try {
        const res = await fetch('/api/public/season', { cache: 'no-store' })
        if (!res.ok) return
        const json = await res.json()
        if (mounted && json?.config) {
          setConfig(sanitizeSeasonalConfig(json.config))
        }
      } catch {
        // Fallback silencieux sur le calendrier automatique local
      }
    }
    fetchSeasonalConfig()

    return () => {
      mounted = false
      mobileQuery.removeEventListener('change', updateMedia)
      motionQuery.removeEventListener('change', updateMedia)
    }
  }, [])

  const resolved = useMemo(() => {
    if (!isReady) {
      return {
        seasonId: 'neutral' as SeasonId,
        preset: null,
        isPreview: false,
        bannerMessage: '',
        offerBadge: '',
      }
    }
    return resolveEffectiveSeason(config, { previewOverride })
  }, [isReady, config, previewOverride])

  // Vérifier si le visiteur a fermé le bandeau pour cette saison durant sa session
  useEffect(() => {
    if (!isReady || resolved.seasonId === 'neutral' || resolved.isPreview) {
      setBannerDismissed(false)
      return
    }
    try {
      const storageKey = `ofika_seasonal_banner_dismissed_${resolved.seasonId}`
      setBannerDismissed(window.sessionStorage.getItem(storageKey) === '1')
    } catch {
      setBannerDismissed(false)
    }
  }, [isReady, resolved.seasonId, resolved.isPreview])

  const dismissBanner = () => {
    setBannerDismissed(true)
    if (resolved.seasonId !== 'neutral' && !resolved.isPreview) {
      try {
        window.sessionStorage.setItem(`ofika_seasonal_banner_dismissed_${resolved.seasonId}`, '1')
      } catch {
        // Ignorer si sessionStorage indisponible
      }
    }
  }

  const hasVisibleBanner = Boolean(
    isReady &&
      resolved.preset &&
      config.bannerEnabled &&
      resolved.bannerMessage &&
      !bannerDismissed
  )

  const value: SeasonalContextValue = {
    isReady,
    config,
    seasonId: resolved.seasonId,
    preset: resolved.preset,
    isPreview: resolved.isPreview,
    bannerMessage: resolved.bannerMessage,
    offerBadge: resolved.offerBadge,
    bannerDismissed,
    dismissBanner,
    isMobile,
    prefersReducedMotion,
    hasVisibleBanner,
  }

  return <SeasonalContext.Provider value={value}>{children}</SeasonalContext.Provider>
}

export function useSeasonal() {
  return useContext(SeasonalContext)
}
