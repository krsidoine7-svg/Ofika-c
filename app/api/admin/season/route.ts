import { NextRequest, NextResponse } from 'next/server'
import { requireStaff } from '@/lib/auth/require-staff'
import { createAdminClient } from '@/lib/supabase/service-role'
import { AuditService } from '@/lib/services/audit-service'
import {
  DEFAULT_SEASONAL_CONFIG,
  resolveEffectiveSeason,
  sanitizeSeasonalConfig,
} from '@/lib/config/seasons'

export const dynamic = 'force-dynamic'

const SEASONAL_CONFIG_KEY = 'seasonal_config'

/**
 * GET /api/admin/season — Lecture de la configuration saisonnière (Admin / Tech uniquement)
 */
export async function GET() {
  try {
    const staff = await requireStaff()
    if (!staff.ok) return staff.response

    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from('system_config')
      .select('value, updated_at')
      .eq('key', SEASONAL_CONFIG_KEY)
      .maybeSingle()

    if (error) throw error

    const config = data?.value
      ? sanitizeSeasonalConfig({
          ...(typeof data.value === 'object' ? data.value : {}),
          updatedAt: data.updated_at,
        })
      : { ...DEFAULT_SEASONAL_CONFIG }

    const resolved = resolveEffectiveSeason(config)

    return NextResponse.json({
      success: true,
      config,
      resolved: {
        seasonId: resolved.seasonId,
        bannerMessage: resolved.bannerMessage,
        offerBadge: resolved.offerBadge,
      },
    })
  } catch (error) {
    console.error('Erreur lecture configuration saisonnière:', error)
    return NextResponse.json(
      { success: false, error: 'Impossible de charger la configuration saisonnière' },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/admin/season — Mise à jour sécurisée de la configuration saisonnière (Admin / Tech uniquement)
 */
export async function PUT(request: NextRequest) {
  try {
    const staff = await requireStaff()
    if (!staff.ok) return staff.response

    let rawBody: unknown
    try {
      rawBody = await request.json()
    } catch {
      return NextResponse.json(
        { success: false, error: 'Corps de requête JSON invalide' },
        { status: 400 }
      )
    }

    const sanitized = sanitizeSeasonalConfig(rawBody)
    const nowIso = new Date().toISOString()

    const supabase = createAdminClient()
    const { error } = await supabase.from('system_config').upsert({
      key: SEASONAL_CONFIG_KEY,
      value: sanitized,
      description: 'Configuration de l’habillage saisonnier de la page d’accueil Ofika',
      updated_at: nowIso,
    })

    if (error) throw error

    await AuditService.log({
      action: 'SYSTEM_CONFIG_UPDATE',
      targetType: 'system',
      targetId: SEASONAL_CONFIG_KEY,
      details: {
        mode: sanitized.mode,
        forcedSeason: sanitized.forcedSeason,
        bannerEnabled: sanitized.bannerEnabled,
      },
    })

    const resolved = resolveEffectiveSeason(sanitized)

    return NextResponse.json({
      success: true,
      config: { ...sanitized, updatedAt: nowIso },
      resolved: {
        seasonId: resolved.seasonId,
        bannerMessage: resolved.bannerMessage,
        offerBadge: resolved.offerBadge,
      },
    })
  } catch (error) {
    console.error('Erreur mise à jour configuration saisonnière:', error)
    return NextResponse.json(
      { success: false, error: 'Impossible d’enregistrer la configuration saisonnière' },
      { status: 500 }
    )
  }
}
