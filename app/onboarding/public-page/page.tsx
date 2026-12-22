'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Stepper, Step } from '@/components/ui/stepper'
import { ArrowLeft, CheckCircle, Globe, Eye, Palette, Sparkles, LayoutGrid, Leaf, Star, ShoppingBag, Moon, Briefcase, Crown, Users, Copy, Check, ExternalLink, LayoutDashboard, CreditCard, IdCard, Building2, Zap, Columns2, Gem, Sun } from 'lucide-react'
import { TemplateSelectionStep } from '@/components/features/profiles/TemplateSelectionStep'
import { OnboardingWizard } from '@/components/features/profiles/onboarding/OnboardingWizard'
import { MobileWysiwygEditor } from '@/components/features/onboarding/public-page/MobileWysiwygEditor'
import { SignupStep } from '@/components/features/profiles/SignupStep'
import { CelebrationPreviewModal } from '@/components/features/onboarding/public-page/CelebrationPreviewModal'
import { PreviewStep } from '@/components/features/profiles/PreviewStep'
import { createClient } from '@/lib/supabase/client'
import { createNFCCard } from '@/lib/services/nfc-cards'
import { toast } from 'sonner'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { ProfileTemplateRenderer } from '@/components/features/profiles/ProfileTemplateRenderer'
import { DEFAULT_TEMPLATE, getTemplateLabel, resolveTemplateId } from '@/lib/templates/registry'
import { ProfileColorCustomizer } from '@/components/features/profiles/ProfileColorCustomizer'
import { motion, AnimatePresence } from 'framer-motion'
import { ScaledSmartphonePreview } from '@/components/ui/scaled-smartphone-preview'
import { IPhone15Frame } from '@/components/ui/iphone-15-frame'

const availableTemplates = [
  { id: 'editorial', label: 'Éditorial', icon: Sparkles },
  { id: 'carte', label: 'Carte de visite', icon: Briefcase },
  { id: 'bento', label: 'Bento', icon: LayoutGrid },
  { id: 'noir_luxe', label: 'Noir Luxe', icon: Moon },
  { id: 'immersif', label: 'Immersif', icon: Star },
  { id: 'boutique', label: 'Boutique', icon: ShoppingBag },
  { id: 'organique', label: 'Organique', icon: Leaf },
  { id: 'suisse', label: 'Suisse', icon: Briefcase },
  { id: 'badge_vip', label: 'Badge VIP', icon: IdCard },
  { id: 'cabinet', label: 'Cabinet', icon: Building2 },
  { id: 'pop_atelier', label: 'Pop Atelier', icon: Zap },
  { id: 'diptyque', label: 'Diptyque', icon: Columns2 },
  { id: 'royal_agni', label: 'Royal Kita', icon: Gem },
  { id: 'tissage_akan', label: 'Paniers & Vannerie', icon: Sun },
  { id: 'senoufo', label: 'Sénoufo · Fresque', icon: Sparkles },
  { id: 'baoule', label: 'Éclat Or & Wax', icon: Crown },
  { id: 'bete', label: 'Masque & Bordeaux', icon: Leaf },
  { id: 'dioula', label: 'Galerie Afro N&B', icon: Star },
]

type CreationStep = 'form' | 'template' | 'signup' | 'success'

const steps: Step[] = [
  {
    id: 'form',
    title: 'Création',
    description: 'Infos & Design'
  },
  {
    id: 'signup',
    title: 'Compte',
    description: 'En ligne !'
  }
]

