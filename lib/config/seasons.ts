/**
 * M01 — Moteur & Calendrier des Saisons (OFIKA Saisonnier)
 * Définit les 6 ambiances saisonnières + le mode neutre, la résolution automatique par date,
 * et la validation stricte des configurations issues de la base de données ou de l'URL.
 */

export type SeasonId =
  | 'noel'
  | 'saint-valentin'
  | 'printemps'
  | 'ete'
  | 'rentree'
  | 'automne'
  | 'neutral'

export type ActiveSeasonId = Exclude<SeasonId, 'neutral'>

export type SeasonMode = 'auto' | 'manual' | 'off'

export interface SeasonalConfig {
  mode: SeasonMode
  forcedSeason: ActiveSeasonId
  bannerEnabled: boolean
  showFloatingElements: boolean
  showButtonDecorators: boolean
  showTitleDecorators: boolean
  showScrollAccents: boolean
  customBannerMessage: string
  customOfferBadge: string
  updatedAt?: string
}

export interface SeasonPreset {
  id: ActiveSeasonId
  label: string
  shortLabel: string
  periodLabel: string
  tagline: string
  defaultBannerMessage: string
  defaultOfferBadge: string
  heroKeywordAccent: string
  accentColor: string
  secondaryAccent: string
  bannerBgClass: string
  bannerTextClass: string
  bannerBorderClass: string
  badgeClass: string
  underlineGradient: string
  particleColorClass: string
  secondaryParticleColorClass: string
  scrollAccentColorClass: string
}

export const VALID_SEASON_MODES: readonly SeasonMode[] = ['auto', 'manual', 'off'] as const

export const VALID_ACTIVE_SEASONS: readonly ActiveSeasonId[] = [
  'noel',
  'saint-valentin',
  'printemps',
  'ete',
  'rentree',
  'automne',
] as const

export const VALID_ALL_SEASONS: readonly SeasonId[] = [
  ...VALID_ACTIVE_SEASONS,
  'neutral',
] as const

export const DEFAULT_SEASONAL_CONFIG: SeasonalConfig = {
  mode: 'auto',
  forcedSeason: 'noel',
  bannerEnabled: true,
  showFloatingElements: true,
  showButtonDecorators: true,
  showTitleDecorators: true,
  showScrollAccents: true,
  customBannerMessage: '',
  customOfferBadge: '',
}

