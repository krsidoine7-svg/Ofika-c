import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/service-role'
import {
  DEFAULT_SEASONAL_CONFIG,
  resolveEffectiveSeason,
  sanitizeSeasonalConfig,
} from '@/lib/config/seasons'

export const dynamic = 'force-dynamic'

const SEASONAL_CONFIG_KEY = 'seasonal_config'

/**
 * GET /api/public/season
 * Retourne uniquement la configuration saisonnière publique (aucune donnée sensible).
 */
export async function GET() {
  try {
    let config = { ...DEFAULT_SEASONAL_CONFIG }

    try {
      const supabase = createAdminClient()
      const { data, error } = await supabase
        .from('system_config')
        .select('value, updated_at')
        .eq('key', SEASONAL_CONFIG_KEY)
        .maybeSingle()

      if (!error && data?.value) {
        config = sanitizeSeasonalConfig({
          ...(typeof data.value === 'object' ? data.value : {}),
          updatedAt: data.updated_at,
        })
      }
    } catch {
      // Repli silencieux sur le calendrier automatique si la base n'a pas encore la clé
    }

    const resolved = resolveEffectiveSeason(config)

    return NextResponse.json({
      success: true,
      config,
      resolved: {
        seasonId: resolved.seasonId,
        bannerMessage: resolved.bannerMessage,
        offerBadge: resolved.offerBadge,
      },
      serverTime: new Date().toISOString(),
    })
  } catch {
    const fallbackResolved = resolveEffectiveSeason(DEFAULT_SEASONAL_CONFIG)
    return NextResponse.json({
      success: true,
      config: DEFAULT_SEASONAL_CONFIG,
      resolved: {
        seasonId: fallbackResolved.seasonId,
        bannerMessage: fallbackResolved.bannerMessage,
        offerBadge: fallbackResolved.offerBadge,
      },
      serverTime: new Date().toISOString(),
    })
  }
}
