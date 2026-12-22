'use client'

import { useState, type ChangeEvent } from 'react'
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Copy,
  Image as ImageIcon,
  Link2,
  Loader2,
  Palette,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  UserRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TEMPLATES, type TemplateId } from '@/lib/templates/registry'
import {
  getTemplateColorDefaults,
  getThemeColors,
  readableTextOn,
  safeHex,
} from '@/lib/utils/theme-colors'
import {
  STUDIO_PERSONAS,
  TEMPLATE_CURATED_PALETTES,
  computeContrastRatio,
  getContrastLevel,
  sanitizePublicSlug,
  sanitizeStudioImageUrl,
  type StudioCustomLink,
  type StudioCustomLinkType,
  type StudioProfileData,
  type StudioSocialPlatform,
  type StudioViewportId,
} from '@/lib/studio/presets'

interface StudioControlSidebarProps {
  templateId: TemplateId
  onTemplateChange: (id: TemplateId) => void
  personaId: string
  onPersonaSelect: (personaId: string, alsoSwitchTemplate?: boolean) => void
  realSlugLoaded: string
  onLoadRealProfile: (slug: string) => Promise<void>
  onClearRealProfile: () => void
  loadingRealProfile: boolean
  profile: StudioProfileData
  onProfileChange: (next: StudioProfileData) => void
  showPhoto: boolean
  onShowPhotoChange: (v: boolean) => void
  showCover: boolean
  onShowCoverChange: (v: boolean) => void
  showAddToContacts: boolean
  onShowAddToContactsChange: (v: boolean) => void
  showBezel: boolean
  onShowBezelChange: (v: boolean) => void
  onQuickViewport: (vp: StudioViewportId) => void
  onSwitchToGallery: () => void
  onCopyShareUrl: () => void
}

const LINK_TYPE_OPTIONS: { value: StudioCustomLinkType; label: string }[] = [
  { value: 'appointment', label: 'Rendez-vous' },
  { value: 'shop', label: 'Boutique' },
  { value: 'portfolio', label: 'Portfolio' },
  { value: 'website', label: 'Site web' },
  { value: 'contact', label: 'Contact' },
  { value: 'other', label: 'Autre lien' },
]