export const SEASON_PRESETS: Record<ActiveSeasonId, SeasonPreset> = {
  noel: {
    id: 'noel',
    label: 'Fin d’année & Noël',
    shortLabel: 'Fêtes de fin d’année',
    periodLabel: '1er déc. – 10 janv.',
    tagline: 'Édition Fêtes — Offrez une présence pro inoubliable pour la nouvelle année.',
    defaultBannerMessage: 'Édition Fêtes : offrez-vous votre carte NFC Ofika — livraison offerte dans tout Abidjan.',
    defaultOfferBadge: 'Édition Fêtes • Livraison offerte',
    heroKeywordAccent: '#B91C1C',
    accentColor: '#B91C1C',
    secondaryAccent: '#D97706',
    bannerBgClass: 'bg-neutral-950',
    bannerTextClass: 'text-white',
    bannerBorderClass: 'border-b border-amber-500/30',
    badgeClass: 'bg-red-50 text-red-800 border-red-200/80',
    underlineGradient: 'linear-gradient(90deg, #B91C1C, #D97706, #F97316)',
    particleColorClass: 'text-red-700/40',
    secondaryParticleColorClass: 'text-amber-600/45',
    scrollAccentColorClass: 'text-red-700/25',
  },
  'saint-valentin': {
    id: 'saint-valentin',
    label: 'Saint-Valentin',
    shortLabel: 'Saint-Valentin',
    periodLabel: '1er – 16 fév.',
    tagline: 'Partagez votre univers en un geste élégant et instantané.',
    defaultBannerMessage: 'Spécial Saint-Valentin : partagez vos projets avec élégance — 1 tap suffit sur smartphone.',
    defaultOfferBadge: 'Spécial Duo • Édition Février',
    heroKeywordAccent: '#BE185D',
    accentColor: '#BE185D',
    secondaryAccent: '#F97316',
    bannerBgClass: 'bg-rose-950',
    bannerTextClass: 'text-white',
    bannerBorderClass: 'border-b border-rose-400/30',
    badgeClass: 'bg-pink-50 text-pink-800 border-pink-200/80',
    underlineGradient: 'linear-gradient(90deg, #BE185D, #EC4899, #F97316)',
    particleColorClass: 'text-pink-700/35',
    secondaryParticleColorClass: 'text-rose-500/40',
    scrollAccentColorClass: 'text-pink-700/25',
  },
  printemps: {
    id: 'printemps',
    label: 'Printemps & Renouveau',
    shortLabel: 'Printemps',
    periodLabel: '20 mars – 20 mai',
    tagline: 'Renouvelez votre image professionnelle avec fraîcheur et sobriété.',
    defaultBannerMessage: 'Renouveau de Printemps : modernisez vos rencontres professionnelles sans carte papier.',
    defaultOfferBadge: 'Nouvelle Saison • Édition Printemps',
    heroKeywordAccent: '#047857',
    accentColor: '#047857',
    secondaryAccent: '#10B981',
    bannerBgClass: 'bg-emerald-950',
    bannerTextClass: 'text-white',
    bannerBorderClass: 'border-b border-emerald-400/30',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
    underlineGradient: 'linear-gradient(90deg, #047857, #10B981, #34D399)',
    particleColorClass: 'text-emerald-700/35',
    secondaryParticleColorClass: 'text-emerald-500/40',
    scrollAccentColorClass: 'text-emerald-700/25',
  },
  ete: {
    id: 'ete',
    label: 'Été & Soleil',
    shortLabel: 'Été',
    periodLabel: '21 juin – 25 août',
    tagline: 'Rayonnez lors de vos événements, salons et rencontres d’été.',
    defaultBannerMessage: 'Saison Soleil : votre carte NFC étanche et inusable vous suit partout cet été.',
    defaultOfferBadge: 'Édition Soleil • Étanche & Durable',
    heroKeywordAccent: '#D97706',
    accentColor: '#D97706',
    secondaryAccent: '#F97316',
    bannerBgClass: 'bg-neutral-950',
    bannerTextClass: 'text-white',
    bannerBorderClass: 'border-b border-orange-400/35',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200/80',
    underlineGradient: 'linear-gradient(90deg, #D97706, #F97316, #FBBF24)',
    particleColorClass: 'text-amber-600/40',
    secondaryParticleColorClass: 'text-orange-500/35',
    scrollAccentColorClass: 'text-amber-600/25',
  },
  rentree: {
    id: 'rentree',
    label: 'Rentrée Pro',
    shortLabel: 'Rentrée Pro',
    periodLabel: '1er sept. – 15 oct.',
    tagline: 'Équipez-vous et démarquez votre entreprise dès la reprise.',
    defaultBannerMessage: 'Rentrée Pro : démarquez votre activité dès vos premiers rendez-vous avec la carte NFC Ofika.',
    defaultOfferBadge: 'Spécial Rentrée • Prêt en 2 min',
    heroKeywordAccent: '#1D4ED8',
    accentColor: '#1D4ED8',
    secondaryAccent: '#F97316',
    bannerBgClass: 'bg-slate-950',
    bannerTextClass: 'text-white',
    bannerBorderClass: 'border-b border-blue-400/30',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200/80',
    underlineGradient: 'linear-gradient(90deg, #1D4ED8, #3B82F6, #F97316)',
    particleColorClass: 'text-blue-700/35',
    secondaryParticleColorClass: 'text-orange-500/35',
    scrollAccentColorClass: 'text-blue-700/25',
  },
  automne: {
    id: 'automne',
    label: 'Automne & Black Friday',
    shortLabel: 'Automne',
    periodLabel: '1er – 30 nov.',
    tagline: 'Une touche cuivrée chaleureuse et des offres spéciales de novembre.',
    defaultBannerMessage: 'Offre Automne & Black Friday : profitez du tarif unique à vie avec livraison gratuite à Abidjan.',
    defaultOfferBadge: 'Offre Novembre • Tarif Unique',
    heroKeywordAccent: '#C2410C',
    accentColor: '#C2410C',
    secondaryAccent: '#B45309',
    bannerBgClass: 'bg-stone-950',
    bannerTextClass: 'text-white',
    bannerBorderClass: 'border-b border-orange-500/30',
    badgeClass: 'bg-orange-50 text-orange-800 border-orange-200/80',
    underlineGradient: 'linear-gradient(90deg, #C2410C, #B45309, #F97316)',
    particleColorClass: 'text-orange-700/35',
    secondaryParticleColorClass: 'text-amber-700/40',
    scrollAccentColorClass: 'text-orange-700/25',
  },
}

/**
 * Résout automatiquement la saison en fonction du calendrier annuel.
 */
export function resolveSeasonFromDate(date: Date = new Date()): SeasonId {
  const month = date.getMonth() + 1 // 1..12
  const day = date.getDate() // 1..31

  // 1er décembre -> 10 janvier : Fin d'année & Noël
  if (month === 12 || (month === 1 && day <= 10)) {
    return 'noel'
  }

  // 1er février -> 16 février : Saint-Valentin
  if (month === 2 && day >= 1 && day <= 16) {
    return 'saint-valentin'
  }

  // 20 mars -> 20 mai : Printemps & Renouveau
  if ((month === 3 && day >= 20) || month === 4 || (month === 5 && day <= 20)) {
    return 'printemps'
  }

  // 21 juin -> 25 août : Été & Soleil
  if ((month === 6 && day >= 21) || month === 7 || (month === 8 && day <= 25)) {
    return 'ete'
  }

  // 1er septembre -> 15 octobre : Rentrée Pro
  if (month === 9 || (month === 10 && day <= 15)) {
    return 'rentree'
  }

  // 1er novembre -> 30 novembre : Automne & Black Friday
  if (month === 11) {
    return 'automne'
  }

  return 'neutral'
}

