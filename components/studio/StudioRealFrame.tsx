'use client'

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { ExternalLink, RefreshCw, Signal, Wifi } from 'lucide-react'
import type { TemplateId } from '@/lib/templates/registry'
import {
  buildStudioPreviewPath,
  type StudioProfileData,
  type StudioViewport,
} from '@/lib/studio/presets'
import type { StudioSyncPayload } from './StudioPreviewClient'

interface StudioRealFrameProps {
  templateId: TemplateId
  profile: StudioProfileData
  viewport: StudioViewport
  showPhoto: boolean
  showCover: boolean
  showAddToContacts: boolean
  showBezel: boolean
  scale?: number
  label?: string
  onOpenFullscreen?: (templateId: TemplateId) => void
}

/**
 * Cadre de rendu en condition réelle basé sur un vrai <iframe> pointant vers /studio/preview.
 * - Vraies media queries CSS (min-[360px], min-[520px]), vrai 100dvh, vrai sticky bottom-0,
 *   vraies unités cqw et vrai défilement natif.
 * - Synchronisation instantanée via postMessage (same-origin) sans aucun rechargement.
 */
export function StudioRealFrame({
  templateId,
  profile,
  viewport,
  showPhoto,
  showCover,
  showAddToContacts,
  showBezel,
  scale = 1,
  label,
  onOpenFullscreen,
}: StudioRealFrameProps) {
  const reactId = useId()
  const channelId = useMemo(
    () => `studio-${reactId.replace(/[^a-zA-Z0-9]/g, '')}`,
    [reactId]
  )
  const iframeRef = useRef<HTMLIFrameElement | null>(null)
  const [iframeReady, setIframeReady] = useState(false)
  const [reloadNonce, setReloadNonce] = useState(0)

  const initialTemplateRef = useRef(templateId)

  // URL initiale fixe par instance (les mises à jour passent par postMessage sans recharger)
  const initialSrc = useMemo(() => {
    const base = buildStudioPreviewPath({
      template: initialTemplateRef.current,
      embedded: true,
    })
    return `${base}&channel=${encodeURIComponent(channelId)}&r=${reloadNonce}`
  }, [channelId, reloadNonce])

  const pushStateToIframe = useCallback(() => {
    const win = iframeRef.current?.contentWindow
    if (!win || typeof window === 'undefined') return
    const payload: StudioSyncPayload = {
      type: 'OFIKA_STUDIO_SYNC',
      channelId,
      templateId,
      profile,
      showPhoto,
      showCover,
      showAddToContacts,
    }
    win.postMessage(payload, window.location.origin)
  }, [channelId, templateId, profile, showPhoto, showCover, showAddToContacts])

  // Écouter le signal READY de l'iframe puis pousser l'état courant
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return
      if (
        event.data &&
        event.data.type === 'OFIKA_STUDIO_READY' &&
        event.data.channelId === channelId
      ) {
        setIframeReady(true)
        pushStateToIframe()
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [channelId, pushStateToIframe])

  // Synchroniser instantanément à chaque changement de props
  useEffect(() => {
    if (iframeReady) {
      pushStateToIframe()
    }
  }, [iframeReady, pushStateToIframe])

  const isMobileBezel = showBezel && viewport.category === 'mobile'
  const isTabletBezel = showBezel && viewport.category === 'tablet'
  const isDesktopChrome = showBezel && viewport.category === 'desktop'

  const bezelPadding = isMobileBezel ? 12 : isTabletBezel ? 14 : isDesktopChrome ? 2 : 0
  const desktopBarHeight = isDesktopChrome ? 34 : 0
  const outerWidth = viewport.width + bezelPadding * 2
  const outerHeight = viewport.height + bezelPadding * 2 + desktopBarHeight

  const scaledWidth = Math.round(outerWidth * scale)
  const scaledHeight = Math.round(outerHeight * scale)

  return (
    <div className="flex flex-col items-center gap-2.5 shrink-0">
      {/* Mini barre d'info au-dessus de l'appareil */}
      <div className="w-full flex items-center justify-between gap-2 px-1" style={{ maxWidth: scaledWidth }}>
        <div className="flex items-center gap-2 min-w-0">
          {label && (
            <span className="text-xs font-semibold text-neutral-900 truncate">{label}</span>
          )}
          <span className="text-[11px] font-mono tabular-nums text-neutral-500 bg-neutral-100 border border-neutral-200/80 px-1.5 py-0.5 rounded-md shrink-0">
            {viewport.width}×{viewport.height}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              setIframeReady(false)
              setReloadNonce((n) => n + 1)
            }}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
            title="Recharger le rendu"
            aria-label="Recharger le rendu"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          {onOpenFullscreen && (
            <button
              type="button"
              onClick={() => onOpenFullscreen(templateId)}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
              title="Ouvrir en page réelle plein écran"
              aria-label="Ouvrir en page réelle plein écran"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Enveloppe dimensionnée après mise à l'échelle pour un layout sans débordement */}
      <div
        className="relative shrink-0"
        style={{
          width: scaledWidth,
          height: scaledHeight,
        }}
      >
        <div
          className="origin-top-left"
          style={{
            width: outerWidth,
            height: outerHeight,
            transform: `scale(${scale})`,
          }}
        >
          {isMobileBezel ? (
            <div className="relative w-full h-full rounded-[50px] bg-[#141518] p-[12px] shadow-[0_30px_70px_-20px_rgba(15,17,21,0.45)] ring-1 ring-black/20">
              {/* Boutons physiques subtils */}
              <div className="absolute -left-[3px] top-[115px] w-[3px] h-[30px] bg-[#2a2c32] rounded-l-sm" />
              <div className="absolute -left-[3px] top-[160px] w-[3px] h-[52px] bg-[#2a2c32] rounded-l-sm" />
              <div className="absolute -right-[3px] top-[170px] w-[3px] h-[72px] bg-[#2a2c32] rounded-r-sm" />

              {/* Écran interne exact */}
              <div className="relative w-full h-full rounded-[38px] overflow-hidden bg-white">
                {/* Dynamic Island flottante non-bloquante */}
                <div className="pointer-events-none select-none absolute top-2.5 inset-x-0 z-20 flex items-center justify-between px-6">
                  <span className="text-[11px] font-semibold tracking-tight px-1.5 py-0.5 rounded-full bg-black/35 text-white backdrop-blur-md">
                    9:41
                  </span>
                  <div className="w-[96px] h-[24px] rounded-full bg-black shadow-md flex items-center justify-end pr-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#1a1d26] ring-1 ring-white/10" />
                  </div>
                  <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-black/35 text-white backdrop-blur-md">
                    <Signal className="w-3 h-3" />
                    <Wifi className="w-3 h-3" />
                  </div>
                </div>

                <iframe
                  ref={iframeRef}
                  src={initialSrc}
                  title={`Rendu condition réelle — ${label || templateId}`}
                  className="w-full h-full border-0 bg-white block"
                  onLoad={pushStateToIframe}
                />

                {/* Barre d'accueil iOS */}
                <div className="pointer-events-none absolute bottom-1.5 inset-x-0 flex justify-center z-20">
                  <div className="w-28 h-1 rounded-full bg-black/30 backdrop-blur-sm" />
                </div>
              </div>
            </div>
          ) : isTabletBezel ? (
            <div className="relative w-full h-full rounded-[28px] bg-[#141518] p-[14px] shadow-[0_30px_70px_-20px_rgba(15,17,21,0.35)] ring-1 ring-black/15">
              <div className="w-full h-full rounded-[16px] overflow-hidden bg-white">
                <iframe
                  ref={iframeRef}
                  src={initialSrc}
                  title={`Rendu tablette — ${label || templateId}`}
                  className="w-full h-full border-0 bg-white block"
                  onLoad={pushStateToIframe}
                />
              </div>
            </div>
          ) : isDesktopChrome ? (
            <div className="relative w-full h-full rounded-2xl bg-white border-2 border-neutral-200 shadow-[0_24px_60px_-20px_rgba(15,17,21,0.22)] overflow-hidden flex flex-col">
              <div className="h-[34px] bg-neutral-100 border-b border-neutral-200 px-3 flex items-center gap-3 shrink-0">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                </div>
                <div className="flex-1 max-w-md mx-auto h-5 rounded-md bg-white border border-neutral-200/80 px-2.5 flex items-center justify-center text-[11px] font-mono text-neutral-500 truncate">
                  ofika.ci/{profile.custom_url || profile.username || 'profil'}
                </div>
              </div>
              <iframe
                ref={iframeRef}
                src={initialSrc}
                title={`Rendu ordinateur — ${label || templateId}`}
                className="w-full flex-1 border-0 bg-white block"
                onLoad={pushStateToIframe}
              />
            </div>
          ) : (
            <div className="w-full h-full rounded-xl overflow-hidden border border-neutral-200 shadow-lg bg-white">
              <iframe
                ref={iframeRef}
                src={initialSrc}
                title={`Rendu brut — ${label || templateId}`}
                className="w-full h-full border-0 bg-white block"
                onLoad={pushStateToIframe}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