const SOCIAL_PLATFORMS: { id: StudioSocialPlatform; label: string; placeholder: string }[] = [
  { id: 'whatsapp', label: 'WhatsApp', placeholder: 'https://wa.me/2250708091011' },
  { id: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/votrecompte' },
  { id: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/votreprofil' },
  { id: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@votrecompte' },
  { id: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@votrechaine' },
  { id: 'twitter', label: 'X (Twitter)', placeholder: 'https://x.com/votrecompte' },
  { id: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/votrepage' },
  { id: 'github', label: 'GitHub', placeholder: 'https://github.com/votrecompte' },
]

export function StudioControlSidebar({
  templateId,
  onTemplateChange,
  personaId,
  onPersonaSelect,
  realSlugLoaded,
  onLoadRealProfile,
  onClearRealProfile,
  loadingRealProfile,
  profile,
  onProfileChange,
  showPhoto,
  onShowPhotoChange,
  showCover,
  onShowCoverChange,
  showAddToContacts,
  onShowAddToContactsChange,
  showBezel,
  onShowBezelChange,
  onQuickViewport,
  onSwitchToGallery,
  onCopyShareUrl,
}: StudioControlSidebarProps) {
  const [slugInput, setSlugInput] = useState(realSlugLoaded)
  const [newLinkTitle, setNewLinkTitle] = useState('')
  const [newLinkUrl, setNewLinkUrl] = useState('')
  const [newLinkDesc, setNewLinkDesc] = useState('')
  const [newLinkType, setNewLinkType] = useState<StudioCustomLinkType>('website')

  const defaults = getTemplateColorDefaults(templateId)
  const effectiveTheme = getThemeColors(profile, {
    bg: defaults.primary,
    accent: defaults.secondary,
  })
  const curatedPalettes = TEMPLATE_CURATED_PALETTES[templateId] || []
  const hasCustomColors = Boolean(
    profile.theme_settings?.primary_color || profile.theme_settings?.secondary_color
  )

  // Audit WCAG en direct
  const bgContrast = computeContrastRatio(effectiveTheme.bg, effectiveTheme.onBg)
  const bgLevel = getContrastLevel(bgContrast)
  const accentContrast = computeContrastRatio(effectiveTheme.accent, effectiveTheme.onAccent)
  const accentLevel = getContrastLevel(accentContrast)

  const updateField = <K extends keyof StudioProfileData>(key: K, value: StudioProfileData[K]) => {
    const next: StudioProfileData = { ...profile, [key]: value }
    if (key === 'name' && typeof value === 'string') {
      next.full_name = value
      next.profile_name = value
    }
    onProfileChange(next)
  }

  const updateColor = (key: 'primary_color' | 'secondary_color', hex: string) => {
    const clean = safeHex(hex, '')
    if (!clean) return
    onProfileChange({
      ...profile,
      theme_settings: {
        ...profile.theme_settings,
        [key]: clean,
      },
    })
  }

  const applyPalette = (primary: string, secondary: string) => {
    onProfileChange({
      ...profile,
      theme_settings: {
        primary_color: primary,
        secondary_color: secondary,
      },
    })
  }

  const resetColors = () => {
    onProfileChange({
      ...profile,
      theme_settings: {},
    })
  }

  const handleLocalImageUpload = (
    e: ChangeEvent<HTMLInputElement>,
    field: 'image_url' | 'cover_image_url'
  ) => {
    const file = e.target.files?.[0]
    if (!file) return
    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/avif']
    if (!allowedTypes.includes(file.type)) {
      toast.error('Format non supporté. Utilisez PNG, JPG ou WebP.')
      return
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error('Image trop lourde (3 Mo maximum pour le studio).')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const safe = sanitizeStudioImageUrl(reader.result)
        if (safe) {
          updateField(field, safe)
          if (field === 'image_url') onShowPhotoChange(true)
          if (field === 'cover_image_url') onShowCoverChange(true)
          toast.success('Image appliquée dans le studio')
        }
      }
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleAddCustomLink = () => {
    const title = newLinkTitle.trim()
    const rawUrl = newLinkUrl.trim() || 'https://ofika.ci'
    if (!title) {
      toast.error('Indiquez un titre pour le lien.')
      return
    }
    const safeUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`
    const nextLinks: StudioCustomLink[] = [
      ...profile.custom_links,
      {
        title,
        url: safeUrl,
        description: newLinkDesc.trim() || undefined,
        type: newLinkType,
        is_active: true,
      },
    ]
    updateField('custom_links', nextLinks)
    setNewLinkTitle('')
    setNewLinkUrl('')
    setNewLinkDesc('')
  }

  const moveCustomLink = (index: number, delta: -1 | 1) => {
    const target = index + delta
    if (target < 0 || target >= profile.custom_links.length) return
    const next = [...profile.custom_links]
    const [item] = next.splice(index, 1)
    next.splice(target, 0, item)
    updateField('custom_links', next)
  }

  const removeCustomLink = (index: number) => {
    updateField(
      'custom_links',
      profile.custom_links.filter((_, i) => i !== index)
    )
  }

  const toggleSocial = (platform: StudioSocialPlatform, placeholder: string) => {
    const exists = profile.social_links.some((s) => s.platform === platform)
    if (exists) {
      updateField(
        'social_links',
        profile.social_links.filter((s) => s.platform !== platform)
      )
    } else {
      updateField('social_links', [
        ...profile.social_links,
        { platform, url: placeholder, is_active: true },
      ])
    }
  }

  const handleSlugSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const clean = sanitizePublicSlug(slugInput)
    if (!clean) {
      toast.error('Entrez un identifiant public (ex: koffi-renaud).')
      return
    }
    await onLoadRealProfile(clean)
  }

  const standardPersonas = STUDIO_PERSONAS.filter((p) => !p.isStressTest)
  const stressPersonas = STUDIO_PERSONAS.filter((p) => p.isStressTest)

  // Indicateurs QA automatiques
  const hasCtaChannel = Boolean(
    profile.whatsapp ||
      profile.phone ||
      profile.custom_links.some((l) => l.type === 'appointment')
  )
  const nameLength = (profile.name || '').trim().length
  const bioLength = (profile.bio || '').trim().length
  const hasPortrait = Boolean(showPhoto && profile.image_url)

  return (
    <div className="flex flex-col h-full bg-white">
      <Tabs defaultValue="design" className="flex flex-col flex-1 min-h-0">
        <div className="px-4 pt-3 pb-2.5 border-b border-neutral-100 shrink-0">
          <TabsList className="grid grid-cols-3 w-full h-9 p-1 rounded-xl bg-neutral-100">
            <TabsTrigger
              value="design"
              className="rounded-lg text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-neutral-950 data-[state=active]:shadow-xs flex items-center gap-1.5"
            >
              <Palette className="w-3.5 h-3.5" />
              Design
            </TabsTrigger>
            <TabsTrigger
              value="content"
              className="rounded-lg text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-neutral-950 data-[state=active]:shadow-xs flex items-center gap-1.5"
            >
              <UserRound className="w-3.5 h-3.5" />
              Contenu
            </TabsTrigger>
            <TabsTrigger
              value="qa"
              className="rounded-lg text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-neutral-950 data-[state=active]:shadow-xs flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Audit QA
            </TabsTrigger>
          </TabsList>
        </div>

        {/* ============================================================ */}
        {/* ONGLET 1 : DESIGN, COULEURS & OPTIONS VISUELLES               */}
        {/* ============================================================ */}
        <TabsContent
          value="design"
          className="flex-1 overflow-y-auto px-4 py-4 space-y-5 mt-0 custom-scrollbar"
        >
          {/* Sélecteur des 8 templates */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                {TEMPLATES.length} Templates Officiels
              </h2>
              <button
                type="button"
                onClick={onSwitchToGallery}
                className="text-[11px] font-semibold text-orange-600 hover:text-orange-700"
              >
                Tout voir →
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {TEMPLATES.map((tpl) => {
                const active = tpl.id === templateId
                const def = getTemplateColorDefaults(tpl.id)
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onTemplateChange(tpl.id)}
                    className={`group rounded-xl p-2.5 text-left border transition-all ${
                      active
                        ? 'bg-[#0f1115] text-white border-[#0f1115] shadow-sm'
                        : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-semibold truncate">{tpl.label}</span>
                      <span className="flex items-center -space-x-1 shrink-0">
                        <span
                          className="w-3 h-3 rounded-full border border-black/15"
                          style={{ backgroundColor: def.primary }}
                        />
                        <span
                          className="w-3 h-3 rounded-full border border-black/15"
                          style={{ backgroundColor: def.secondary }}
                        />
                      </span>
                    </div>
                    <p
                      className={`mt-1 text-[10px] leading-snug line-clamp-1 ${
                        active ? 'text-neutral-300' : 'text-neutral-500'
                      }`}
                    >
                      {tpl.audience}
                    </p>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Couleurs personnalisées + Palettes rapides */}
          <section className="space-y-2.5 pt-3 border-t border-neutral-100">
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                Couleurs en direct
              </h2>
              {hasCustomColors && (
                <button
                  type="button"
                  onClick={resetColors}
                  className="text-[11px] font-semibold text-neutral-500 hover:text-orange-600 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Origine
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                {
                  key: 'primary_color' as const,
                  label: defaults.primaryLabel,
                  value: safeHex(profile.theme_settings?.primary_color, defaults.primary),
                },
                {
                  key: 'secondary_color' as const,
                  label: defaults.secondaryLabel,
                  value: safeHex(profile.theme_settings?.secondary_color, defaults.secondary),
                },
              ].map((field) => (
                <label
                  key={field.key}
                  className="relative flex items-center gap-2 rounded-xl border border-neutral-200 p-2 bg-white hover:border-neutral-300 cursor-pointer"
                >
                  <span
                    className="w-8 h-8 rounded-lg border border-black/10 shrink-0 flex items-center justify-center shadow-inner"
                    style={{ backgroundColor: field.value }}
                  >
                    <Palette
                      className="w-3.5 h-3.5"
                      style={{ color: readableTextOn(field.value), opacity: 0.75 }}
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-semibold text-neutral-800 leading-tight truncate">
                      {field.label}
                    </span>
                    <span className="block text-[10px] font-mono text-neutral-400 uppercase">
                      {field.value}
                    </span>
                  </span>
                  <input
                    type="color"
                    value={field.value}
                    onChange={(e) => updateColor(field.key, e.target.value)}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    aria-label={field.label}
                  />
                </label>
              ))}
            </div>

            {/* Palettes rapides par template */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-medium text-neutral-400">
                Variations recommandées :
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {curatedPalettes.map((pal) => (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => applyPalette(pal.primary, pal.secondary)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-neutral-200 hover:border-neutral-300 bg-neutral-50/50 hover:bg-white text-left transition-colors"
                  >
                    <span className="flex items-center -space-x-1 shrink-0">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: pal.primary }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: pal.secondary }}
                      />
                    </span>
                    <span className="text-[11px] font-medium text-neutral-700 truncate">
                      {pal.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Mini indicateur de contraste WCAG */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/60 px-2.5 py-2">
                <div className="text-[10px] text-neutral-500">Contraste Fond</div>
                <div className="mt-0.5 flex items-center justify-between">
                  <span className="text-xs font-mono font-bold tabular-nums text-neutral-900">
                    {bgContrast.toFixed(1)}:1
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                      bgLevel.ok
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {bgLevel.level}
                  </span>
                </div>
              </div>
              <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/60 px-2.5 py-2">
                <div className="text-[10px] text-neutral-500">Contraste Accent</div>
                <div className="mt-0.5 flex items-center justify-between">
                  <span className="text-xs font-mono font-bold tabular-nums text-neutral-900">
                    {accentContrast.toFixed(1)}:1
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                      accentLevel.ok
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {accentLevel.level}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Interrupteurs visuels de condition réelle */}
          <section className="space-y-2 pt-3 border-t border-neutral-100">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              Simulateur d&apos;états visuels
            </h2>
            <div className="space-y-1.5">
              {[
                {
                  id: 'toggle-photo',
                  label: 'Photo de profil',
                  hint: 'Désactiver pour tester le monogramme',
                  checked: showPhoto,
                  onChange: onShowPhotoChange,
                },
                {
                  id: 'toggle-cover',
                  label: 'Image de couverture',
                  hint: 'Utilisée dans Boutique & repli',
                  checked: showCover,
                  onChange: onShowCoverChange,
                },
                {
                  id: 'toggle-contacts',
                  label: 'Boutons Contact & vCard',
                  hint: 'Ajouter aux contacts + Échanger',
                  checked: showAddToContacts,
                  onChange: onShowAddToContactsChange,
                },
                {
                  id: 'toggle-bezel',
                  label: 'Cadre appareil réaliste',
                  hint: 'Coque smartphone / barre navigateur',
                  checked: showBezel,
                  onChange: onShowBezelChange,
                },
              ].map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200/80 px-3 py-2 bg-white"
                >
                  <div className="min-w-0">
                    <Label
                      htmlFor={item.id}
                      className="text-xs font-semibold text-neutral-800 cursor-pointer block"
                    >
                      {item.label}
                    </Label>
                    <span className="text-[10px] text-neutral-400 block truncate">
                      {item.hint}
                    </span>
                  </div>
                  <Switch
                    id={item.id}
                    checked={item.checked}
                    onCheckedChange={item.onChange}
                  />
                </div>
              ))}
            </div>
          </section>
        </TabsContent>

        {/* ============================================================ */}
        {/* ONGLET 2 : CONTENU LIVE, PERSONAS & VRAI PROFIL OFIKA        */}
        {/* ============================================================ */}
        <TabsContent
          value="content"
          className="flex-1 overflow-y-auto px-4 py-4 space-y-5 mt-0 custom-scrollbar"
        >
          {/* Charger un vrai profil public Ofika */}
          <section className="space-y-2 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-600 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-orange-500" />
                Tester un vrai profil Ofika
              </span>
              {realSlugLoaded && (
                <button
                  type="button"
                  onClick={() => {
                    setSlugInput('')
                    onClearRealProfile()
                  }}
                  className="text-[10px] font-semibold text-neutral-500 hover:text-neutral-900"
                >
                  Quitter
                </button>
              )}
            </div>
            <p className="text-[11px] text-neutral-500 leading-snug">
              Chargez un profil public existant (lecture seule) pour voir son rendu sur les {TEMPLATES.length} templates.
            </p>
            <form onSubmit={handleSlugSubmit} className="flex gap-1.5">
              <Input
                value={slugInput}
                onChange={(e) => setSlugInput(e.target.value)}
                placeholder="Ex : koffi-renaud"
                className="h-9 text-xs bg-white border-neutral-200"
              />
              <Button
                type="submit"
                disabled={loadingRealProfile}
                className="h-9 px-3 rounded-lg bg-[#0f1115] hover:bg-black text-white text-xs font-semibold shrink-0"
              >
                {loadingRealProfile ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Search className="w-3.5 h-3.5" />
                )}
              </Button>
            </form>
            {realSlugLoaded && (
              <div className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Profil réel chargé : @{realSlugLoaded}</span>
              </div>
            )}
          </section>

          {/* Personas métiers */}
          <section className="space-y-2">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              Profils Métiers ({standardPersonas.length} secteurs)
            </h2>
            <div className="grid grid-cols-2 gap-1.5">
              {standardPersonas.map((p) => {
                const active = !realSlugLoaded && personaId === p.id
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onPersonaSelect(p.id, false)}
                    className={`rounded-xl px-2.5 py-2 text-left border transition-colors ${
                      active
                        ? 'bg-neutral-950 text-white border-neutral-950'
                        : 'bg-white text-neutral-800 border-neutral-200 hover:bg-neutral-50'
                    }`}
                  >
                    <div className="text-xs font-semibold truncate">{p.label}</div>
                    <div
                      className={`text-[10px] truncate ${
                        active ? 'text-neutral-300' : 'text-neutral-500'
                      }`}
                    >
                      {p.sector}
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Cas limites QA */}
          <section className="space-y-2">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              Stress-Tests (Cas limites)
            </h2>
            <div className="space-y-1.5">
              {stressPersonas.map((p) => {
                const active = !realSlugLoaded && personaId === p.id
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onPersonaSelect(p.id, false)}
                    className={`w-full rounded-xl px-3 py-2 text-left border transition-colors ${
                      active
                        ? 'bg-orange-50 border-orange-300 text-orange-950'
                        : 'bg-white border-neutral-200 hover:bg-neutral-50 text-neutral-800'
                    }`}
                  >
                    <div className="text-xs font-semibold flex items-center justify-between">
                      <span>{p.label}</span>
                      <Sparkles className="w-3 h-3 text-orange-500 shrink-0" />
                    </div>
                    <p className="text-[10px] text-neutral-500 mt-0.5 leading-snug">
                      {p.stressNote}
                    </p>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Éditeur d'identité en direct */}
          <section className="space-y-3 pt-3 border-t border-neutral-100">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              Identité & Médias (Temps réel)
            </h2>

            <div className="space-y-2.5">
              <div className="space-y-1">
                <Label className="text-[11px] text-neutral-600">Nom complet</Label>
                <Input
                  value={profile.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  className="h-9 text-xs"
                  placeholder="Nom affiché sur le profil"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-[11px] text-neutral-600">Poste / Métier</Label>
                  <Input
                    value={profile.job_title}
                    onChange={(e) => updateField('job_title', e.target.value)}
                    className="h-9 text-xs"
                    placeholder="Ex : Architecte"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-neutral-600">Entreprise</Label>
                  <Input
                    value={profile.company}
                    onChange={(e) => updateField('company', e.target.value)}
                    className="h-9 text-xs"
                    placeholder="Ex : Studio Koffi"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-[11px] text-neutral-600">Ville / Localisation</Label>
                <Input
                  value={profile.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  className="h-9 text-xs"
                  placeholder="Ex : Cocody, Abidjan"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-[11px] text-neutral-600">Biographie</Label>
                <Textarea
                  value={profile.bio}
                  onChange={(e) => updateField('bio', e.target.value)}
                  rows={3}
                  className="text-xs resize-none"
                  placeholder="Courte présentation professionnelle..."
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-[11px] text-neutral-600">Téléphone</Label>
                  <Input
                    value={profile.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    className="h-9 text-xs"
                    placeholder="+225 07..."
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-neutral-600">WhatsApp</Label>
                  <Input
                    value={profile.whatsapp}
                    onChange={(e) => updateField('whatsapp', e.target.value)}
                    className="h-9 text-xs"
                    placeholder="+22507..."
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-[11px] text-neutral-600">E-mail</Label>
                <Input
                  value={profile.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className="h-9 text-xs"
                  placeholder="contact@exemple.ci"
                />
              </div>

              {/* Photo de profil + import local */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] text-neutral-600 flex items-center gap-1">
                    <ImageIcon className="w-3 h-3" />
                    Photo de profil (URL ou fichier local)
                  </Label>
                  <label className="text-[10px] font-semibold text-orange-600 hover:text-orange-700 cursor-pointer flex items-center gap-1">
                    <Upload className="w-3 h-3" />
                    Importer
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/avif"
                      onChange={(e) => handleLocalImageUpload(e, 'image_url')}
                      className="sr-only"
                    />
                  </label>
                </div>
                <Input
                  value={profile.image_url.startsWith('data:') ? '(Image locale chargée)' : profile.image_url}
                  onChange={(e) => updateField('image_url', sanitizeStudioImageUrl(e.target.value))}
                  className="h-9 text-xs font-mono"
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              {/* Photo de couverture + import local */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] text-neutral-600 flex items-center gap-1">
                    <ImageIcon className="w-3 h-3" />
                    Couverture (Boutique)
                  </Label>
                  <label className="text-[10px] font-semibold text-orange-600 hover:text-orange-700 cursor-pointer flex items-center gap-1">
                    <Upload className="w-3 h-3" />
                    Importer
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/avif"
                      onChange={(e) => handleLocalImageUpload(e, 'cover_image_url')}
                      className="sr-only"
                    />
                  </label>
                </div>
                <Input
                  value={
                    profile.cover_image_url.startsWith('data:')
                      ? '(Couverture locale chargée)'
                      : profile.cover_image_url
                  }
                  onChange={(e) =>
                    updateField('cover_image_url', sanitizeStudioImageUrl(e.target.value))
                  }
                  className="h-9 text-xs font-mono"
                  placeholder="https://images.unsplash.com/..."
                />
              </div>
            </div>
          </section>

          {/* Liens personnalisés en direct */}
          <section className="space-y-2.5 pt-3 border-t border-neutral-100">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5" />
              Liens personnalisés ({profile.custom_links.length})
            </h2>

            <div className="space-y-1.5">
              {profile.custom_links.map((link, idx) => (
                <div
                  key={`${link.title}-${idx}`}
                  className="rounded-xl border border-neutral-200 p-2 bg-white flex items-center gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-neutral-900 truncate">
                      {link.title}
                    </div>
                    <div className="text-[10px] text-neutral-400 truncate">
                      {link.type} · {link.description || link.url}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveCustomLink(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 rounded hover:bg-neutral-100 text-neutral-400 hover:text-neutral-800 disabled:opacity-30"
                      aria-label="Monter le lien"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveCustomLink(idx, 1)}
                      disabled={idx === profile.custom_links.length - 1}
                      className="p-1 rounded hover:bg-neutral-100 text-neutral-400 hover:text-neutral-800 disabled:opacity-30"
                      aria-label="Descendre le lien"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCustomLink(idx)}
                      className="p-1 rounded hover:bg-red-50 text-neutral-400 hover:text-red-600"
                      aria-label="Supprimer le lien"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Ajouter un lien */}
            <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/60 p-2.5 space-y-2">
              <Input
                value={newLinkTitle}
                onChange={(e) => setNewLinkTitle(e.target.value)}
                placeholder="Titre du lien (ex : Réserver un appel)"
                className="h-8 text-xs bg-white"
              />
              <div className="grid grid-cols-2 gap-1.5">
                <Input
                  value={newLinkUrl}
                  onChange={(e) => setNewLinkUrl(e.target.value)}
                  placeholder="https://..."
                  className="h-8 text-xs bg-white"
                />
                <Select
                  value={newLinkType}
                  onValueChange={(v) => setNewLinkType(v as StudioCustomLinkType)}
                >
                  <SelectTrigger className="h-8 text-xs bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LINK_TYPE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value} className="text-xs">
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Input
                value={newLinkDesc}
                onChange={(e) => setNewLinkDesc(e.target.value)}
                placeholder="Sous-titre optionnel (ex : Créneaux 30 min)"
                className="h-8 text-xs bg-white"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddCustomLink}
                className="w-full h-8 text-xs font-semibold bg-white"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Ajouter ce lien
              </Button>
            </div>
          </section>

          {/* Réseaux sociaux en 1 clic */}
          <section className="space-y-2 pt-3 border-t border-neutral-100 pb-4">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              Réseaux actifs
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {SOCIAL_PLATFORMS.map((soc) => {
                const active = profile.social_links.some((s) => s.platform === soc.id)
                return (
                  <button
                    key={soc.id}
                    type="button"
                    onClick={() => toggleSocial(soc.id, soc.placeholder)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                      active
                        ? 'bg-[#0f1115] text-white border-[#0f1115]'
                        : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'
                    }`}
                  >
                    {soc.label}
                  </button>
                )
              })}
            </div>
          </section>
        </TabsContent>

        {/* ============================================================ */}
        {/* ONGLET 3 : AUDIT QA & TESTS CONDITION RÉELLE                 */}
        {/* ============================================================ */}
        <TabsContent
          value="qa"
          className="flex-1 overflow-y-auto px-4 py-4 space-y-4 mt-0 custom-scrollbar"
        >
          <section className="space-y-2">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              Contrôle automatique du rendu
            </h2>
            <div className="space-y-2">
              {[
                {
                  ok: bgLevel.ok,
                  title: `Lisibilité Fond / Texte (${bgContrast.toFixed(1)}:1 · ${bgLevel.level})`,
                  detail: bgLevel.ok
                    ? 'Conforme aux seuils WCAG pour une lecture confortable.'
                    : 'Contraste trop faible : éclaircissez ou foncez la couleur de fond.',
                },
                {
                  ok: accentLevel.ok,
                  title: `Lisibilité Accent / Bouton (${accentContrast.toFixed(1)}:1 · ${accentLevel.level})`,
                  detail: accentLevel.ok
                    ? 'Texte sur bouton principal parfaitement lisible.'
                    : 'Contraste insuffisant sur la couleur d’accent.',
                },
                {
                  ok: nameLength > 0 && nameLength <= 28,
                  title: `Longueur du nom (${nameLength} caractères)`,
                  detail:
                    nameLength > 28
                      ? 'Nom très long : vérifiez l’affichage sur Android 360px.'
                      : 'Taille optimale pour l’en-tête typographique fluide.',
                },
                {
                  ok: bioLength <= 180,
                  title: `Densité de la bio (${bioLength} caractères)`,
                  detail:
                    bioLength > 180
                      ? 'Bio longue : peut pousser les liens sous la ligne de flottaison.'
                      : bioLength === 0
                        ? 'Aucune bio : rendu compact.'
                        : 'Bio concise et équilibrée sur mobile.',
                },
                {
                  ok: hasCtaChannel,
                  title: hasCtaChannel
                    ? 'Action directe disponible (WhatsApp / Tél / RDV)'
                    : 'Aucun canal direct (repli vers E-mail / Échange)',
                  detail: hasCtaChannel
                    ? 'Les boutons principaux de conversion sont actifs.'
                    : 'Bon cas limite à vérifier sur Boutique, Organique et Suisse.',
                },
                {
                  ok: true,
                  title: hasPortrait ? 'Portrait actif' : 'Mode Monogramme (sans photo)',
                  detail: hasPortrait
                    ? 'Vérifiez le cadrage visage (object-cover) sur Éditorial et Immersif.'
                    : 'Les initiales remplacent automatiquement la photo.',
                },
              ].map((check, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-3 flex items-start gap-2.5 ${
                    check.ok
                      ? 'border-neutral-200/80 bg-white'
                      : 'border-amber-200 bg-amber-50/60'
                  }`}
                >
                  {check.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-neutral-900">{check.title}</div>
                    <p className="text-[11px] text-neutral-500 mt-0.5 leading-snug">
                      {check.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-2 pt-3 border-t border-neutral-100">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              Scénarios de recette 1-clic
            </h2>
            <div className="grid grid-cols-1 gap-1.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => onQuickViewport('android_compact')}
                className="justify-start h-9 text-xs font-medium"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 mr-2 text-neutral-500" />
                Tester petit écran Android (360×800)
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => onQuickViewport('desktop')}
                className="justify-start h-9 text-xs font-medium"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 mr-2 text-neutral-500" />
                Tester rendu grand écran Desktop (1280px)
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => onPersonaSelect('stress_minimal', false)}
                className="justify-start h-9 text-xs font-medium"
              >
                <Sparkles className="w-3.5 h-3.5 mr-2 text-orange-500" />
                Injecter cas limite : Sans photo ni liens
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => onPersonaSelect('stress_extreme', false)}
                className="justify-start h-9 text-xs font-medium"
              >
                <Sparkles className="w-3.5 h-3.5 mr-2 text-orange-500" />
                Injecter cas limite : Nom long + 6 liens
              </Button>
              <Button
                type="button"
                onClick={onCopyShareUrl}
                className="justify-start h-9 text-xs font-semibold bg-[#0f1115] hover:bg-black text-white mt-1"
              >
                <Copy className="w-3.5 h-3.5 mr-2" />
                Copier le lien de partage du test courant
              </Button>
            </div>
          </section>
        </TabsContent>
      </Tabs>
    </div>
  )
}