/**
 * Nettoie un texte saisi pour éviter les caractères dangereux ou longueurs excessives.
 */
export function sanitizeSeasonalText(input: unknown, maxLength: number): string {
  if (typeof input !== 'string') return ''
  return input
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
}

/**
 * Valide et normalise un objet de configuration saisonnière (liste blanche stricte).
 */
export function sanitizeSeasonalConfig(raw: unknown): SeasonalConfig {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SEASONAL_CONFIG }
  }

  const candidate = raw as Record<string, unknown>

  const mode: SeasonMode = VALID_SEASON_MODES.includes(candidate.mode as SeasonMode)
    ? (candidate.mode as SeasonMode)
    : DEFAULT_SEASONAL_CONFIG.mode

  const forcedSeason: ActiveSeasonId = VALID_ACTIVE_SEASONS.includes(
    candidate.forcedSeason as ActiveSeasonId
  )
    ? (candidate.forcedSeason as ActiveSeasonId)
    : DEFAULT_SEASONAL_CONFIG.forcedSeason

  return {
    mode,
    forcedSeason,
    bannerEnabled:
      typeof candidate.bannerEnabled === 'boolean'
        ? candidate.bannerEnabled
        : DEFAULT_SEASONAL_CONFIG.bannerEnabled,
    showFloatingElements:
      typeof candidate.showFloatingElements === 'boolean'
        ? candidate.showFloatingElements
        : DEFAULT_SEASONAL_CONFIG.showFloatingElements,
    showButtonDecorators:
      typeof candidate.showButtonDecorators === 'boolean'
        ? candidate.showButtonDecorators
        : DEFAULT_SEASONAL_CONFIG.showButtonDecorators,
    showTitleDecorators:
      typeof candidate.showTitleDecorators === 'boolean'
        ? candidate.showTitleDecorators
        : DEFAULT_SEASONAL_CONFIG.showTitleDecorators,
    showScrollAccents:
      typeof candidate.showScrollAccents === 'boolean'
        ? candidate.showScrollAccents
        : DEFAULT_SEASONAL_CONFIG.showScrollAccents,
    customBannerMessage: sanitizeSeasonalText(candidate.customBannerMessage, 140),
    customOfferBadge: sanitizeSeasonalText(candidate.customOfferBadge, 52),
    updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : undefined,
  }
}

/**
 * Vérifie si un paramètre d'aperçu URL (`?saison=...`) correspond à une saison autorisée.
 */
export function parsePreviewSeasonParam(param: string | null | undefined): SeasonId | null {
  if (!param) return null
  const normalized = param.trim().toLowerCase()
  if (VALID_ALL_SEASONS.includes(normalized as SeasonId)) {
    return normalized as SeasonId
  }
  return null
}

/**
 * Calcule la saison effective et le thème associé à afficher sur la page.
 */
export function resolveEffectiveSeason(
  config: SeasonalConfig,
  options?: { date?: Date; previewOverride?: SeasonId | null }
): {
  seasonId: SeasonId
  preset: SeasonPreset | null
  isPreview: boolean
  bannerMessage: string
  offerBadge: string
} {
  const preview = options?.previewOverride ?? null

  if (preview) {
    if (preview === 'neutral') {
      return {
        seasonId: 'neutral',
        preset: null,
        isPreview: true,
        bannerMessage: '',
        offerBadge: '',
      }
    }
    const preset = SEASON_PRESETS[preview]
    return {
      seasonId: preview,
      preset,
      isPreview: true,
      bannerMessage: config.customBannerMessage || preset.defaultBannerMessage,
      offerBadge: config.customOfferBadge || preset.defaultOfferBadge,
    }
  }

  let seasonId: SeasonId = 'neutral'
  if (config.mode === 'manual') {
    seasonId = config.forcedSeason
  } else if (config.mode === 'auto') {
    seasonId = resolveSeasonFromDate(options?.date)
  }

  if (seasonId === 'neutral') {
    return {
      seasonId: 'neutral',
      preset: null,
      isPreview: false,
      bannerMessage: '',
      offerBadge: '',
    }
  }

  const preset = SEASON_PRESETS[seasonId]
  return {
    seasonId,
    preset,
    isPreview: false,
    bannerMessage: config.customBannerMessage || preset.defaultBannerMessage,
    offerBadge: config.customOfferBadge || preset.defaultOfferBadge,
  }
}
