'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  Columns2,
  ExternalLink,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Monitor,
  QrCode,
  SlidersHorizontal,
  Smartphone,
  Tablet,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ProfileTemplateRenderer } from '@/components/features/profiles/ProfileTemplateRenderer'
import { TEMPLATES, resolveTemplateId, type TemplateId } from '@/lib/templates/registry'
import { getTemplateColorDefaults } from '@/lib/utils/theme-colors'
import {
  STUDIO_VIEWPORTS,
  buildStudioPreviewPath,
  createStudioProfileFromPersona,
  parseStudioTemplateParam,
  type StudioProfileData,
  type StudioViewMode,
  type StudioViewport,
  type StudioViewportId,
} from '@/lib/studio/presets'
import { StudioControlSidebar } from './StudioControlSidebar'
import { StudioRealFrame } from './StudioRealFrame'
import { StudioMobileQrModal } from './StudioMobileQrModal'

export function PublicProfileStudio() {
  const searchParams = useSearchParams()

  const initialTemplate = parseStudioTemplateParam(searchParams.get('template'))
  const initialPersona = searchParams.get('persona') || 'architecte'

  const [viewMode, setViewMode] = useState<StudioViewMode>('solo')
  const [templateId, setTemplateId] = useState<TemplateId>(initialTemplate)
  const [compareTemplates, setCompareTemplates] = useState<TemplateId[]>([
    'editorial',
    'noir_luxe',
    'suisse',
  ])
  const [compareCount, setCompareCount] = useState<2 | 3>(2)
  const [viewportId, setViewportId] = useState<StudioViewportId>('iphone_15')
  const [zoomMode, setZoomMode] = useState<'fit' | 'actual'>('fit')

  const [personaId, setPersonaId] = useState<string>(initialPersona)
  const [realSlugLoaded, setRealSlugLoaded] = useState<string>('')
  const [loadingRealProfile, setLoadingRealProfile] = useState<boolean>(false)

  const [profile, setProfile] = useState<StudioProfileData>(() =>
    createStudioProfileFromPersona(initialPersona, initialTemplate)
  )

  const [showPhoto, setShowPhoto] = useState<boolean>(true)
  const [showCover, setShowCover] = useState<boolean>(true)
  const [showAddToContacts, setShowAddToContacts] = useState<boolean>(true)
  const [showBezel, setShowBezel] = useState<boolean>(true)

  const [qrModalOpen, setQrModalOpen] = useState<boolean>(false)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false)

  // Mesure du canvas central pour un auto-fit exact sans débordement
  const canvasRef = useRef<HTMLDivElement | null>(null)
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number }>({
    width: 960,
    height: 780,
  })

  useEffect(() => {
    const el = canvasRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const update = () => {
      setCanvasSize({
        width: el.clientWidth,
        height: el.clientHeight,
      })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Raccourcis clavier Flèche Gauche / Droite pour parcourir les 8 designs en mode Solo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (viewMode !== 'solo') return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return

      e.preventDefault()
      const currentIdx = TEMPLATES.findIndex((t) => t.id === templateId)
      const delta = e.key === 'ArrowRight' ? 1 : -1
      const nextIdx = (currentIdx + delta + TEMPLATES.length) % TEMPLATES.length
      setTemplateId(TEMPLATES[nextIdx].id)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [viewMode, templateId])

  const currentViewport: StudioViewport = useMemo(
    () => STUDIO_VIEWPORTS.find((v) => v.id === viewportId) || STUDIO_VIEWPORTS[2],
    [viewportId]
  )

  const handlePersonaSelect = useCallback(
    (nextPersonaId: string, alsoSwitchTemplate = false) => {
      setRealSlugLoaded('')
      setPersonaId(nextPersonaId)
      const nextProfile = createStudioProfileFromPersona(
        nextPersonaId,
        alsoSwitchTemplate ? undefined : templateId
      )
      setProfile(nextProfile)
      if (alsoSwitchTemplate) {
        setTemplateId(nextProfile.design_choice)
      }
      // Si on teste un profil minimal, garder showPhoto actif (le preset a déjà image_url vide)
      setShowPhoto(true)
      setShowCover(true)
    },
    [templateId]
  )

  const handleLoadRealProfile = useCallback(async (slug: string) => {
    setLoadingRealProfile(true)
    try {
      const res = await fetch(`/api/studio/profile?slug=${encodeURIComponent(slug)}`)
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.profile) {
        throw new Error(json.error || 'Profil public introuvable.')
      }
      const loaded: StudioProfileData = {
        ...json.profile,
        design_choice: resolveTemplateId(json.profile.design_choice),
      }
      setProfile(loaded)
      setRealSlugLoaded(slug)
      setTemplateId(loaded.design_choice)
      setShowPhoto(true)
      setShowCover(true)
      toast.success(`Profil @${slug} chargé en lecture seule`)
    } catch (err: any) {
      toast.error(err?.message || 'Impossible de charger ce profil')
    } finally {
      setLoadingRealProfile(false)
    }
  }, [])

  const handleClearRealProfile = useCallback(() => {
    setRealSlugLoaded('')
    setProfile(createStudioProfileFromPersona(personaId, templateId))
    toast.info('Retour aux profils de démonstration')
  }, [personaId, templateId])

  // Ouvre la page /studio/preview en 100% condition réelle dans un nouvel onglet
  const openFullscreenPreview = useCallback(
    (targetTemplate: TemplateId) => {
      const draftKey = 'live'
      try {
        window.localStorage.setItem(
          `ofika_studio_draft_${draftKey}`,
          JSON.stringify({
            templateId: targetTemplate,
            profile,
            showPhoto,
            showCover,
            showAddToContacts,
          })
        )
      } catch {
        // Repli silencieux sur les paramètres URL si localStorage indisponible
      }

      const path = buildStudioPreviewPath({
        template: targetTemplate,
        personaId: realSlugLoaded ? undefined : personaId,
        realSlug: realSlugLoaded || undefined,
        primaryColor: profile.theme_settings?.primary_color,
        secondaryColor: profile.theme_settings?.secondary_color,
        showPhoto,
        showCover,
        showContacts: showAddToContacts,
        showSwitcher: true,
        draftKey,
      })
      window.open(path, '_blank', 'noopener,noreferrer')
    },
    [profile, realSlugLoaded, personaId, showPhoto, showCover, showAddToContacts]
  )

  const handleCopyShareUrl = useCallback(async () => {
    if (typeof window === 'undefined') return
    const path = buildStudioPreviewPath({
      template: templateId,
      personaId: realSlugLoaded ? undefined : personaId,
      realSlug: realSlugLoaded || undefined,
      primaryColor: profile.theme_settings?.primary_color,
      secondaryColor: profile.theme_settings?.secondary_color,
      showPhoto,
      showCover,
      showContacts: showAddToContacts,
      showSwitcher: true,
    })
    const url = `${window.location.origin}${path}`
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Lien direct de test condition réelle copié')
    } catch {
      toast.error('Impossible de copier le lien')
    }
  }, [
    templateId,
    realSlugLoaded,
    personaId,
    profile.theme_settings?.primary_color,
    profile.theme_settings?.secondary_color,
    showPhoto,
    showCover,
    showAddToContacts,
  ])

  // Calcul du facteur d'échelle optimal pour Solo et Comparaison
  const computeScaleFor = useCallback(
    (vp: StudioViewport, columns: number) => {
      if (zoomMode === 'actual') return 1
      const padX = columns > 1 ? 64 + (columns - 1) * 28 : 64
      const padY = 128
      const bezelW = showBezel ? (vp.category === 'desktop' ? 4 : 28) : 0
      const bezelH = showBezel ? (vp.category === 'desktop' ? 38 : 28) : 0
      const availableW = Math.max(280, (canvasSize.width - padX) / columns)
      const availableH = Math.max(420, canvasSize.height - padY)
      const scaleW = availableW / (vp.width + bezelW)
      const scaleH = availableH / (vp.height + bezelH)
      return Math.max(0.45, Math.min(1, Number(Math.min(scaleW, scaleH).toFixed(3))))
    },
    [zoomMode, showBezel, canvasSize.width, canvasSize.height]
  )

  const activeCompareSlots = useMemo(
    () => compareTemplates.slice(0, compareCount),
    [compareTemplates, compareCount]
  )

  const compareViewport: StudioViewport = useMemo(() => {
    // En comparaison côte-à-côte, si Desktop est choisi on garde mobile 390px ou le viewport mobile actif
    if (currentViewport.category === 'desktop') {
      return STUDIO_VIEWPORTS.find((v) => v.id === 'iphone_15') || STUDIO_VIEWPORTS[2]
    }
    return currentViewport
  }, [currentViewport])

  const effectivePreviewProfile = useMemo(
    () => ({
      ...profile,
      image_url: showPhoto ? profile.image_url : '',
      cover_image_url: showCover ? profile.cover_image_url : '',
    }),
    [profile, showPhoto, showCover]
  )

  const sidebarContent = (
    <StudioControlSidebar
      templateId={templateId}
      onTemplateChange={(id) => {
        setTemplateId(id)
        if (viewMode === 'gallery') setViewMode('solo')
      }}
      personaId={personaId}
      onPersonaSelect={handlePersonaSelect}
      realSlugLoaded={realSlugLoaded}
      onLoadRealProfile={handleLoadRealProfile}
      onClearRealProfile={handleClearRealProfile}
      loadingRealProfile={loadingRealProfile}
      profile={profile}
      onProfileChange={setProfile}
      showPhoto={showPhoto}
      onShowPhotoChange={setShowPhoto}
      showCover={showCover}
      onShowCoverChange={setShowCover}
      showAddToContacts={showAddToContacts}
      onShowAddToContactsChange={setShowAddToContacts}
      showBezel={showBezel}
      onShowBezelChange={setShowBezel}
      onQuickViewport={(vp) => {
        setViewportId(vp)
        setViewMode('solo')
        setMobileDrawerOpen(false)
      }}
      onSwitchToGallery={() => {
        setViewMode('gallery')
        setMobileDrawerOpen(false)
      }}
      onCopyShareUrl={handleCopyShareUrl}
    />
  )

  return (
    <div className="h-[100dvh] w-full bg-[#f5f6f8] text-neutral-950 flex flex-col overflow-hidden">
      {/* ================================================================= */}
      {/* BARRE SUPÉRIEURE DU STUDIO (56px)                                 */}
      {/* ================================================================= */}
      <header className="h-14 bg-white border-b border-neutral-200/90 px-3 sm:px-4 flex items-center justify-between gap-2 shrink-0 z-30">
        {/* Identité Studio */}
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/"
            className="w-8 h-8 rounded-lg bg-white border border-neutral-200 p-1.5 flex items-center justify-center shrink-0 hover:border-orange-300 transition-colors"
            title="Retour à l'accueil Ofika"
          >
            <svg className="w-full h-full" viewBox="0 0 344.19 347" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path fill="#f97316" d="m171.53,210.3c18.45-.4,33.06,14.47,35.37,35.99,3.63,33.84,6.13,36.76,39.2,43.6,15.85,3.28,28.36,10.81,27.96,28.65-.34,15.3-8.3,27.53-25,28.39-17.96.93-27.86-8.99-31.68-27.08-6.7-31.7-14.18-37.22-45.56-37.28-30.74-.07-38.03,5.7-45.29,37.21-4.01,17.42-13.7,28.27-31.97,27.06-15.25-1.01-23.5-11.31-24.12-26.41-.8-19.2,10.84-29.18,28.17-30.37,26.21-1.8,35.43-16.65,37.79-40.93,2.5-25.76,15.17-38.4,35.16-38.84Z"/>
              <path fill="#f97316" d="m315.27,69.66c15.82,2.09,27.1,9.65,28.49,25.92,1.49,17.46-9.59,27.39-24.91,31.78-35.39,10.15-48.44,35.46-35.83,71.17,4.3,12.18,12.92,19.25,25.7,20.01,9.58.57,18.08,2.92,25.28,9.61,8.71,8.1,12.57,17.79,8.66,29.33-3.8,11.22-12.19,18.02-23.77,19.44-11.82,1.45-21.11-3.89-26.82-14.31-2.53-4.62-3.78-10.1-4.88-15.35-6.44-30.91-11.39-35.54-42.24-38.73-22.53-2.33-35.85-15.15-35.99-34.64-.15-20.49,13.82-34.73,37.22-35.34,23.89-.63,37.54-11.29,40.16-35.56,1.96-18.1,9.89-30.76,28.92-33.34Z"/>
              <path fill="#f97316" d="m0,246.93c2.03-17.01,13.36-25.17,30.31-28.05,25.82-4.39,34.21-15.98,33.97-45.71-.24-29.84-8.12-40.03-34.88-44.91C12.57,125.18.2,117.06.4,98.14c.17-16.18,9.49-26.71,25.48-27.61,18.39-1.04,29.02,10.48,30.66,27.98,2.71,28.91,17.83,39.85,45.7,40.36,19.9.36,33.61,17.14,32.38,35.3-1.4,20.65-12.49,32.33-33.42,34.53-34.79,3.67-36.73,5.46-44.63,40.82-3.87,17.34-13.15,28.74-31.49,27.2-15.96-1.34-23.95-12.35-25.07-29.79Z"/>
              <path fill="#f97316" d="m175.22,136.35c-21.57.7-36.87-12.44-38.89-36.85-2.23-27.02-13.33-40.92-40.98-43.03-16.37-1.25-26.33-12.68-24.86-30.58,1.24-15.12,9.77-24.94,24.97-25.59,17.05-.74,26.62,9.31,30.72,25.72,9.04,36.12,37.33,49.61,71.39,35.03,16.41-7.03,17.63-21.67,20.72-36.25C221.54,9.51,231.31.15,247.42,0c14.59-.14,22.45,9.06,25.82,22.28,3.91,15.31-2.86,29.54-16.61,31.1-36.6,4.14-51.52,22.87-52.85,59.25-.52,14.14-14.94,22.72-28.56,23.72Z"/>
            </svg>
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold tracking-tight text-neutral-950 truncate">
                Studio Profils Publics
              </h1>
              <span className="hidden xl:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-neutral-100 text-neutral-600 border border-neutral-200/80">
                Condition réelle · {TEMPLATES.length} designs
              </span>
            </div>
          </div>
        </div>

        {/* Sélecteur de Mode (Centre) */}
        <div className="flex items-center bg-neutral-100 p-1 rounded-xl border border-neutral-200/60">
          {[
            { id: 'solo' as const, label: 'Condition réelle', Icon: Smartphone },
            { id: 'compare' as const, label: 'Comparer', Icon: Columns2 },
            { id: 'gallery' as const, label: `Galerie ${TEMPLATES.length}`, Icon: LayoutGrid },
          ].map(({ id, label, Icon }) => {
            const active = viewMode === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setViewMode(id)}
                className={`h-8 px-2.5 sm:px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  active
                    ? 'bg-[#0f1115] text-white shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-950'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            )
          })}
        </div>

        {/* Sélecteur d'Appareil + Actions (Droite) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {viewMode !== 'gallery' && (
            <div className="hidden md:flex items-center gap-1 bg-neutral-100 p-1 rounded-xl border border-neutral-200/60">
              {STUDIO_VIEWPORTS.filter((v) =>
                viewMode === 'compare' ? v.category !== 'desktop' : true
              ).map((vp) => {
                const active = (viewMode === 'compare' ? compareViewport.id : viewportId) === vp.id
                const Icon =
                  vp.category === 'desktop'
                    ? Monitor
                    : vp.category === 'tablet'
                      ? Tablet
                      : Smartphone
                return (
                  <button
                    key={vp.id}
                    type="button"
                    onClick={() => setViewportId(vp.id)}
                    title={`${vp.label} (${vp.width}×${vp.height}) — ${vp.note}`}
                    className={`h-7 px-2 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                      active
                        ? 'bg-white text-neutral-950 shadow-xs'
                        : 'text-neutral-500 hover:text-neutral-900'
                    }`}
                  >
                    <Icon className="w-3 h-3 shrink-0" />
                    <span className="hidden 2xl:inline">{vp.shortLabel}</span>
                  </button>
                )
              })}
            </div>
          )}

          {viewMode !== 'gallery' && (
            <button
              type="button"
              onClick={() => setZoomMode((m) => (m === 'fit' ? 'actual' : 'fit'))}
              title={zoomMode === 'fit' ? 'Passer en taille réelle 1:1 (100%)' : 'Ajuster à la fenêtre'}
              className="hidden lg:inline-flex items-center gap-1 h-9 px-2.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-700"
            >
              {zoomMode === 'fit' ? (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-neutral-500" />
                  <span>Ajusté</span>
                </>
              ) : (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-orange-500" />
                  <span>100%</span>
                </>
              )}
            </button>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={() => setQrModalOpen(true)}
            className="h-9 px-2.5 sm:px-3 rounded-xl border-neutral-200 text-neutral-800 hover:bg-neutral-50 text-xs font-semibold"
          >
            <QrCode className="w-3.5 h-3.5 sm:mr-1.5 text-orange-500" />
            <span className="hidden sm:inline">QR Mobile</span>
          </Button>

          <Button
            type="button"
            onClick={() => openFullscreenPreview(templateId)}
            className="h-9 px-2.5 sm:px-3.5 rounded-xl bg-[#0f1115] hover:bg-black text-white text-xs font-semibold"
          >
            <ExternalLink className="w-3.5 h-3.5 sm:mr-1.5" />
            <span className="hidden sm:inline">Plein écran</span>
          </Button>

          {/* Bouton tiroir contrôles sur mobile / tablette */}
          <Button
            type="button"
            variant="outline"
            onClick={() => setMobileDrawerOpen(true)}
            className="lg:hidden h-9 w-9 p-0 rounded-xl border-neutral-200"
            aria-label="Ouvrir les réglages du studio"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* ================================================================= */}
      {/* CORPS PRINCIPAL : SIDEBAR CONTRÔLES + SCÈNE DE RENDU              */}
      {/* ================================================================= */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Panneau gauche Desktop */}
        <aside className="hidden lg:flex w-[348px] xl:w-[368px] shrink-0 border-r border-neutral-200/90 bg-white flex-col min-h-0">
          {sidebarContent}
        </aside>

        {/* Tiroir mobile / tablette */}
        {mobileDrawerOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
              onClick={() => setMobileDrawerOpen(false)}
            />
            <div className="relative z-10 w-[88vw] max-w-[360px] h-full bg-white shadow-2xl flex flex-col">
              <div className="h-12 px-4 border-b border-neutral-100 flex items-center justify-between shrink-0">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                  Réglages du Studio
                </span>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-500"
                  aria-label="Fermer les réglages"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0">{sidebarContent}</div>
            </div>
          </div>
        )}

        {/* Scène centrale */}
        <main
          ref={canvasRef}
          className="flex-1 min-w-0 min-h-0 overflow-auto relative bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] [background-size:20px_20px] bg-[#f5f6f8]"
        >
          {/* MODE 1 : SOLO CONDITION RÉELLE */}
          {viewMode === 'solo' && (
            <div className="min-h-full w-full flex flex-col items-center justify-between px-4 sm:px-6 py-5 gap-5">
              {/* Barre mobile rapide pour choisir l'appareil */}
              <div className="flex md:hidden items-center gap-2 w-full max-w-sm">
                <Select
                  value={viewportId}
                  onValueChange={(val) => setViewportId(val as StudioViewportId)}
                >
                  <SelectTrigger className="h-9 text-xs bg-white border-neutral-200 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STUDIO_VIEWPORTS.map((vp) => (
                      <SelectItem key={vp.id} value={vp.id} className="text-xs">
                        {vp.label} ({vp.width}×{vp.height})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex-1 flex items-center justify-center w-full">
                <StudioRealFrame
                  templateId={templateId}
                  profile={profile}
                  viewport={currentViewport}
                  showPhoto={showPhoto}
                  showCover={showCover}
                  showAddToContacts={showAddToContacts}
                  showBezel={showBezel}
                  scale={computeScaleFor(currentViewport, 1)}
                  label={`${TEMPLATES.find((t) => t.id === templateId)?.label || 'Éditorial'} — ${currentViewport.label}`}
                  onOpenFullscreen={openFullscreenPreview}
                />
              </div>

              {/* Ruban rapide des 8 designs en bas de scène */}
              <div className="w-full max-w-3xl bg-white/95 backdrop-blur-md border border-neutral-200/90 rounded-2xl p-1.5 shadow-sm flex items-center gap-1 overflow-x-auto [scrollbar-width:none]">
                {TEMPLATES.map((tpl) => {
                  const active = tpl.id === templateId
                  const def = getTemplateColorDefaults(tpl.id)
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setTemplateId(tpl.id)}
                      className={`shrink-0 h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        active
                          ? 'bg-[#0f1115] text-white shadow-xs'
                          : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: def.secondary }}
                      />
                      <span>{tpl.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* MODE 2 : COMPARAISON CÔTE-À-CÔTE (2 OU 3 DESIGNS SYNCHRONISÉS) */}
          {viewMode === 'compare' && (
            <div className="min-h-full w-full flex flex-col px-4 sm:px-6 py-5 gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white/95 backdrop-blur-md border border-neutral-200/90 rounded-2xl px-4 py-2.5 shadow-xs">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-neutral-900">
                    Comparaison synchronisée
                  </span>
                  <span className="text-[11px] text-neutral-500">
                    Mêmes données, mêmes couleurs, même résolution ({compareViewport.width}×
                    {compareViewport.height})
                  </span>
                </div>
                <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-xl">
                  {([2, 3] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setCompareCount(n)}
                      className={`h-7 px-3 rounded-lg text-xs font-semibold transition-colors ${
                        compareCount === n
                          ? 'bg-[#0f1115] text-white'
                          : 'text-neutral-600 hover:text-neutral-950'
                      }`}
                    >
                      {n} écrans
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 flex flex-wrap xl:flex-nowrap items-start justify-center gap-6 pb-6">
                {activeCompareSlots.map((slotTemplate, slotIndex) => (
                  <div key={slotIndex} className="flex flex-col items-center gap-2.5">
                    <div className="w-[240px]">
                      <Select
                        value={slotTemplate}
                        onValueChange={(val) => {
                          setCompareTemplates((prev) => {
                            const next = [...prev]
                            next[slotIndex] = val as TemplateId
                            return next
                          })
                        }}
                      >
                        <SelectTrigger className="h-9 text-xs font-semibold bg-white border-neutral-200 rounded-xl shadow-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {TEMPLATES.map((tpl) => (
                            <SelectItem key={tpl.id} value={tpl.id} className="text-xs">
                              {tpl.label} — {tpl.audience}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <StudioRealFrame
                      templateId={slotTemplate}
                      profile={profile}
                      viewport={compareViewport}
                      showPhoto={showPhoto}
                      showCover={showCover}
                      showAddToContacts={showAddToContacts}
                      showBezel={showBezel}
                      scale={computeScaleFor(compareViewport, compareCount)}
                      label={TEMPLATES.find((t) => t.id === slotTemplate)?.label}
                      onOpenFullscreen={openFullscreenPreview}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODE 3 : GALERIE MUR DES 8 DESIGNS EN DIRECT */}
          {viewMode === 'gallery' && (
            <div className="p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-neutral-200/90 rounded-2xl px-4 py-3 shadow-xs">
                <div>
                  <h2 className="text-sm font-bold text-neutral-950">
                    Mur comparatif des {TEMPLATES.length} designs publics
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Chaque carte affiche vos données en direct à l&apos;échelle 390px. Cliquez sur un design pour l&apos;ouvrir en condition réelle.
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-neutral-500 bg-neutral-100 px-2.5 py-1 rounded-lg">
                  {profile.name || 'Profil'} · {TEMPLATES.length}/{TEMPLATES.length} actifs
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 pb-10">
                {TEMPLATES.map((tpl) => {
                  const isCurrent = tpl.id === templateId
                  const def = getTemplateColorDefaults(tpl.id)
                  // Échelle exacte : largeur de conception 390px rendue dans 273px (scale 0.70)
                  const previewW = 273
                  const previewH = 540
                  const galleryScale = previewW / 390
                  return (
                    <div
                      key={tpl.id}
                      className={`group bg-white rounded-3xl border p-3.5 flex flex-col gap-3 transition-all ${
                        isCurrent
                          ? 'border-[#0f1115] ring-2 ring-[#0f1115]/10 shadow-md'
                          : 'border-neutral-200/90 hover:border-neutral-300 shadow-xs'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm font-bold text-neutral-950 truncate">
                              {tpl.label}
                            </h3>
                            <span className="flex items-center -space-x-1 shrink-0">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-black/15"
                                style={{ backgroundColor: def.primary }}
                              />
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-black/15"
                                style={{ backgroundColor: def.secondary }}
                              />
                            </span>
                          </div>
                          <p className="text-[11px] text-neutral-500 truncate mt-0.5">
                            {tpl.audience}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openFullscreenPreview(tpl.id)}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-950 hover:bg-neutral-100 transition-colors shrink-0"
                          title={`Ouvrir ${tpl.label} en plein écran`}
                          aria-label={`Ouvrir ${tpl.label} en plein écran`}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Aperçu scrollable fidèle à la largeur de conception 390px */}
                      <div
                        className="relative mx-auto rounded-[24px] overflow-hidden border border-neutral-200 bg-neutral-100 shadow-inner"
                        style={{ width: previewW, height: previewH }}
                      >
                        <div
                          className="origin-top-left overflow-y-auto overflow-x-hidden custom-scrollbar"
                          style={{
                            width: 390,
                            height: Math.round(previewH / galleryScale),
                            transform: `scale(${galleryScale})`,
                          }}
                        >
                          <ProfileTemplateRenderer
                            profile={{ ...effectivePreviewProfile, design_choice: tpl.id }}
                            designId={tpl.id}
                            isPreview
                            showAddToContacts={showAddToContacts}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                        <Button
                          type="button"
                          onClick={() => {
                            setTemplateId(tpl.id)
                            setViewMode('solo')
                          }}
                          className="h-8 rounded-xl bg-[#0f1115] hover:bg-black text-white text-xs font-semibold"
                        >
                          Inspecter
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => openFullscreenPreview(tpl.id)}
                          className="h-8 rounded-xl border-neutral-200 text-neutral-700 hover:bg-neutral-50 text-xs font-semibold"
                        >
                          Plein écran
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modale QR Code test sur vrai smartphone */}
      <StudioMobileQrModal
        open={qrModalOpen}
        onOpenChange={setQrModalOpen}
        templateId={templateId}
        personaId={personaId}
        realSlug={realSlugLoaded}
        primaryColor={profile.theme_settings?.primary_color}
        secondaryColor={profile.theme_settings?.secondary_color}
        showPhoto={showPhoto}
        showCover={showCover}
        showAddToContacts={showAddToContacts}
      />
    </div>
  )
}
