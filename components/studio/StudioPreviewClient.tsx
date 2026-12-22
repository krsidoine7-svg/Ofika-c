'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Check,
  EyeOff,
  Image as ImageIcon,
  Layers,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { ProfileTemplateRenderer } from '@/components/features/profiles/ProfileTemplateRenderer'
import { TEMPLATES, isCurrentTemplate, resolveTemplateId, type TemplateId } from '@/lib/templates/registry'
import { safeHex } from '@/lib/utils/theme-colors'
import {
  createStudioProfileFromPersona,
  parseStudioTemplateParam,
  sanitizePublicSlug,
  type StudioProfileData,
} from '@/lib/studio/presets'

export interface StudioSyncPayload {
  type: 'OFIKA_STUDIO_SYNC'
  channelId?: string
  templateId: TemplateId
  profile: StudioProfileData
  showPhoto: boolean
  showCover: boolean
  showAddToContacts: boolean
}

export function StudioPreviewClient() {
  const searchParams = useSearchParams()

  const embedded = searchParams.get('embedded') === '1'
  const channelId = searchParams.get('channel') || ''
  const initialTemplate = parseStudioTemplateParam(searchParams.get('template'))
  const initialPersona = searchParams.get('persona') || 'architecte'
  const initialSlug = sanitizePublicSlug(searchParams.get('slug') || '')
  const initialPrimary = safeHex(searchParams.get('primary'), '')
  const initialSecondary = safeHex(searchParams.get('secondary'), '')
  const initialShowPhoto = searchParams.get('photo') !== '0'
  const initialShowCover = searchParams.get('cover') !== '0'
  const initialShowContacts = searchParams.get('contacts') !== '0'
  const initialSwitcher = !embedded && searchParams.get('switcher') === '1'
  const draftKey = (searchParams.get('draft') || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32)

  const [templateId, setTemplateId] = useState<TemplateId>(initialTemplate)
  const [showPhoto, setShowPhoto] = useState<boolean>(initialShowPhoto)
  const [showCover, setShowCover] = useState<boolean>(initialShowCover)
  const [showAddToContacts, setShowAddToContacts] = useState<boolean>(initialShowContacts)
  const [switcherOpen, setSwitcherOpen] = useState<boolean>(false)
  const [switcherHidden, setSwitcherHidden] = useState<boolean>(false)
  const [loadingSlug, setLoadingSlug] = useState<boolean>(Boolean(initialSlug && !embedded))
  const [slugError, setSlugError] = useState<string | null>(null)

  const [profile, setProfile] = useState<StudioProfileData>(() => {
    const base = createStudioProfileFromPersona(initialPersona, initialTemplate)
    const theme_settings: { primary_color?: string; secondary_color?: string } = {}
    if (initialPrimary) theme_settings.primary_color = initialPrimary
    if (initialSecondary) theme_settings.secondary_color = initialSecondary
    return { ...base, theme_settings }
  })

  // 1. Chargement éventuel d'un brouillon local (pour "Ouvrir en plein écran" depuis le Studio)
  useEffect(() => {
    if (embedded || !draftKey) return
    try {
      const raw = window.localStorage.getItem(`ofika_studio_draft_${draftKey}`)
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object' && parsed.profile) {
        if (isCurrentTemplate(parsed.templateId)) {
          setTemplateId(parsed.templateId)
        }
        setProfile(parsed.profile)
        if (typeof parsed.showPhoto === 'boolean') setShowPhoto(parsed.showPhoto)
        if (typeof parsed.showCover === 'boolean') setShowCover(parsed.showCover)
        if (typeof parsed.showAddToContacts === 'boolean') setShowAddToContacts(parsed.showAddToContacts)
      }
    } catch {
      // Ignorer un brouillon corrompu
    }
  }, [embedded, draftKey])

  // 2. Chargement d'un vrai profil public Ofika si ?slug=... est passé en mode autonome
  useEffect(() => {
    if (embedded || !initialSlug || draftKey) return
    let cancelled = false
    const loadRealProfile = async () => {
      setLoadingSlug(true)
      setSlugError(null)
      try {
        const res = await fetch(`/api/studio/profile?slug=${encodeURIComponent(initialSlug)}`)
        const json = await res.json().catch(() => ({}))
        if (!res.ok || !json.profile) {
          throw new Error(json.error || 'Profil public introuvable.')
        }
        if (cancelled) return
        const theme_settings: { primary_color?: string; secondary_color?: string } = {
          ...(json.profile.theme_settings || {}),
        }
        if (initialPrimary) theme_settings.primary_color = initialPrimary
        if (initialSecondary) theme_settings.secondary_color = initialSecondary
        setProfile({
          ...json.profile,
          design_choice: resolveTemplateId(initialTemplate || json.profile.design_choice),
          theme_settings,
        })
      } catch (err: any) {
        if (!cancelled) {
          setSlugError(err?.message || 'Profil public introuvable.')
        }
      } finally {
        if (!cancelled) setLoadingSlug(false)
      }
    }
    loadRealProfile()
    return () => {
      cancelled = true
    }
  }, [embedded, initialSlug, draftKey, initialPrimary, initialSecondary, initialTemplate])

  // 3. Synchronisation temps réel sans rechargement depuis le Studio parent (same-origin strict)
  useEffect(() => {
    if (!embedded) return

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return
      const data = event.data as StudioSyncPayload | null
      if (!data || data.type !== 'OFIKA_STUDIO_SYNC') return
      if (channelId && data.channelId && data.channelId !== channelId) return

      if (isCurrentTemplate(data.templateId)) {
        setTemplateId(data.templateId)
      }
      if (data.profile && typeof data.profile === 'object') {
        setProfile(data.profile)
      }
      if (typeof data.showPhoto === 'boolean') setShowPhoto(data.showPhoto)
      if (typeof data.showCover === 'boolean') setShowCover(data.showCover)
      if (typeof data.showAddToContacts === 'boolean') setShowAddToContacts(data.showAddToContacts)
    }

    window.addEventListener('message', handleMessage)
    // Signaler au parent que l'iframe est prête à recevoir l'état courant
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        { type: 'OFIKA_STUDIO_READY', channelId },
        window.location.origin
      )
    }

    return () => {
      window.removeEventListener('message', handleMessage)
    }
  }, [embedded, channelId])

  const effectiveProfile = useMemo(() => {
    return {
      ...profile,
      design_choice: templateId,
      image_url: showPhoto ? profile.image_url : '',
      cover_image_url: showCover ? profile.cover_image_url : '',
    }
  }, [profile, templateId, showPhoto, showCover])

  const currentTemplateLabel =
    TEMPLATES.find((t) => t.id === templateId)?.label || 'Éditorial'

  if (loadingSlug) {
    return (
      <div className="min-h-[100dvh] bg-white flex flex-col items-center justify-center gap-3 p-6 text-center">
        <div className="w-8 h-8 rounded-full border-2 border-neutral-200 border-t-neutral-900 animate-spin" />
        <p className="text-xs font-medium text-neutral-500">
          Chargement du profil public @{initialSlug}...
        </p>
      </div>
    )
  }

  return (
    <div className="ofika-profile-container relative min-h-[100dvh]">
      {slugError && !embedded && (
        <div className="fixed top-3 inset-x-3 z-50 mx-auto max-w-md rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900 shadow-lg flex items-center justify-between gap-2">
          <span>{slugError} (profil de démonstration affiché)</span>
          <button
            type="button"
            onClick={() => setSlugError(null)}
            className="p-1 rounded-md hover:bg-amber-100"
            aria-label="Fermer l'alerte"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Rendu 100% condition réelle (isPreview = false) */}
      <ProfileTemplateRenderer
        profile={effectiveProfile}
        designId={templateId}
        isPreview={false}
        showAddToContacts={showAddToContacts}
      />

      {/* Sélecteur flottant discret sur vrai téléphone (?switcher=1 uniquement) */}
      {initialSwitcher && !switcherHidden && (
        <div className="fixed bottom-20 right-3 z-50 flex flex-col items-end gap-2">
          {switcherOpen && (
            <div className="w-[260px] rounded-2xl bg-[#0f1115]/95 text-white border border-white/15 shadow-2xl backdrop-blur-xl p-3 space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-orange-400" />
                  Test Condition Réelle
                </span>
                <button
                  type="button"
                  onClick={() => setSwitcherOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white"
                  aria-label="Fermer le panneau"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {TEMPLATES.map((tpl) => {
                  const active = tpl.id === templateId
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setTemplateId(tpl.id)}
                      className={`px-2.5 py-2 rounded-xl text-left text-xs font-medium transition-colors flex items-center justify-between gap-1 ${
                        active
                          ? 'bg-white text-neutral-950 font-semibold'
                          : 'bg-white/5 text-neutral-200 hover:bg-white/10'
                      }`}
                    >
                      <span className="truncate">{tpl.label}</span>
                      {active && <Check className="w-3 h-3 shrink-0" />}
                    </button>
                  )
                })}
              </div>

              <div className="flex items-center gap-1.5 pt-1 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowPhoto((v) => !v)}
                  className={`flex-1 h-8 rounded-lg text-[11px] font-medium flex items-center justify-center gap-1.5 transition-colors ${
                    showPhoto ? 'bg-white/15 text-white' : 'bg-white/5 text-neutral-400'
                  }`}
                >
                  <ImageIcon className="w-3 h-3" />
                  {showPhoto ? 'Photo ON' : 'Monogramme'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSwitcherOpen(false)
                    setSwitcherHidden(true)
                  }}
                  className="h-8 px-2.5 rounded-lg bg-white/5 hover:bg-white/15 text-neutral-300 text-[11px] font-medium flex items-center gap-1"
                  title="Masquer complètement pour vue 100% pure"
                >
                  <EyeOff className="w-3 h-3" />
                  Masquer
                </button>
              </div>

              <Link
                href="/studio"
                className="w-full h-8 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3 h-3" />
                Retour au Studio complet
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setSwitcherOpen((v) => !v)}
            className="h-10 px-3.5 rounded-full bg-[#0f1115]/90 hover:bg-[#0f1115] text-white border border-white/15 shadow-xl backdrop-blur-md text-xs font-semibold flex items-center gap-2 transition-transform active:scale-95"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-orange-400" />
            <span>{currentTemplateLabel}</span>
          </button>
        </div>
      )}
    </div>
  )
}