const createPreviewProfile = (formData: any, designChoice: string) => {
  return {
    id: 'preview',
    user_id: 'preview-user',
    profile_type: formData?.profile_type || 'professional',
    name: formData?.name || 'Votre Nom',
    job_title: formData?.job_title || formData?.jobTitle || null,
    company: formData?.company || null,
    bio: formData?.bio || null,
    image_url: formData?.image_url || null,
    cover_image_url: formData?.cover_image_url || null,
    custom_url: formData?.custom_url || formData?.username || 'votre-url',
    username: formData?.username || formData?.custom_url || 'votre-url',
    email: formData?.email || null,
    phone: formData?.phone || null,
    location: formData?.location || null,
    whatsapp: formData?.whatsapp || null,
    facebook: formData?.facebook || null,
    instagram: formData?.instagram || null,
    twitter: formData?.twitter || null,
    youtube: formData?.youtube || null,
    tiktok: formData?.tiktok || null,
    website: formData?.website || null,
    design_choice: designChoice,
    color_theme: 'default',
    theme_settings: formData?.theme_settings || {},
    is_active: true,
    social_links: formData?.social_links || [],
    custom_links: formData?.custom_links || [],
    is_public: formData?.is_public !== false,
    display_reviews: formData?.display_reviews || false,
    created_at: formData?.created_at || '2026-01-01T00:00:00.000Z',
    updated_at: formData?.updated_at || '2026-01-01T00:00:00.000Z',
    links: (formData?.custom_links || []).map((link: any, index: number) => ({
      id: `preview-${index}`,
      profile_id: 'preview',
      title: link.title,
      url: link.url,
      position: index,
      click_count: 0,
      is_active: true,
      created_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:00.000Z'
    }))
  }
}

