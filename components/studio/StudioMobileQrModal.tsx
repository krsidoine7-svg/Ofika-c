'use client'

import { useEffect, useMemo, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Check, Copy, ExternalLink, Smartphone, Wifi } from 'lucide-react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { TEMPLATES, type TemplateId } from '@/lib/templates/registry'
import { buildStudioPreviewPath } from '@/lib/studio/presets'

interface StudioMobileQrModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  templateId: TemplateId
  personaId: string
  realSlug: string
  primaryColor?: string
  secondaryColor?: string
  showPhoto: boolean
  showCover: boolean
  showAddToContacts: boolean
}

export function StudioMobileQrModal({
  open,
  onOpenChange,
  templateId,
  personaId,
  realSlug,
  primaryColor,
  secondaryColor,
  showPhoto,
  showCover,
  showAddToContacts,
}: StudioMobileQrModalProps) {
  const [origin, setOrigin] = useState('')
  const [customHost, setCustomHost] = useState('')
  const [includeSwitcher, setIncludeSwitcher] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin)
    }
  }, [open])

  const isLocalhost = useMemo(
    () => /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin),
    [origin]
  )

  const resolvedOrigin = useMemo(() => {
    const trimmed = customHost.trim()
    if (!trimmed) return origin || 'https://ofika.ci'
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`
    return normalized.replace(/\/+$/, '')
  }, [customHost, origin])

  const previewUrl = useMemo(() => {
    const path = buildStudioPreviewPath({
      template: templateId,
      personaId: realSlug ? undefined : personaId,
      realSlug: realSlug || undefined,
      primaryColor,
      secondaryColor,
      showPhoto,
      showCover,
      showContacts: showAddToContacts,
      showSwitcher: includeSwitcher,
    })
    return `${resolvedOrigin}${path}`
  }, [
    resolvedOrigin,
    templateId,
    personaId,
    realSlug,
    primaryColor,
    secondaryColor,
    showPhoto,
    showCover,
    showAddToContacts,
    includeSwitcher,
  ])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(previewUrl)
      setCopied(true)
      toast.success('Lien de test mobile copié')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Impossible de copier le lien')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-2rem)] sm:max-w-[440px] max-h-[90dvh] overflow-y-auto overflow-x-hidden rounded-2xl bg-white border border-neutral-200 p-5 sm:p-6 shadow-2xl">
        <DialogHeader className="space-y-1 text-left min-w-0 pr-6">
          <DialogTitle className="text-base font-bold text-neutral-950 flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-orange-500 shrink-0" />
            <span className="truncate">Tester sur votre vrai téléphone</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-neutral-500 leading-relaxed">
            Scannez ce QR code avec l&apos;appareil photo de votre iPhone ou Android pour ouvrir le design en plein écran réel.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center py-2 min-w-0 w-full">
          <div className="p-4 rounded-2xl bg-white border border-neutral-200 shadow-xs">
            <QRCodeSVG value={previewUrl} size={184} level="M" includeMargin={false} />
          </div>
          <p className="mt-2.5 w-full text-center text-[11px] font-mono text-neutral-400 break-all px-1">
            {previewUrl}
          </p>
        </div>

        <div className="space-y-3 pt-1 min-w-0 w-full">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200/90 bg-neutral-50/70 px-3.5 py-2.5 min-w-0">
            <div className="space-y-0.5 min-w-0">
              <Label htmlFor="studio-qr-switcher" className="text-xs font-semibold text-neutral-900 cursor-pointer block">
                Sélecteur rapide des {TEMPLATES.length} designs
              </Label>
              <p className="text-[11px] text-neutral-500 leading-snug">
                Ajoute une pastille discrète (masquable) pour changer de design au pouce sur mobile.
              </p>
            </div>
            <Switch
              id="studio-qr-switcher"
              checked={includeSwitcher}
              onCheckedChange={setIncludeSwitcher}
              className="shrink-0"
            />
          </div>

          {isLocalhost && (
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3 space-y-2 min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-900">
                <Wifi className="w-3.5 h-3.5 shrink-0" />
                <span>Test en local (Wi-Fi)</span>
              </div>
              <p className="text-[11px] text-amber-800/90 leading-relaxed">
                Votre téléphone ne peut pas ouvrir <code className="font-mono">localhost</code>. Indiquez l&apos;adresse IP locale de cet ordinateur (ex: <code className="font-mono">192.168.1.15:3000</code>) ou l&apos;URL Vercel :
              </p>
              <Input
                value={customHost}
                onChange={(e) => setCustomHost(e.target.value)}
                placeholder="Ex : 192.168.1.15:3000 ou https://ofika.ci"
                className="h-9 text-xs bg-white border-amber-200 w-full"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 pt-1 min-w-0">
            <Button
              type="button"
              onClick={handleCopy}
              className="h-10 rounded-xl bg-[#0f1115] hover:bg-black text-white text-xs font-semibold"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                  Copié
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 mr-1.5" />
                  Copier l&apos;URL
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => window.open(previewUrl, '_blank', 'noopener,noreferrer')}
              className="h-10 rounded-xl border-neutral-200 text-neutral-800 hover:bg-neutral-50 text-xs font-semibold"
            >
              <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
              Ouvrir l&apos;onglet
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
