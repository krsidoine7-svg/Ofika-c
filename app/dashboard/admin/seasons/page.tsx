'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Sparkles,
  Calendar,
  PowerOff,
  Sliders,
  Eye,
  Save,
  RotateCcw,
  ExternalLink,
  CheckCircle2,
  Loader2,
  Megaphone,
  MousePointerClick,
  Type,
  Wind,
  ArrowDownUp,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  ActiveSeasonId,
  DEFAULT_SEASONAL_CONFIG,
  SEASON_PRESETS,
  SeasonalConfig,
  SeasonMode,
  VALID_ACTIVE_SEASONS,
  resolveEffectiveSeason,
} from '@/lib/config/seasons'
import { SeasonalOrnamentSvg, SeasonalParticleSvg } from '@/components/seasonal/SeasonalSvgAssets'

export default function AdminSeasonsPage() {
  const [config, setConfig] = useState<SeasonalConfig>({ ...DEFAULT_SEASONAL_CONFIG })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      try {
        const res = await fetch('/api/admin/season', { cache: 'no-store' })
        if (res.ok) {
          const json = await res.json()
          if (mounted && json?.config) {
            setConfig(json.config)
          }
        }
      } catch {
        toast.error('Impossible de charger les réglages saisonniers')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [])

  const effective = resolveEffectiveSeason(config)

  const saveConfig = async (nextConfig: SeasonalConfig, successMsg?: string) => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/season', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextConfig),
      })
      const json = await res.json()
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || 'Erreur lors de la sauvegarde')
      }
      setConfig(json.config)
      toast.success(successMsg || 'Ambiance saisonnière enregistrée')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erreur lors de la sauvegarde'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  const handleModeChange = (mode: SeasonMode) => {
    const next = { ...config, mode }
    setConfig(next)
  }

  const handleForceSeason = (seasonId: ActiveSeasonId) => {
    const next: SeasonalConfig = {
      ...config,
      mode: 'manual',
      forcedSeason: seasonId,
    }
    setConfig(next)
    saveConfig(next, `Saison « ${SEASON_PRESETS[seasonId].label} » activée sur le site`)
  }

  const handleResetTexts = () => {
    setConfig((prev) => ({
      ...prev,
      customBannerMessage: '',
      customOfferBadge: '',
    }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[360px]">
        <Loader2 className="w-6 h-6 animate-spin text-neutral-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6 bg-white pb-16">
      {/* Header Exécutif (Apple / Linear) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-gray-100">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-950">
              Saisons &amp; Animations
            </h1>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                effective.seasonId === 'neutral'
                  ? 'bg-gray-100 text-gray-600 border-gray-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
              )}
            >
              <span
                className={cn(
                  'w-1.5 h-1.5 rounded-full',
                  effective.seasonId === 'neutral' ? 'bg-gray-400' : 'bg-emerald-500 animate-pulse'
                )}
              />
              {effective.preset ? `Actif : ${effective.preset.label}` : 'Mode Neutre (Sans décor)'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Pilote l&apos;ambiance saisonnière de la page d&apos;accueil : mode calendrier automatique, activation manuelle en 1 clic et contrôle des animations.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href={
              effective.seasonId !== 'neutral'
                ? `/?saison=${effective.seasonId}`
                : '/?saison=neutral'
            }
            target="_blank"
          >
            <Button variant="outline" size="sm" className="h-9 rounded-lg border-gray-200 text-xs font-medium gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              <span>Voir la page d&apos;accueil</span>
              <ExternalLink className="w-3 h-3 text-gray-400" />
            </Button>
          </Link>
          <Button
            size="sm"
            disabled={saving}
            onClick={() => saveConfig(config)}
            className="h-9 rounded-lg bg-gray-950 hover:bg-black text-white text-xs font-semibold gap-1.5 px-4"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Enregistrer</span>
          </Button>
        </div>
      </div>

      {/* 1. Mode de pilotage */}
      <div className="rounded-2xl border border-gray-200/80 bg-white p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-gray-950">1. Mode de déclenchement</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Choisis si le site change tout seul selon la date du jour, ou si tu veux forcer/couper manuellement.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              id: 'auto' as SeasonMode,
              title: 'Automatique (Calendrier)',
              desc: 'Suit les dates des 6 saisons automatiquement.',
              icon: Calendar,
            },
            {
              id: 'manual' as SeasonMode,
              title: 'Forcer une saison',
              desc: 'Affiche la saison choisie ci-dessous sans attendre la date.',
              icon: Sliders,
            },
            {
              id: 'off' as SeasonMode,
              title: 'Tout désactiver',
              desc: 'Site 100 % neutre sans aucun décor saisonnier.',
              icon: PowerOff,
            },
          ].map((opt) => {
            const Icon = opt.icon
            const active = config.mode === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleModeChange(opt.id)}
                className={cn(
                  'text-left p-4 rounded-xl border transition-all flex items-start gap-3',
                  active
                    ? 'border-gray-950 bg-gray-950 text-white shadow-xs'
                    : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-900'
                )}
              >
                <div
                  className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                    active ? 'bg-white/10 text-white' : 'bg-gray-100 text-gray-700'
                  )}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold">{opt.title}</div>
                  <div className={cn('text-[11px] mt-0.5 leading-snug', active ? 'text-gray-300' : 'text-gray-500')}>
                    {opt.desc}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* 2. Galerie des 6 Saisons (Activation 1-clic & Aperçu Privé M07) */}
      <div className="rounded-2xl border border-gray-200/80 bg-white p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-gray-950">2. Les 6 ambiances saisonnières</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Clique sur « Activer maintenant » pour forcer une saison en direct, ou sur « Tester » pour la voir en aperçu privé.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {VALID_ACTIVE_SEASONS.map((seasonId) => {
            const preset = SEASON_PRESETS[seasonId]
            const isCurrentlyEffective = effective.seasonId === seasonId
            const isForcedSelection = config.mode === 'manual' && config.forcedSeason === seasonId

            return (
              <div
                key={seasonId}
                className={cn(
                  'rounded-xl border p-4 flex flex-col justify-between gap-4 transition-all',
                  isCurrentlyEffective
                    ? 'border-gray-950 ring-1 ring-gray-950/10 bg-gray-50/50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl border border-gray-200 bg-white flex items-center justify-center shrink-0">
                        <SeasonalOrnamentSvg season={seasonId} className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-gray-950">{preset.label}</div>
                        <div className="text-[11px] text-gray-500">{preset.periodLabel}</div>
                      </div>
                    </div>

                    {isCurrentlyEffective && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                        En direct
                      </span>
                    )}
                  </div>

                  {/* Mini aperçu couleurs & particule */}
                  <div className="flex items-center gap-2 pt-1">
                    <span
                      className="w-5 h-5 rounded-full border border-black/10"
                      style={{ backgroundColor: preset.accentColor }}
                      title="Couleur principale"
                    />
                    <span
                      className="w-5 h-5 rounded-full border border-black/10"
                      style={{ backgroundColor: preset.secondaryAccent }}
                      title="Couleur secondaire"
                    />
                    <div className="flex items-center gap-1 ml-auto text-gray-500">
                      <SeasonalParticleSvg season={seasonId} variant={0} className="w-4 h-4" />
                      <SeasonalParticleSvg season={seasonId} variant={1} className="w-4 h-4" />
                    </div>
                  </div>

                  <p className="text-xs text-gray-600 leading-relaxed">{preset.tagline}</p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                  <Button
                    type="button"
                    size="sm"
                    disabled={saving}
                    onClick={() => handleForceSeason(seasonId)}
                    className={cn(
                      'flex-1 h-8 rounded-lg text-xs font-medium',
                      isForcedSelection
                        ? 'bg-gray-950 text-white hover:bg-black'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                    )}
                  >
                    {isForcedSelection ? 'Saison forcée' : 'Activer maintenant'}
                  </Button>
                  <Link href={`/?saison=${seasonId}`} target="_blank">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8 px-2.5 rounded-lg border-gray-200 text-xs font-medium gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Tester</span>
                    </Button>
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 3. Zones animées & Message personnalisé */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Interrupteurs des 4 zones */}
        <div className="rounded-2xl border border-gray-200/80 bg-white p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-gray-950">3. Zones animées actives</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Active ou coupe chaque type d&apos;animation individuellement.
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                key: 'bannerEnabled' as const,
                label: 'Bandeau haut & Badge Offre (M06)',
                desc: 'Barre discrète en haut du site + pastille sur les tarifs.',
                icon: Megaphone,
              },
              {
                key: 'showTitleDecorators' as const,
                label: 'Ornements sur les textes (M04)',
                desc: 'Petit motif posé sur le titre principal et soulignement animé.',
                icon: Type,
              },
              {
                key: 'showButtonDecorators' as const,
                label: 'Décor & reflet sur les boutons (M04)',
                desc: 'Détail au coin des boutons CTA et éclat doux au survol.',
                icon: MousePointerClick,
              },
              {
                key: 'showFloatingElements' as const,
                label: 'Éléments qui se promènent (M03)',
                desc: '6 à 8 motifs légers sur PC (3 à 4 sur téléphone).',
                icon: Wind,
              },
              {
                key: 'showScrollAccents' as const,
                label: 'Apparitions au scroll (M03)',
                desc: 'Petits motifs aux coins des sections lors du défilement.',
                icon: ArrowDownUp,
              },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-gray-100 bg-gray-50/40"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-700 shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-gray-900">{item.label}</div>
                      <div className="text-[11px] text-gray-500">{item.desc}</div>
                    </div>
                  </div>
                  <Switch
                    checked={config[item.key]}
                    onCheckedChange={(checked) =>
                      setConfig((prev) => ({ ...prev, [item.key]: checked }))
                    }
                  />
                </div>
              )
            })}
          </div>
        </div>

        {/* Personnalisation du message */}
        <div className="rounded-2xl border border-gray-200/80 bg-white p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-gray-950">4. Message &amp; Offre du bandeau</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Laisse vide pour utiliser le message automatique de la saison active.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetTexts}
                className="text-xs text-gray-500 hover:text-gray-900 h-8 px-2 gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Réinitialiser</span>
              </Button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-700 block">
                Texte du bandeau en haut du site (max 140 caractères)
              </label>
              <Input
                value={config.customBannerMessage}
                maxLength={140}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, customBannerMessage: e.target.value }))
                }
                placeholder={
                  effective.preset?.defaultBannerMessage ||
                  'Ex : Offre de fin d’année : livraison gratuite dans tout Abidjan.'
                }
                className="h-10 text-xs"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-700 block">
                Petit badge sur la carte Tarif (max 52 caractères)
              </label>
              <Input
                value={config.customOfferBadge}
                maxLength={52}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, customOfferBadge: e.target.value }))
                }
                placeholder={effective.preset?.defaultOfferBadge || 'Ex : Édition Fêtes • Livraison offerte'}
                className="h-10 text-xs"
              />
            </div>

            {/* Aperçu direct du bandeau */}
            {effective.preset && (
              <div className="pt-2 space-y-1.5">
                <div className="text-[11px] font-medium text-gray-500 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                  <span>Aperçu en direct du bandeau :</span>
                </div>
                <div
                  className={cn(
                    'rounded-xl px-3.5 py-2.5 text-xs flex items-center justify-center gap-2 text-center',
                    effective.preset.bannerBgClass,
                    effective.preset.bannerTextClass,
                    effective.preset.bannerBorderClass
                  )}
                >
                  <SeasonalOrnamentSvg season={effective.preset.id} className="w-4 h-4 shrink-0" />
                  <span className="font-medium leading-snug">{effective.bannerMessage}</span>
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <Button
              type="button"
              disabled={saving}
              onClick={() => saveConfig(config)}
              className="h-9 rounded-lg bg-gray-950 hover:bg-black text-white text-xs font-semibold gap-1.5 px-5"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>Enregistrer les réglages</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