export default function PublicPageOnboardingPage() {
  const router = useRouter()
  const { user, loading: authLoading, signOut } = useAuth()
  const [currentStep, setCurrentStep] = useState<CreationStep>('form')
  const [loading, setLoading] = useState(false)
  const [createdProfile, setCreatedProfile] = useState<any>(null)
  const [selectedDesign, setSelectedDesign] = useState<string>(DEFAULT_TEMPLATE)
  const [mounted, setMounted] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    setMounted(true)
    if (typeof window !== 'undefined') {
      const requestedDesign = new URLSearchParams(window.location.search).get('design')
      if (requestedDesign) {
        setSelectedDesign(resolveTemplateId(requestedDesign))
      }
    }
  }, [])

  const handleProfileFormChange = useCallback((data: any) => {
    setCreatedProfile((prev: any) => {
      const next = { ...prev, ...data }
      if (JSON.stringify(prev) === JSON.stringify(next)) return prev
      return next
    })
  }, [])

  const renderPreview = (designId: string) => {
    const profile = createPreviewProfile(createdProfile, designId)

    return <ProfileTemplateRenderer profile={profile} designId={designId} isPreview />
  }

  const [isCelebrationOpen, setIsCelebrationOpen] = useState(false)

  const getCurrentStepNumber = () => {
    const stepMap: Record<CreationStep, number> = { form: 1, template: 1, signup: 2, success: 2 }
    return stepMap[currentStep] || 1
  }

  const handleFormSuccess = async (profileData: any) => {
    setCreatedProfile((prev: any) => ({ ...prev, ...profileData }))
    setIsCelebrationOpen(true)
  }

  const handleCelebrationConfirm = () => {
    setIsCelebrationOpen(false)
    if (user) {
      handleFinalPublication()
    } else {
      if (createdProfile) {
        localStorage.setItem('pending_profile_creation', JSON.stringify({
          ...createdProfile,
          design_choice: selectedDesign
        }))
      }
      setCurrentStep('signup')
    }
  }

  const handleTemplateSelection = (templateChoice: string) => {
    setSelectedDesign(templateChoice)
    handleCelebrationConfirm()
  }



  const handleFinalPublication = async () => {
    if (!createdProfile) return

    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        toast.error('Vous devez être connecté pour finaliser')
        setCurrentStep('signup')
        return
      }

      // Logic from handleTemplateSelection moved here
      let username = createdProfile.username || createdProfile.custom_url
      if (!username) {
        const baseName = createdProfile.name.toLowerCase().replace(/[^a-z0-9]/g, '')
        username = `${baseName}-${Date.now().toString().slice(-6)}`
      }

      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', username)
        .maybeSingle()

      if (existingProfile) {
        let counter = 1
        let uniqueUsername = `${username}-${counter}`
        while (true) {
          const { data: checkProfile } = await supabase.from('profiles').select('username').eq('username', uniqueUsername).maybeSingle()
          if (!checkProfile) break
          counter++
          uniqueUsername = `${username}-${counter}`
        }
        username = uniqueUsername
      }

      // Nettoyer l'objet pour l'insertion afin d'éviter les erreurs 400 (Bad Request)
      // Les réseaux sociaux individuels (facebook, whatsapp, etc.) ne sont pas des colonnes valides
      // dans la table profiles. Ils doivent être stockés dans le champ JSONB 'social_links'.
      const profileToInsert = {
        user_id: user.id,
        username: username,
        custom_url: username,
        profile_type: createdProfile.profile_type || 'professional',
        name: createdProfile.name || 'Votre Nom',
        job_title: createdProfile.job_title || createdProfile.jobTitle || null,
        company: createdProfile.company || null,
        bio: createdProfile.bio || null,
        image_url: createdProfile.image_url || null,
        cover_image_url: createdProfile.cover_image_url || null,
        email: createdProfile.email || createdProfile.email_contact || null,
        phone: createdProfile.phone || null,
        location: createdProfile.location || null,
        design_choice: selectedDesign,
        color_theme: createdProfile.color_theme || 'default',
        is_active: true,
        social_links: createdProfile.social_links || [],
        custom_links: createdProfile.custom_links || [],
        is_public: true,
        display_reviews: createdProfile.display_reviews || false
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .insert(profileToInsert)
        .select()
        .single()

      if (error) {
        console.error('Erreur Supabase insert profiles:', error)
        throw error
      }

      // Couleurs du thème : enregistrées à part pour ne jamais bloquer la publication
      // (si la colonne theme_settings n'existe pas encore, on ignore simplement l'erreur)
      const themeSettings = createdProfile.theme_settings
      if (themeSettings && Object.keys(themeSettings).length > 0) {
        const { error: themeError } = await supabase
          .from('profiles')
          .update({ theme_settings: themeSettings })
          .eq('id', profile.id)
        if (themeError) {
          console.error('Couleurs du thème non enregistrées:', themeError)
        } else {
          profile.theme_settings = themeSettings
        }
      }
      setCreatedProfile(profile)

      // NFC creation
      try {
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin
        const profileSlug = profile.custom_url || profile.username
        const nfcLink = `${appUrl}/${profileSlug}`

        const { data: nfcCard, error: nfcError } = await createNFCCard({
            profile_name: profile.name || 'Ma carte',
            nfc_link: nfcLink,
            design_choice: selectedDesign,
            color_theme: 'black',
            // Informations détaillées pour le service
            fullName: profile.name,
            email: profile.email,
            phone: profile.phone,
            company: profile.company || '',
            jobTitle: profile.job_title || '',
            bio: profile.bio || '',
            location: profile.location || '',
            profile_photo_url: profile.image_url || '',
            logo_url: profile.image_url || '',
            custom_url: profileSlug,
            profile_id: profile.id
          } as any)

        if (nfcError) {
          console.error('Erreur creation digital_nfc_cards via service:', nfcError)
        }

        if (!nfcError && nfcCard) {
          console.log('✅ Carte NFC créée et synchronisée avec le profil')
        }
      } catch (nfcErr) {
        console.error('Erreur globale NFC:', nfcErr)
      }

      setCurrentStep('success')
    } catch (e) {
      toast.error('Erreur lors de la publication')
    } finally {
      setLoading(false)
    }
  }

  // Récupérer les données après signup
  useEffect(() => {
    console.log('🔄 useEffect déclenché - user:', user ? 'connecté' : 'non connecté')
    const params = new URLSearchParams(window.location.search)
    const continueParam = params.get('continue')
    console.log('📍 URL params - continue:', continueParam)

    if (continueParam === 'true' && user) {
      console.log('✅ Conditions remplies - Récupération des données')
      const pendingData = localStorage.getItem('pending_profile_creation')
      console.log('💾 localStorage pendingData:', pendingData ? 'trouvé' : 'vide')

      if (pendingData) {
        const profileData = JSON.parse(pendingData)
        console.log('📦 Données récupérées:', profileData)
        setCreatedProfile(profileData)
        if (profileData.design_choice) {
          setSelectedDesign(resolveTemplateId(profileData.design_choice))
          handleFinalPublication()
        } else {
          setCurrentStep('template')
        }
        localStorage.removeItem('pending_profile_creation')
        // Nettoyer l'URL
        window.history.replaceState({}, '', '/onboarding/public-page')
        console.log('✅ Étape de récupération activée')
      } else {
        console.log('⚠️ Pas de données dans localStorage')
      }
    } else {
      if (!user) console.log('⚠️ User pas encore connecté')
      if (continueParam !== 'true') console.log('⚠️ Param continue absent ou incorrect')
    }
  }, [user])

  // ✅ Sauter l'étape SIGNUP si l'utilisateur se connecte pendant l'onboarding
  useEffect(() => {
    if (user && !authLoading && currentStep === 'signup') {
      console.log('✨ Utilisateur détecté pendant SIGNUP, passage à TEMPLATE')
      setCurrentStep('template')
    }
  }, [user?.id, authLoading, currentStep])

  const handleGoToDashboard = () => {
    router.push('/dashboard/profiles')
  }

  const handleViewProfile = () => {
    if (createdProfile) {
      const url = createdProfile.custom_url || createdProfile.username
      window.open(`/${url}`, '_blank')
    }
  }

  const handleCopyLink = () => {
    if (createdProfile) {
      const url = createdProfile.custom_url || createdProfile.username
      const fullUrl = `${window.location.origin}/${url}`
      navigator.clipboard.writeText(fullUrl)
      setIsCopied(true)
      toast.success('Lien copié dans le presse-papiers !')
      setTimeout(() => setIsCopied(false), 2500)
    }
  }

  // Handler pour mettre à jour les données locales
  const renderStep = () => {
    switch (currentStep) {
      case 'form':
        return (
          <>
            {/* Version Mobile : Édition directe WYSIWYG interactive sur la carte */}
            <div className="lg:hidden w-full" suppressHydrationWarning>
              <MobileWysiwygEditor
                formData={createdProfile}
                selectedDesign={selectedDesign}
                onDesignChange={setSelectedDesign}
                renderPreview={renderPreview}
                availableTemplates={availableTemplates}
                onChange={handleProfileFormChange}
                onNext={() => handleFormSuccess(createdProfile)}
              />
            </div>

            {/* Version Desktop : Assistant classique à 4 étapes */}
            <div className="hidden lg:block w-full" suppressHydrationWarning>
              <Card className="flex flex-col border-none shadow-none lg:border lg:shadow-sm bg-white">
                <CardContent className="pt-6 flex-1 flex flex-col p-0 sm:p-6">
                  <OnboardingWizard
                    initialData={createdProfile}
                    onSuccess={handleFormSuccess}
                    onChange={handleProfileFormChange}
                  />
                </CardContent>
              </Card>
            </div>
          </>
        )

      case 'signup':
        return (
          <Card className="lg:h-full flex flex-col lg:overflow-hidden border-none shadow-none lg:border lg:shadow-sm bg-white">
            <CardContent className="pt-6 flex-1 lg:min-h-0 lg:overflow-y-auto custom-scrollbar">
              <SignupStep
                formData={createdProfile}
                onSuccess={handleFinalPublication}
                onPrev={() => setCurrentStep('form')}
                isLoading={loading}
              />
            </CardContent>
          </Card>
        )

      case 'success': {
        const profileSlug = createdProfile?.custom_url || createdProfile?.username || ''
        const publicUrl = typeof window !== 'undefined'
          ? `${window.location.origin}/${profileSlug}`
          : `https://ofika.ci/${profileSlug}`

        return (
          <div className="w-full max-w-lg mx-auto py-4 sm:py-8 px-2 sm:px-4 text-center animate-in fade-in duration-300 pb-16">
            
            {/* Badge Statutaire & Épuré (Style Apple / Linear) */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-xs font-medium mx-auto mb-3">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Profil publié en ligne</span>
            </div>

            {/* Titre & Sous-titre */}
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-950">
              Votre carte numérique est prête
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1.5 max-w-sm mx-auto">
              Votre profil professionnel est désormais accessible publiquement et synchronisé avec vos coordonnées.
            </p>

            {/* Bento Card URL & Coordonnées */}
            <div className="mt-6 bg-white border border-neutral-200/90 rounded-2xl p-4 sm:p-5 shadow-xs text-left space-y-4">
              
              {/* Bloc Copie Directe de l'URL */}
              <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-neutral-950 text-white flex items-center justify-center shrink-0">
                    <Globe className="w-4 h-4 text-white" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-neutral-400">Lien public</div>
                    <div className="text-xs sm:text-sm font-mono font-medium text-neutral-900 truncate">
                      {publicUrl}
                    </div>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={handleCopyLink}
                  size="sm"
                  className="h-8 px-3 text-xs bg-neutral-950 hover:bg-neutral-800 text-white font-medium rounded-lg shrink-0 flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copier</span>
                    </>
                  )}
                </Button>
              </div>

              {/* Fiche récapitulative haute densité */}
              <div className="divide-y divide-neutral-100 text-xs">
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-neutral-500">Titulaire</span>
                  <span className="font-semibold text-neutral-900">{createdProfile?.name || 'Profil Ofika'}</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-neutral-500">Identifiant</span>
                  <span className="font-mono text-neutral-700 font-medium">@{profileSlug}</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-neutral-500">Modèle visuel</span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-800 border border-neutral-200/60 font-medium text-[11px]">
                    {getTemplateLabel(selectedDesign)}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-neutral-500">Accessibilité</span>
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium text-[11px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Sans application requise
                  </span>
                </div>
              </div>
            </div>

            {/* Boutons d'Action Principaux */}
            <div className="mt-5 space-y-2.5">
              <Button
                type="button"
                onClick={handleViewProfile}
                className="w-full h-11 sm:h-12 bg-neutral-950 hover:bg-neutral-800 text-white font-medium text-xs sm:text-sm rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Découvrir ma page publique</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={handleGoToDashboard}
                className="w-full h-11 bg-white hover:bg-neutral-50 text-neutral-800 border-neutral-200 font-medium text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4 text-neutral-500" />
                <span>Accéder au tableau de bord</span>
              </Button>
            </div>

            {/* Passerelle Carte Physique NFC */}
            <div className="mt-5 p-3.5 rounded-xl bg-neutral-50 border border-neutral-200/70 flex items-center justify-between gap-3 text-left">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-white border border-neutral-200 flex items-center justify-center shrink-0">
                  <CreditCard className="w-4 h-4 text-neutral-800" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-neutral-900">Commander la carte physique NFC</div>
                  <div className="text-[11px] text-neutral-500 truncate">Partagez vos coordonnées d'un geste sans contact</div>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => router.push('/dashboard/orders/new')}
                className="h-8 px-3 text-xs bg-white border-neutral-200 hover:bg-neutral-100 text-neutral-900 font-medium rounded-lg shrink-0 cursor-pointer"
              >
                Commander
              </Button>
            </div>

          </div>
        )
      }

      default:
        return null
    }
  }

  const isSplitScreen = currentStep === 'form' || currentStep === 'signup'

  return (
    <div className="min-h-screen w-full bg-white flex flex-col overflow-y-auto custom-scrollbar" suppressHydrationWarning>
      <div className="flex-1 flex flex-col p-4 sm:p-6 lg:p-8">
        <div className={`mx-auto w-full flex-1 flex flex-col ${
          isSplitScreen ? "max-w-6xl" : currentStep === 'template' ? "max-w-5xl" : "max-w-3xl"
        }`}>

          {/* Stepper (Desktop uniquement) */}
          <div className="hidden lg:block flex-shrink-0 mb-4 sm:mb-6 max-w-2xl mx-auto w-full" suppressHydrationWarning>
            <Stepper steps={steps} currentStep={getCurrentStepNumber()} />
          </div>

          {/* Contenu principal */}
          <div className="flex-1 w-full">
            {isSplitScreen ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
                {/* Colonne gauche : Formulaire */}
                <div className="col-span-12 lg:col-span-7 flex flex-col">
                  {renderStep()}
                </div>

                {/* Colonne droite : Smartphone Mockup iPhone 15 Posé sur la page */}
                <div className="col-span-12 lg:col-span-5 hidden lg:flex flex-col items-center justify-start sticky top-2 self-start">
                  <div className="flex flex-col items-center justify-center w-full max-w-[360px] -mt-8">
                    <h3 className="font-semibold text-center text-xs uppercase tracking-wider text-gray-400 mb-2 flex items-center justify-center gap-2 flex-shrink-0">
                      <Eye className="w-3.5 h-3.5 text-orange-500" />
                      Aperçu en temps réel
                    </h3>

                    {/* Rangée de Pilules / Onglets de Choisir le Design (Template) */}
                    <div className="w-full mb-3 flex flex-col items-center">
                      <div className="flex items-center gap-1.5 overflow-x-auto max-w-full custom-scrollbar py-1 px-1">
                        {availableTemplates.map((t) => {
                          const Icon = t.icon
                          const isSelected = selectedDesign === t.id
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setSelectedDesign(t.id)}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                                isSelected
                                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/20 scale-105'
                                  : 'bg-white/90 hover:bg-white text-gray-600 hover:text-gray-900 border border-gray-200/90 hover:border-orange-300'
                              }`}
                            >
                              <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-orange-500'}`} />
                              <span>{t.label}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* Personnalisation des couleurs de la page (fond + accent) */}
                    <ProfileColorCustomizer
                      className="mb-3"
                      currentSettings={createdProfile?.theme_settings || {}}
                      designId={selectedDesign}
                      onChange={(theme_settings) => handleProfileFormChange({ theme_settings })}
                    />

                    <IPhone15Frame showColorPicker={false} scaleClass="scale-[0.60] sm:scale-[0.65] lg:scale-[0.70] xl:scale-[0.75] origin-top">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={selectedDesign}
                          initial={{ opacity: 0, y: 10, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10, scale: 0.98 }}
                          transition={{ duration: 0.3 }}
                          className="w-full h-full min-h-full relative flex flex-col animate-in fade-in zoom-in duration-300"
                        >
                          {renderPreview(selectedDesign)}
                        </motion.div>
                      </AnimatePresence>
                    </IPhone15Frame>

                    {/* Légende */}
                    <div className="mt-2 flex-shrink-0">
                      <p className="text-[10px] text-gray-400 italic text-center max-w-[220px]">
                        Aperçu interactif : modifiez le formulaire ou le template pour voir le rendu en direct.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full">
                {renderStep()}
              </div>
            )}
          </div>

          {/* Bouton d'aperçu flottant pour mobile (étape création compte uniquement) */}
          {currentStep === 'signup' && (
            <div className="lg:hidden fixed bottom-4 right-4 z-40">
              <Sheet>
                <SheetTrigger asChild>
                  <Button className="rounded-xl shadow-md bg-neutral-950 hover:bg-neutral-800 text-xs font-semibold gap-1.5 text-white px-4 h-11">
                    <Eye className="w-4 h-4 text-orange-400" />
                    <span>Aperçu en direct</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="bottom" className="h-[92vh] rounded-t-3xl p-4 overflow-y-auto bg-neutral-900 border-neutral-800 flex flex-col items-center justify-start">
                  <SheetHeader className="p-2 border-b border-neutral-800 bg-neutral-900 flex-row items-center justify-between text-white w-full mb-2">
                    <SheetTitle className="text-white text-sm font-semibold flex items-center gap-2">
                      <Eye className="w-4 h-4 text-orange-500" />
                      Aperçu en direct de votre carte
                    </SheetTitle>
                  </SheetHeader>

                  {/* Rangée de Pilules / Onglets de Choisir le Design sur Mobile */}
                  <div className="w-full my-2 flex items-center gap-1.5 overflow-x-auto custom-scrollbar px-1 py-1">
                    {availableTemplates.map((t) => {
                      const Icon = t.icon
                      const isSelected = selectedDesign === t.id
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSelectedDesign(t.id)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                            isSelected
                              ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/20 scale-105'
                              : 'bg-gray-800 text-gray-300 border border-gray-700'
                          }`}
                        >
                          <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-orange-500'}`} />
                          <span>{t.label}</span>
                        </button>
                      )
                    })}
                  </div>

                  <div className="w-full flex justify-center py-2">
                    <IPhone15Frame showColorPicker={false}>
                      {renderPreview(selectedDesign)}
                    </IPhone15Frame>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          )}

          {/* Modal Popup de Félicitations & Aperçu Final Smartphone */}
          <CelebrationPreviewModal
            isOpen={isCelebrationOpen}
            onClose={() => setIsCelebrationOpen(false)}
            onConfirm={handleCelebrationConfirm}
            selectedDesign={selectedDesign}
            renderPreview={renderPreview}
            isLoggedIn={!!user}
          />
        </div>
      </div>
    </div>
  )
}
