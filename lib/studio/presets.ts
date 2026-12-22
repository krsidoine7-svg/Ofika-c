import {
  DEFAULT_TEMPLATE,
  TEMPLATES,
  isCurrentTemplate,
  resolveTemplateId,
  type TemplateId,
} from '@/lib/templates/registry'
import { getTemplateColorDefaults, safeHex } from '@/lib/utils/theme-colors'

export type StudioViewMode = 'solo' | 'compare' | 'gallery'

export type StudioViewportId =
  | 'android_compact'
  | 'iphone_se'
  | 'iphone_15'
  | 'iphone_15_max'
  | 'tablet'
  | 'desktop'

export interface StudioViewport {
  id: StudioViewportId
  label: string
  shortLabel: string
  width: number
  height: number
  category: 'mobile' | 'tablet' | 'desktop'
  note: string
}

export const STUDIO_VIEWPORTS: StudioViewport[] = [
  {
    id: 'android_compact',
    label: 'Android Compact',
    shortLabel: '360px',
    width: 360,
    height: 800,
    category: 'mobile',
    note: 'Écran compact très répandu (test anti-débordement)',
  },
  {
    id: 'iphone_se',
    label: 'iPhone SE',
    shortLabel: '375px',
    width: 375,
    height: 667,
    category: 'mobile',
    note: 'Petit écran iOS (hauteur réduite)',
  },
  {
    id: 'iphone_15',
    label: 'iPhone 15 Pro',
    shortLabel: '390px',
    width: 390,
    height: 844,
    category: 'mobile',
    note: 'Largeur mobile de référence (390px)',
  },
  {
    id: 'iphone_15_max',
    label: 'iPhone 15 Pro Max',
    shortLabel: '430px',
    width: 430,
    height: 932,
    category: 'mobile',
    note: 'Grand smartphone haute résolution',
  },
  {
    id: 'tablet',
    label: 'Tablette iPad',
    shortLabel: '768px',
    width: 768,
    height: 1024,
    category: 'tablet',
    note: 'Colonne centrée 480px + arrière-plan étendu',
  },
  {
    id: 'desktop',
    label: 'Ordinateur',
    shortLabel: '1280px',
    width: 1280,
    height: 820,
    category: 'desktop',
    note: 'Rendu grand écran complet avec backdrop et ombres',
  },
]

export type StudioCustomLinkType =
  | 'appointment'
  | 'shop'
  | 'portfolio'
  | 'website'
  | 'contact'
  | 'other'

export interface StudioCustomLink {
  title: string
  url: string
  description?: string
  type: StudioCustomLinkType
  is_active?: boolean
}

export type StudioSocialPlatform =
  | 'whatsapp'
  | 'instagram'
  | 'linkedin'
  | 'tiktok'
  | 'facebook'
  | 'youtube'
  | 'twitter'
  | 'github'
  | 'telegram'
  | 'snapchat'

export interface StudioSocialLink {
  platform: StudioSocialPlatform
  url: string
  is_active?: boolean
}

export interface StudioProfileData {
  id: string
  name: string
  full_name: string
  profile_name: string
  job_title: string
  company: string
  bio: string
  location: string
  phone: string
  whatsapp: string
  email: string
  image_url: string
  cover_image_url: string
  custom_url: string
  username: string
  design_choice: TemplateId
  is_active: boolean
  is_public: boolean
  display_reviews: boolean
  theme_settings: {
    primary_color?: string
    secondary_color?: string
  }
  social_links: StudioSocialLink[]
  custom_links: StudioCustomLink[]
}

export interface StudioPersonaPreset {
  id: string
  label: string
  sector: string
  recommendedTemplate: TemplateId
  isStressTest?: boolean
  stressNote?: string
  profile: Omit<StudioProfileData, 'id' | 'design_choice' | 'theme_settings' | 'is_active' | 'is_public' | 'display_reviews'>
}

export const STUDIO_PERSONAS: StudioPersonaPreset[] = [
  {
    id: 'architecte',
    label: 'Marie-Laure Koffi',
    sector: 'Architecture & Design',
    recommendedTemplate: 'editorial',
    profile: {
      name: 'Marie-Laure Koffi',
      full_name: 'Marie-Laure Koffi',
      profile_name: 'Marie-Laure Koffi',
      job_title: 'Architecte d’intérieur & Directrice Créative',
      company: 'Studio Koffi',
      bio: 'Conception d’espaces résidentiels et hôteliers contemporains entre Abidjan et Dakar.',
      location: 'Cocody, Abidjan',
      phone: '+225 07 08 09 10 11',
      whatsapp: '+2250708091011',
      email: 'contact@studiokoffi.ci',
      image_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=800&auto=format&fit=crop',
      cover_image_url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop',
      custom_url: 'marielaure-koffi',
      username: 'marielaure-koffi',
      social_links: [
        { platform: 'whatsapp', url: 'https://wa.me/2250708091011', is_active: true },
        { platform: 'instagram', url: 'https://instagram.com/studiokoffi', is_active: true },
        { platform: 'linkedin', url: 'https://linkedin.com/in/marielaurekoffi', is_active: true },
      ],
      custom_links: [
        {
          title: 'Réserver une étude de projet',
          url: 'https://cal.com/studiokoffi',
          description: 'Visio découverte 30 min offerte',
          type: 'appointment',
          is_active: true,
        },
        {
          title: 'Portfolio Projets 2026',
          url: 'https://studiokoffi.ci/projets',
          description: 'Villas, bureaux & hôtels livrés',
          type: 'portfolio',
          is_active: true,
        },
        {
          title: 'Site officiel Studio Koffi',
          url: 'https://studiokoffi.ci',
          description: 'Approche, tarifs et presse',
          type: 'website',
          is_active: true,
        },
      ],
    },
  },
  {
    id: 'dirigeant',
    label: 'Jean-Marc Kouassi',
    sector: 'Finance & Direction B2B',
    recommendedTemplate: 'carte',
    profile: {
      name: 'Jean-Marc Kouassi',
      full_name: 'Jean-Marc Kouassi',
      profile_name: 'Jean-Marc Kouassi',
      job_title: 'Directeur Général Associé',
      company: 'Ivoire Capital Partners',
      bio: 'Accompagnement des PME et ETI ouest-africaines en levée de fonds et structuration financière.',
      location: 'Plateau, Abidjan',
      phone: '+225 01 42 18 90 00',
      whatsapp: '+2250142189000',
      email: 'jm.kouassi@ivoirecapital.ci',
      image_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop',
      cover_image_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1200&auto=format&fit=crop',
      custom_url: 'jm-kouassi',
      username: 'jm-kouassi',
      social_links: [
        { platform: 'linkedin', url: 'https://linkedin.com/in/jmkouassi', is_active: true },
        { platform: 'whatsapp', url: 'https://wa.me/2250142189000', is_active: true },
        { platform: 'twitter', url: 'https://x.com/jmkouassi', is_active: true },
      ],
      custom_links: [
        {
          title: 'Prendre rendez-vous',
          url: 'https://cal.com/ivoirecapital',
          description: 'Échange confidentiel à Abidjan ou en ligne',
          type: 'appointment',
          is_active: true,
        },
        {
          title: 'Présentation Ivoire Capital',
          url: 'https://ivoirecapital.ci',
          description: 'Mandats, track-record et équipe',
          type: 'website',
          is_active: true,
        },
      ],
    },
  },
  {
    id: 'startup',
    label: 'Kévin Bamba',
    sector: 'Tech, Produit & Startup',
    recommendedTemplate: 'bento',
    profile: {
      name: 'Kévin Bamba',
      full_name: 'Kévin Bamba',
      profile_name: 'Kévin Bamba',
      job_title: 'Product Designer & Dev Fullstack',
      company: 'Bamba Lab',
      bio: 'Je conçois des applications web rapides et des systèmes de design pour startups ambitieuses.',
      location: 'Riviera, Abidjan',
      phone: '+225 05 64 22 10 88',
      whatsapp: '+2250564221088',
      email: 'kevin@bambalab.io',
      image_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=800&auto=format&fit=crop',
      cover_image_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop',
      custom_url: 'kevin-bamba',
      username: 'kevin-bamba',
      social_links: [
        { platform: 'whatsapp', url: 'https://wa.me/2250564221088', is_active: true },
        { platform: 'github', url: 'https://github.com/kevinbamba', is_active: true },
        { platform: 'linkedin', url: 'https://linkedin.com/in/kevinbamba', is_active: true },
        { platform: 'twitter', url: 'https://x.com/kevinbamba', is_active: true },
      ],
      custom_links: [
        {
          title: 'Voir mes études de cas SaaS',
          url: 'https://bambalab.io/work',
          description: 'Fintech, e-commerce et apps mobiles',
          type: 'portfolio',
          is_active: true,
        },
        {
          title: 'Réserver un audit UX 45 min',
          url: 'https://cal.com/kevinbamba',
          description: 'Plan d’action concret sous 48h',
          type: 'appointment',
          is_active: true,
        },
        {
          title: 'Newsletter Design & Code',
          url: 'https://bambalab.io/newsletter',
          description: '1 ressource concrète chaque mardi',
          type: 'website',
          is_active: true,
        },
      ],
    },
  },
  {
    id: 'luxe',
    label: 'Aminata Touré',
    sector: 'Haute Joaillerie & Luxe',
    recommendedTemplate: 'noir_luxe',
    profile: {
      name: 'Aminata Touré',
      full_name: 'Aminata Touré',
      profile_name: 'Aminata Touré',
      job_title: 'Fondatrice & Directrice Artistique',
      company: 'Maison Oréa',
      bio: 'Haute joaillerie sur-mesure façonnée en or 18 carats et pierres éthiques. Sur rendez-vous privé.',
      location: 'Abidjan · Paris',
      phone: '+225 07 79 44 12 00',
      whatsapp: '+2250779441200',
      email: 'prive@maisonorea.com',
      image_url: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=800&auto=format&fit=crop',
      cover_image_url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1200&auto=format&fit=crop',
      custom_url: 'maison-orea',
      username: 'maison-orea',
      social_links: [
        { platform: 'instagram', url: 'https://instagram.com/maisonorea', is_active: true },
        { platform: 'whatsapp', url: 'https://wa.me/2250779441200', is_active: true },
        { platform: 'linkedin', url: 'https://linkedin.com/company/maisonorea', is_active: true },
      ],
      custom_links: [
        {
          title: 'Collection Solstice 2026',
          url: 'https://maisonorea.com/solstice',
          description: 'Pièces numérotées et haute joaillerie',
          type: 'shop',
          is_active: true,
        },
        {
          title: 'Salon Privé — Sur rendez-vous',
          url: 'https://maisonorea.com/salon',
          description: 'Abidjan Zone 4 & Paris 8e',
          type: 'appointment',
          is_active: true,
        },
        {
          title: 'Savoir-faire de la Maison',
          url: 'https://maisonorea.com/atelier',
          type: 'website',
          is_active: true,
        },
      ],
    },
  },
  {
    id: 'createur',
    label: 'Sidi Diallo',
    sector: 'Créateur Visuel & Vidéo',
    recommendedTemplate: 'immersif',
    profile: {
      name: 'Sidi Diallo',
      full_name: 'Sidi Diallo',
      profile_name: 'Sidi Diallo',
      job_title: 'Réalisateur & Créateur',
      company: 'Sidi Films',
      bio: 'Films de marque, campagnes digitales et récits visuels à fort impact. 120K+ abonnés.',
      location: 'Abidjan',
      phone: '+225 05 90 11 45 20',
      whatsapp: '+2250590114520',
      email: 'booking@sidifilms.com',
      image_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=900&auto=format&fit=crop',
      cover_image_url: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=1200&auto=format&fit=crop',
      custom_url: 'sidi-diallo',
      username: 'sidi-diallo',
      social_links: [
        { platform: 'instagram', url: 'https://instagram.com/sidifilms', is_active: true },
        { platform: 'tiktok', url: 'https://tiktok.com/@sidifilms', is_active: true },
        { platform: 'youtube', url: 'https://youtube.com/@sidifilms', is_active: true },
        { platform: 'whatsapp', url: 'https://wa.me/2250590114520', is_active: true },
      ],
      custom_links: [
        {
          title: 'Showreel Commercial 2026',
          url: 'https://sidifilms.com/reel',
          description: '90 secondes de productions récentes',
          type: 'portfolio',
          is_active: true,
        },
        {
          title: 'Demander un devis tournage',
          url: 'https://sidifilms.com/booking',
          description: 'Réponse sous 24h ouvrées',
          type: 'appointment',
          is_active: true,
        },
        {
          title: 'Mes presets LUT Cinéma',
          url: 'https://sidifilms.com/shop',
          description: 'Pack 12 LUTs pour étalonnage',
          type: 'shop',
          is_active: true,
        },
      ],
    },
  },
  {
    id: 'boutique',
    label: 'Karité d’Or',
    sector: 'E-commerce & Cosmétiques',
    recommendedTemplate: 'boutique',
    profile: {
      name: 'Awa Koné',
      full_name: 'Awa Koné',
      profile_name: 'Awa Koné',
      job_title: 'Fondatrice',
      company: 'Karité d’Or Cosmétiques',
      bio: 'Soins naturels pressés à froid à base de beurre de karité pur de Korhogo. Livraison express 24h sur tout Abidjan.',
      location: 'Marcory Zone 4, Abidjan',
      phone: '+225 07 55 88 21 30',
      whatsapp: '+2250755882130',
      email: 'bonjour@karitedor.ci',
      image_url: 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?q=80&w=800&auto=format&fit=crop',
      cover_image_url: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?q=80&w=1200&auto=format&fit=crop',
      custom_url: 'karite-dor',
      username: 'karite-dor',
      social_links: [
        { platform: 'whatsapp', url: 'https://wa.me/2250755882130', is_active: true },
        { platform: 'instagram', url: 'https://instagram.com/karitedorci', is_active: true },
        { platform: 'tiktok', url: 'https://tiktok.com/@karitedorci', is_active: true },
        { platform: 'facebook', url: 'https://facebook.com/karitedorci', is_active: true },
      ],
      custom_links: [
        {
          title: 'Coffret Éclat Karité & Baobab',
          url: 'https://karitedor.ci/coffret-eclat',
          description: '18 500 FCFA · Best-seller',
          type: 'shop',
          is_active: true,
        },
        {
          title: 'Catalogue Complet 2026',
          url: 'https://karitedor.ci/boutique',
          description: 'Soins corps, visage & cheveux',
          type: 'shop',
          is_active: true,
        },
        {
          title: 'Points de vente Abidjan',
          url: 'https://karitedor.ci/points-de-vente',
          description: 'Cocody, Plateau & Zone 4',
          type: 'website',
          is_active: true,
        },
      ],
    },
  },
  {
    id: 'bienetre',
    label: 'Fatou N’Diaye',
    sector: 'Beauté, Spa & Bien-être',
    recommendedTemplate: 'organique',
    profile: {
      name: 'Fatou N’Diaye',
      full_name: 'Fatou N’Diaye',
      profile_name: 'Fatou N’Diaye',
      job_title: 'Praticienne Bien-être & Soins Visage',
      company: 'L’Atelier Zen',
      bio: 'Soins holistiques du visage, massages relaxants et rituels botaniques dans un cocon apaisant.',
      location: 'Deux Plateaux, Abidjan',
      phone: '+225 07 14 33 77 90',
      whatsapp: '+2250714337790',
      email: 'rdv@latelierzen.ci',
      image_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=800&auto=format&fit=crop',
      cover_image_url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=1200&auto=format&fit=crop',
      custom_url: 'latelier-zen',
      username: 'latelier-zen',
      social_links: [
        { platform: 'instagram', url: 'https://instagram.com/latelierzenabj', is_active: true },
        { platform: 'whatsapp', url: 'https://wa.me/2250714337790', is_active: true },
        { platform: 'tiktok', url: 'https://tiktok.com/@latelierzenabj', is_active: true },
      ],
      custom_links: [
        {
          title: 'Réserver mon soin en ligne',
          url: 'https://cal.com/latelierzen',
          description: 'Créneaux du mardi au dimanche',
          type: 'appointment',
          is_active: true,
        },
        {
          title: 'Carte des soins & tarifs',
          url: 'https://latelierzen.ci/carte',
          description: 'Rituels dès 20 000 FCFA',
          type: 'website',
          is_active: true,
        },
        {
          title: 'Offrir une carte cadeau',
          url: 'https://latelierzen.ci/cadeau',
          description: 'Livraison digitale immédiate',
          type: 'shop',
          is_active: true,
        },
      ],
    },
  },
  {
    id: 'consultant',
    label: 'Olivier Yao',
    sector: 'Conseil & Stratégie Marque',
    recommendedTemplate: 'suisse',
    profile: {
      name: 'Olivier Yao',
      full_name: 'Olivier Yao',
      profile_name: 'Olivier Yao',
      job_title: 'Stratège de Marque Indépendant',
      company: 'Yao Conseil',
      bio: 'Positionnement, identité éditoriale et systèmes de marque pour dirigeants et entreprises en croissance.',
      location: 'Abidjan',
      phone: '+225 01 02 99 34 56',
      whatsapp: '+2250102993456',
      email: 'olivier@yaoconseil.com',
      image_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=800&auto=format&fit=crop',
      cover_image_url: '',
      custom_url: 'olivier-yao',
      username: 'olivier-yao',
      social_links: [
        { platform: 'linkedin', url: 'https://linkedin.com/in/olivieryao', is_active: true },
        { platform: 'twitter', url: 'https://x.com/olivieryao', is_active: true },
        { platform: 'whatsapp', url: 'https://wa.me/2250102993456', is_active: true },
      ],
      custom_links: [
        {
          title: 'Appel diagnostic (30 min)',
          url: 'https://cal.com/olivieryao',
          description: 'Clarifier votre positionnement',
          type: 'appointment',
          is_active: true,
        },
        {
          title: 'Études de cas sélectionnées',
          url: 'https://yaoconseil.com/projets',
          description: '2022 — 2026',
          type: 'portfolio',
          is_active: true,
        },
        {
          title: 'Essais sur le branding',
          url: 'https://yaoconseil.com/articles',
          type: 'website',
          is_active: true,
        },
      ],
    },
  },
  {
    id: 'royal_agni_persona',
    label: 'Konan Brou (Agni)',
    sector: 'Couture Royale & Héritage Akan',
    recommendedTemplate: 'royal_agni',
    profile: {
      name: 'Konan Brou',
      full_name: 'Konan Brou',
      profile_name: 'Konan Brou',
      job_title: 'Maître Tailleur & Directeur de Maison',
      company: 'Maison Indénié Couture',
      bio: 'Tenues de cérémonie royales en pagne Kita tissé main, parures d’or Akan et couture sur-mesure entre Abengourou et Abidjan.',
      location: 'Abengourou · Cocody, Abidjan',
      phone: '+225 07 48 61 20 05',
      whatsapp: '+2250748612005',
      email: 'maison@indeniecouture.ci',
      image_url: '/assets/akan/persona-royal-agni.jpg',
      cover_image_url: '',
      custom_url: 'maison-indenie',
      username: 'maison-indenie',
      social_links: [
        { platform: 'whatsapp', url: 'https://wa.me/2250748612005', is_active: true },
        { platform: 'instagram', url: 'https://instagram.com/maisonindenie', is_active: true },
        { platform: 'facebook', url: 'https://facebook.com/maisonindenie', is_active: true },
      ],
      custom_links: [
        {
          title: 'Prendre rendez-vous en salon privé',
          url: 'https://cal.com/maisonindenie',
          description: 'Essayages mariages & cérémonies Agni',
          type: 'appointment',
          is_active: true,
        },
        {
          title: 'Collection Kita Royal 2026',
          url: 'https://indeniecouture.ci/kita',
          description: 'Pièces tissées à la main en Côte d’Ivoire',
          type: 'shop',
          is_active: true,
        },
        {
          title: 'Histoire & Savoir-faire Indénié',
          url: 'https://indeniecouture.ci/heritage',
          type: 'website',
          is_active: true,
        },
      ],
    },
  },
  {
    id: 'tissage_akan_persona',
    label: 'Adjoua Ehouman',
    sector: 'Artisanat & Tissage Kita',
    recommendedTemplate: 'tissage_akan',
    profile: {
      name: 'Adjoua Ehouman',
      full_name: 'Adjoua Ehouman',
      profile_name: 'Adjoua Ehouman',
      job_title: 'Créatrice Textile & Fondatrice',
      company: 'Atelier Sanwi Kita',
      bio: 'Tissage contemporain inspiré des motifs ancestraux Akan Agni : mode, décoration d’intérieur et pièces uniques faites main.',
      location: 'Grand-Bassam · Abidjan',
      phone: '+225 05 74 33 90 12',
      whatsapp: '+2250574339012',
      email: 'bonjour@sanwikita.ci',
      image_url: '/assets/akan/persona-tissage-akan.jpg',
      cover_image_url: '',
      custom_url: 'sanwi-kita',
      username: 'sanwi-kita',
      social_links: [
        { platform: 'whatsapp', url: 'https://wa.me/2250574339012', is_active: true },
        { platform: 'instagram', url: 'https://instagram.com/sanwikita', is_active: true },
        { platform: 'tiktok', url: 'https://tiktok.com/@sanwikita', is_active: true },
      ],
      custom_links: [
        {
          title: 'Visiter l’atelier à Grand-Bassam',
          url: 'https://cal.com/sanwikita',
          description: 'Sur rendez-vous du mardi au samedi',
          type: 'appointment',
          is_active: true,
        },
        {
          title: 'Boutique Pagnes & Accessoires Kita',
          url: 'https://sanwikita.ci/boutique',
          description: 'Livraison Côte d’Ivoire & international',
          type: 'shop',
          is_active: true,
        },
        {
          title: 'Commandes sur-mesure (Événements)',
          url: 'https://sanwikita.ci/sur-mesure',
          description: 'Dots, mariages et cadeaux d’affaires',
          type: 'portfolio',
          is_active: true,
        },
      ],
    },
  },
  {
    id: 'senoufo_persona',
    label: 'Soro Pénatigue (Sénoufo)',
    sector: 'Galerie & Art de Korhogo',
    recommendedTemplate: 'senoufo',
    profile: {
      name: 'Soro Pénatigue',
      full_name: 'Soro Pénatigue',
      profile_name: 'Soro Pénatigue',
      job_title: 'Fondateur & Curateur d’Art',
      company: 'Atelier Korhogo Contemporain',
      bio: 'Toiles peintes de Korhogo, mobilier en bois sculpté et décoration d’intérieur inspirée du savoir-faire Sénoufo.',
      location: 'Korhogo · Abidjan',
      phone: '+225 07 62 19 40 80',
      whatsapp: '+2250762194080',
      email: 'galerie@korhogocontemporain.ci',
      image_url: '/assets/cultures/persona-senoufo.jpg',
      cover_image_url: '',
      custom_url: 'atelier-korhogo',
      username: 'atelier-korhogo',
      social_links: [
        { platform: 'whatsapp', url: 'https://wa.me/2250762194080', is_active: true },
        { platform: 'instagram', url: 'https://instagram.com/atelierkorhogo', is_active: true },
        { platform: 'facebook', url: 'https://facebook.com/atelierkorhogo', is_active: true },
      ],
      custom_links: [
        {
          title: 'Catalogue Toiles de Korhogo 2026',
          url: 'https://korhogocontemporain.ci/toiles',
          description: 'Pièces signées par nos maîtres peintres',
          type: 'shop',
          is_active: true,
        },
        {
          title: 'Visite privée de la galerie',
          url: 'https://cal.com/atelierkorhogo',
          description: 'Abidjan Cocody ou Korhogo',
          type: 'appointment',
          is_active: true,
        },
        {
          title: 'Projets hôtels & architecture',
          url: 'https://korhogocontemporain.ci/projets',
          type: 'portfolio',
          is_active: true,
        },
      ],
    },
  },
  {
    id: 'baoule_persona',
    label: 'Aya Kouadio (Baoulé)',
    sector: 'Haute Couture & Conseil',
    recommendedTemplate: 'baoule',
    profile: {
      name: 'Aya Kouadio',
      full_name: 'Aya Kouadio',
      profile_name: 'Aya Kouadio',
      job_title: 'Directrice Fondatrice',
      company: 'Maison Tiébissou Prestige',
      bio: 'Valorisation du pagne tissé Baoulé dans la mode exécutive, l’événementiel diplomatique et l’art de recevoir.',
      location: 'Yamoussoukro · Abidjan',
      phone: '+225 07 11 85 32 44',
      whatsapp: '+2250711853244',
      email: 'direction@tiebissouprestige.ci',
      image_url: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=800&auto=format&fit=crop',
      cover_image_url: '',
      custom_url: 'aya-kouadio',
      username: 'aya-kouadio',
      social_links: [
        { platform: 'whatsapp', url: 'https://wa.me/2250711853244', is_active: true },
        { platform: 'linkedin', url: 'https://linkedin.com/in/ayakouadio', is_active: true },
        { platform: 'instagram', url: 'https://instagram.com/tiebissouprestige', is_active: true },
      ],
      custom_links: [
        {
          title: 'Collection Pagne Baoulé Royal',
          url: 'https://tiebissouprestige.ci/collection',
          description: 'Tissages exclusifs bleu nuit, blanc & or',
          type: 'shop',
          is_active: true,
        },
        {
          title: 'Réserver un rendez-vous privé',
          url: 'https://cal.com/tiebissouprestige',
          description: 'Showroom Yamoussoukro & Abidjan',
          type: 'appointment',
          is_active: true,
        },
        {
          title: 'Dossier Presse & Partenariats',
          url: 'https://tiebissouprestige.ci/presse',
          type: 'website',
          is_active: true,
        },
      ],
    },
  },
  {
    id: 'bete_persona',
    label: 'Gnahoré Digbeu (Bété)',
    sector: 'Création, Musique & Culture',
    recommendedTemplate: 'bete',
    profile: {
      name: 'Gnahoré Digbeu',
      full_name: 'Gnahoré Digbeu',
      profile_name: 'Gnahoré Digbeu',
      job_title: 'Directeur Artistique & Producteur',
      company: 'Atelier Gagnoa Créations',
      bio: 'Production culturelle, design textile en écorce Tapa et scénographie contemporaine portée par l’énergie de l’Ouest ivoirien.',
      location: 'Gagnoa · Abidjan',
      phone: '+225 05 44 76 19 02',
      whatsapp: '+2250544761902',
      email: 'booking@gagnoacreations.ci',
      image_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=800&auto=format&fit=crop',
      cover_image_url: '',
      custom_url: 'gnahore-digbeu',
      username: 'gnahore-digbeu',
      social_links: [
        { platform: 'whatsapp', url: 'https://wa.me/2250544761902', is_active: true },
        { platform: 'instagram', url: 'https://instagram.com/gagnoacreations', is_active: true },
        { platform: 'youtube', url: 'https://youtube.com/@gagnoacreations', is_active: true },
      ],
      custom_links: [
        {
          title: 'Booking Spectacles & Direction Artistique',
          url: 'https://cal.com/gagnoacreations',
          description: 'Événements, festivals et collaborations',
          type: 'appointment',
          is_active: true,
        },
        {
          title: 'Éditions Limitées Tapa & Art',
          url: 'https://gagnoacreations.ci/boutique',
          description: 'Pièces originales issues de Gagnoa',
          type: 'shop',
          is_active: true,
        },
        {
          title: 'Portfolio & Scénographies',
          url: 'https://gagnoacreations.ci/portfolio',
          type: 'portfolio',
          is_active: true,
        },
      ],
    },
  },
  {
    id: 'dioula_persona',
    label: 'Ibrahim Cissé (Dioula)',
    sector: 'Négoce, Bazin & Import-Export',
    recommendedTemplate: 'dioula',
    profile: {
      name: 'Ibrahim Cissé',
      full_name: 'Ibrahim Cissé',
      profile_name: 'Ibrahim Cissé',
      job_title: 'Président Fondateur',
      company: 'Maison Kong Indigo & Négoce',
      bio: 'Distribution de Bazin brodé haut de gamme, teinture indigo artisanale et partenariats commerciaux en Afrique de l’Ouest.',
      location: 'Kong · Treichville, Abidjan',
      phone: '+225 07 09 54 88 15',
      whatsapp: '+2250709548815',
      email: 'contact@kongindigo.ci',
      image_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=800&auto=format&fit=crop',
      cover_image_url: '',
      custom_url: 'ibrahim-cisse',
      username: 'ibrahim-cisse',
      social_links: [
        { platform: 'whatsapp', url: 'https://wa.me/2250709548815', is_active: true },
        { platform: 'linkedin', url: 'https://linkedin.com/in/ibrahimcisse', is_active: true },
        { platform: 'facebook', url: 'https://facebook.com/kongindigo', is_active: true },
      ],
      custom_links: [
        {
          title: 'Catalogue Bazin & Indigo 2026',
          url: 'https://kongindigo.ci/catalogue',
          description: 'Gros, demi-gros et pièces sur-mesure',
          type: 'shop',
          is_active: true,
        },
        {
          title: 'Prendre rendez-vous commercial',
          url: 'https://cal.com/kongindigo',
          description: 'Abidjan, Korhogo, Bamako & Dakar',
          type: 'appointment',
          is_active: true,
        },
        {
          title: 'Site Officiel Maison Kong',
          url: 'https://kongindigo.ci',
          type: 'website',
          is_active: true,
        },
      ],
    },
  },
  // --- STRESS TESTS (CAS LIMITES QA) ---
  {
    id: 'stress_minimal',
    label: 'Test : Profil Minimal',
    sector: 'Cas limite · Sans photo ni liens',
    recommendedTemplate: 'editorial',
    isStressTest: true,
    stressNote: 'Vérifie le monogramme initiales, les espaces vides et l’équilibre vertical sans photo ni liens.',
    profile: {
      name: 'Koffi Renaud',
      full_name: 'Koffi Renaud',
      profile_name: 'Koffi Renaud',
      job_title: 'Consultant',
      company: '',
      bio: '',
      location: '',
      phone: '+225 07 00 00 00 00',
      whatsapp: '',
      email: 'renaud@exemple.ci',
      image_url: '',
      cover_image_url: '',
      custom_url: 'koffi-renaud',
      username: 'koffi-renaud',
      social_links: [],
      custom_links: [],
    },
  },
  {
    id: 'stress_extreme',
    label: 'Test : Contenu Extrême',
    sector: 'Cas limite · Nom long + 6 liens + 7 réseaux',
    recommendedTemplate: 'bento',
    isStressTest: true,
    stressNote: 'Vérifie la typographie fluide (fluid), la gestion des noms longs, les débordements horizontaux et le scroll.',
    profile: {
      name: 'Jean-Baptiste Kouamé-Assoumanou',
      full_name: 'Jean-Baptiste Kouamé-Assoumanou',
      profile_name: 'Jean-Baptiste Kouamé-Assoumanou',
      job_title: 'Directeur Transformation Digitale & Partenariats Stratégiques Afrique de l’Ouest',
      company: 'Compagnie Internationale d’Innovation & Conseils',
      bio: 'Accompagnement de bout en bout des groupes industriels, institutions financières et startups technologiques dans le déploiement de leurs stratégies numériques, commerciales et d’expérience client sur 8 pays.',
      location: 'Abidjan · Dakar · Casablanca · Paris',
      phone: '+225 07 88 99 00 11',
      whatsapp: '+2250788990011',
      email: 'jean-baptiste.kouame-assoumanou@groupe-ciic.com',
      image_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=800&auto=format&fit=crop',
      cover_image_url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1200&auto=format&fit=crop',
      custom_url: 'jb-kouame-assoumanou',
      username: 'jb-kouame-assoumanou',
      social_links: [
        { platform: 'whatsapp', url: 'https://wa.me/2250788990011', is_active: true },
        { platform: 'linkedin', url: 'https://linkedin.com', is_active: true },
        { platform: 'instagram', url: 'https://instagram.com', is_active: true },
        { platform: 'twitter', url: 'https://x.com', is_active: true },
        { platform: 'youtube', url: 'https://youtube.com', is_active: true },
        { platform: 'tiktok', url: 'https://tiktok.com', is_active: true },
        { platform: 'facebook', url: 'https://facebook.com', is_active: true },
      ],
      custom_links: [
        {
          title: 'Prendre rendez-vous exécutif (Abidjan ou Visio)',
          url: 'https://cal.com/exemple',
          description: 'Sessions stratégiques de 45 min avec notre équipe dirigeante',
          type: 'appointment',
          is_active: true,
        },
        {
          title: 'Télécharger le rapport annuel Transformation 2026',
          url: 'https://exemple.com/rapport',
          description: 'Étude complète sur 140 entreprises en zone UEMOA',
          type: 'portfolio',
          is_active: true,
        },
        {
          title: 'Catalogue des formations dirigeants & équipes',
          url: 'https://exemple.com/formations',
          description: 'Programmes certifiants intra-entreprise',
          type: 'shop',
          is_active: true,
        },
        {
          title: 'Portail Institutionnel du Groupe',
          url: 'https://exemple.com',
          description: 'Actualités, filiales et gouvernance',
          type: 'website',
          is_active: true,
        },
        {
          title: 'Rejoindre nos conférences mensuelles',
          url: 'https://exemple.com/events',
          description: 'Prochaine édition : 24 janvier au Sofitel Ivoire',
          type: 'other',
          is_active: true,
        },
        {
          title: 'Contacter le secrétariat de direction',
          url: 'https://exemple.com/contact',
          description: 'Pour presse, interventions et partenariats',
          type: 'contact',
          is_active: true,
        },
      ],
    },
  },
  {
    id: 'stress_no_whatsapp',
    label: 'Test : Sans WhatsApp / Tél',
    sector: 'Cas limite · Repli des CTA principaux',
    recommendedTemplate: 'boutique',
    isStressTest: true,
    stressNote: 'Vérifie comment Boutique, Organique, Suisse et Carte adaptent leurs boutons sans téléphone ni WhatsApp.',
    profile: {
      name: 'Nadia Traoré',
      full_name: 'Nadia Traoré',
      profile_name: 'Nadia Traoré',
      job_title: 'Illustratrice & Artiste Digitale',
      company: 'Atelier Nadia',
      bio: 'Commandes personnalisées, tirages d’art limités et direction artistique uniquement par e-mail.',
      location: 'Abidjan',
      phone: '',
      whatsapp: '',
      email: 'bonjour@ateliernadia.art',
      image_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=800&auto=format&fit=crop',
      cover_image_url: '',
      custom_url: 'atelier-nadia',
      username: 'atelier-nadia',
      social_links: [
        { platform: 'instagram', url: 'https://instagram.com/ateliernadia', is_active: true },
        { platform: 'twitter', url: 'https://x.com/ateliernadia', is_active: true },
      ],
      custom_links: [
        {
          title: 'Boutique de tirages d’art',
          url: 'https://ateliernadia.art/shop',
          description: 'Éditions limitées signées',
          type: 'shop',
          is_active: true,
        },
        {
          title: 'Galerie complète',
          url: 'https://ateliernadia.art',
          type: 'portfolio',
          is_active: true,
        },
      ],
    },
  },
]

export interface CuratedPalette {
  id: string
  label: string
  primary: string
  secondary: string
}

/** Palettes rapides harmonieuses pour tester chaque template en 1 clic */
export const TEMPLATE_CURATED_PALETTES: Record<TemplateId, CuratedPalette[]> = {
  editorial: [
    { id: 'ed-orig', label: 'Papier Crème', primary: '#f6f3ee', secondary: '#9a5b34' },
    { id: 'ed-encre', label: 'Encre Nuit', primary: '#13151a', secondary: '#d99b66' },
    { id: 'ed-sauge', label: 'Lin Sauge', primary: '#f1f3ee', secondary: '#3f5f4b' },
    { id: 'ed-bordeaux', label: 'Ivoire & Vin', primary: '#faf7f5', secondary: '#7c2438' },
  ],
  carte: [
    { id: 'ca-orig', label: 'Marine & Or', primary: '#0e1a2b', secondary: '#c9a45c' },
    { id: 'ca-obsidienne', label: 'Obsidienne', primary: '#111114', secondary: '#f97316' },
    { id: 'ca-foret', label: 'Émeraude Pro', primary: '#0f2922', secondary: '#d4af63' },
    { id: 'ca-clair', label: 'Albâtre', primary: '#ffffff', secondary: '#111827' },
  ],
  bento: [
    { id: 'be-orig', label: 'Craie & Lime', primary: '#f2f2ef', secondary: '#c8f169' },
    { id: 'be-dark', label: 'Carbone & Mandarine', primary: '#111216', secondary: '#f97316' },
    { id: 'be-bleu', label: 'Glacier & Cobalt', primary: '#eef2f7', secondary: '#2563eb' },
    { id: 'be-corail', label: 'Sable & Corail', primary: '#f7f3ee', secondary: '#e85d3f' },
  ],
  noir_luxe: [
    { id: 'nl-orig', label: 'Noir & Or', primary: '#0a0a0a', secondary: '#c9a96e' },
    { id: 'nl-emeraude', label: 'Velours Vert', primary: '#081813', secondary: '#d6b475' },
    { id: 'nl-ivoire', label: 'Maison Ivoire', primary: '#f7f4ee', secondary: '#8c6a32' },
    { id: 'nl-nuit', label: 'Bleu Minuit', primary: '#0b1020', secondary: '#d8be89' },
  ],
  immersif: [
    { id: 'im-orig', label: 'Espresso & Or', primary: '#0d0b09', secondary: '#ffd166' },
    { id: 'im-graphite', label: 'Graphite & Corail', primary: '#121318', secondary: '#ff6b4a' },
    { id: 'im-ocean', label: 'Abysse & Cyan', primary: '#071520', secondary: '#38bdf8' },
    { id: 'im-foret', label: 'Nuit & Menthe', primary: '#0a1612', secondary: '#6ee7b7' },
  ],
  boutique: [
    { id: 'bo-orig', label: 'Terre & Forêt', primary: '#c2562d', secondary: '#1f7a45' },
    { id: 'bo-noir', label: 'Studio Noir', primary: '#141417', secondary: '#f97316' },
    { id: 'bo-cacao', label: 'Cacao & Or', primary: '#4a2c1d', secondary: '#b47624' },
    { id: 'bo-cobalt', label: 'Outremer', primary: '#1d4ed8', secondary: '#0f172a' },
  ],
  organique: [
    { id: 'or-orig', label: 'Argile & Lin', primary: '#efe6da', secondary: '#8a5a44' },
    { id: 'or-olivier', label: 'Sauge & Olivier', primary: '#edf0e9', secondary: '#4d6b53' },
    { id: 'or-nuit', label: 'Cèdre Sombre', primary: '#1d1916', secondary: '#c99b7c' },
    { id: 'or-rose', label: 'Poudre & Terracotta', primary: '#f6ede9', secondary: '#a45448' },
  ],
  suisse: [
    { id: 'su-orig', label: 'Blanc & Vermillon', primary: '#ffffff', secondary: '#d6371f' },
    { id: 'su-cobalt', label: 'Papier & Klein', primary: '#fafafa', secondary: '#0047ab' },
    { id: 'su-noir', label: 'Affiche Noire', primary: '#0d0d0f', secondary: '#f97316' },
    { id: 'su-creme', label: 'Journal & Émeraude', primary: '#f5f4ef', secondary: '#0d7a5f' },
  ],
  badge_vip: [
    { id: 'bv-orig', label: 'Ardoise & Acier', primary: '#e9edf3', secondary: '#0f172a' },
    { id: 'bv-orange', label: 'Pass Ofika', primary: '#f4f4f5', secondary: '#ea580c' },
    { id: 'bv-nuit', label: 'VIP Nocturne', primary: '#0b0d12', secondary: '#f97316' },
    { id: 'bv-emeraude', label: 'Conférence Vert', primary: '#edf3f0', secondary: '#0f4c3a' },
  ],
  cabinet: [
    { id: 'cb-orig', label: 'Vert Anglais & Or', primary: '#14332a', secondary: '#b8944f' },
    { id: 'cb-marine', label: 'Banque Privée', primary: '#10203a', secondary: '#c8a35f' },
    { id: 'cb-bordeaux', label: 'Notaire Bordeaux', primary: '#3d141c', secondary: '#d1a85c' },
    { id: 'cb-anthracite', label: 'Anthracite Sobre', primary: '#1c1e22', secondary: '#c59b49' },
  ],
  pop_atelier: [
    { id: 'pa-orig', label: 'Papier & Mandarine', primary: '#fffdf4', secondary: '#ff5c28' },
    { id: 'pa-cobalt', label: 'Crème & Cobalt', primary: '#f9fafb', secondary: '#2563eb' },
    { id: 'pa-citron', label: 'Noir & Lime', primary: '#111114', secondary: '#c8f169' },
    { id: 'pa-magenta', label: 'Atelier Corail', primary: '#fff7f5', secondary: '#e11d48' },
  ],
  diptyque: [
    { id: 'dp-orig', label: 'Bleu Nuit & Sable', primary: '#1d3557', secondary: '#d4a373' },
    { id: 'dp-terra', label: 'Terracotta & Or', primary: '#8c3b23', secondary: '#e9c46a' },
    { id: 'dp-foret', label: 'Forêt & Lin', primary: '#1b4332', secondary: '#d8b67b' },
    { id: 'dp-obsidienne', label: 'Obsidienne & Cuivre', primary: '#141418', secondary: '#df8c57' },
  ],
  royal_agni: [
    { id: 'ra-orig', label: 'Pétrole & Or Kita', primary: '#062d42', secondary: '#f5b700' },
    { id: 'ra-ebene', label: 'Ébène & Or Royal', primary: '#120e0a', secondary: '#e8b63a' },
    { id: 'ra-emeraude', label: 'Émeraude & Or', primary: '#0a291f', secondary: '#f5b700' },
    { id: 'ra-ivoire', label: 'Ivoire & Or Kita', primary: '#faf6ee', secondary: '#b47612' },
  ],
  tissage_akan: [
    { id: 'ta-orig', label: 'Blanc & Orange Terre', primary: '#ffffff', secondary: '#d94e1f' },
    { id: 'ta-creme', label: 'Crème & Carmin', primary: '#fdf9f3', secondary: '#b91c1c' },
    { id: 'ta-foret', label: 'Blanc & Vert Vannerie', primary: '#ffffff', secondary: '#15803d' },
    { id: 'ta-nuit', label: 'Nocturne & Mandarine', primary: '#161311', secondary: '#f97316' },
  ],
  senoufo: [
    { id: 'se-orig', label: 'Sable & Terre', primary: '#dccab3', secondary: '#5c3818' },
    { id: 'se-charbon', label: 'Sable & Charbon', primary: '#e2d2bc', secondary: '#1c1815' },
    { id: 'se-ocre', label: 'Ivoire & Ocre', primary: '#f4ebe0', secondary: '#8b3e1a' },
    { id: 'se-nuit', label: 'Nocturne & Sable', primary: '#1c140e', secondary: '#d9b589' },
  ],
  baoule: [
    { id: 'ba-orig', label: 'Blanc & Cobalt Or', primary: '#ffffff', secondary: '#0d3b7a' },
    { id: 'ba-carmin', label: 'Blanc & Carmin Royal', primary: '#ffffff', secondary: '#9f1239' },
    { id: 'ba-nuit', label: 'Bleu Nuit & Or', primary: '#0c162a', secondary: '#f5b700' },
    { id: 'ba-emeraude', label: 'Blanc & Émeraude', primary: '#ffffff', secondary: '#0f5c47' },
  ],
  bete: [
    { id: 'bt-orig', label: 'Ébène & Rouge Masque', primary: '#181210', secondary: '#c43c26' },
    { id: 'bt-cuivre', label: 'Obsidienne & Cuivre', primary: '#14100e', secondary: '#d89b4c' },
    { id: 'bt-bordeaux', label: 'Bordeaux Profond', primary: '#240f12', secondary: '#e05336' },
    { id: 'bt-creme', label: 'Crème & Bordeaux', primary: '#f8f2ea', secondary: '#7a1c1c' },
  ],
  dioula: [
    { id: 'di-orig', label: 'Galerie N&B & Rouge', primary: '#ffffff', secondary: '#b91c1c' },
    { id: 'di-or', label: 'Blanc & Or Galerie', primary: '#ffffff', secondary: '#b07b1f' },
    { id: 'di-encre', label: 'Monochrome Pur', primary: '#ffffff', secondary: '#111111' },
    { id: 'di-nuit', label: 'Noir & Carmin', primary: '#121214', secondary: '#ef4444' },
  ],
}

export function getPersonaById(personaId?: string | null): StudioPersonaPreset {
  return STUDIO_PERSONAS.find((p) => p.id === personaId) || STUDIO_PERSONAS[0]
}

export function createStudioProfileFromPersona(
  personaId?: string | null,
  templateId?: TemplateId
): StudioProfileData {
  const persona = getPersonaById(personaId)
  const chosenTemplate = templateId ?? persona.recommendedTemplate
  return {
    id: 'preview',
    ...persona.profile,
    social_links: persona.profile.social_links.map((s) => ({ ...s })),
    custom_links: persona.profile.custom_links.map((l) => ({ ...l })),
    design_choice: chosenTemplate,
    is_active: true,
    is_public: true,
    display_reviews: false,
    theme_settings: {},
  }
}

/** Calcule le ratio de contraste WCAG 2.1 entre deux couleurs hexa (de 1 à 21). */
export function computeContrastRatio(hexA: string, hexB: string): number {
  const toLuminance = (hex: string) => {
    let h = safeHex(hex, '#000000').replace('#', '')
    if (h.length === 3) h = h.split('').map((c) => c + c).join('')
    const n = parseInt(h, 16)
    const channels = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      const c = v / 255
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
    })
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
  }
  const l1 = toLuminance(hexA)
  const l2 = toLuminance(hexB)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

export function getContrastLevel(ratio: number): {
  level: 'AAA' | 'AA' | 'AA Large' | 'Insuffisant'
  ok: boolean
} {
  if (ratio >= 7) return { level: 'AAA', ok: true }
  if (ratio >= 4.5) return { level: 'AA', ok: true }
  if (ratio >= 3) return { level: 'AA Large', ok: true }
  return { level: 'Insuffisant', ok: false }
}

/** Valide une URL d'image (http/https, chemin local /, ou data:image safe). */
export function sanitizeStudioImageUrl(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('/')) return trimmed
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (/^data:image\/(png|jpeg|jpg|webp|avif);base64,/i.test(trimmed)) return trimmed
  return ''
}

/** Valide un slug public Ofika avant requête API. */
export function sanitizePublicSlug(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\/[^/]+\//i, '')
    .replace(/^@/, '')
    .replace(/^\/+/, '')
    .split(/[?#]/)[0]
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 80)
}

export interface StudioPreviewQueryOptions {
  template: TemplateId
  personaId?: string
  realSlug?: string
  primaryColor?: string
  secondaryColor?: string
  showPhoto?: boolean
  showCover?: boolean
  showContacts?: boolean
  showSwitcher?: boolean
  embedded?: boolean
  draftKey?: string
}

export function buildStudioPreviewPath(opts: StudioPreviewQueryOptions): string {
  const params = new URLSearchParams()
  params.set('template', resolveTemplateId(opts.template))
  if (opts.realSlug) {
    const clean = sanitizePublicSlug(opts.realSlug)
    if (clean) params.set('slug', clean)
  } else if (opts.personaId) {
    params.set('persona', getPersonaById(opts.personaId).id)
  }
  const p = safeHex(opts.primaryColor, '')
  const s = safeHex(opts.secondaryColor, '')
  if (p) params.set('primary', p)
  if (s) params.set('secondary', s)
  if (opts.showPhoto === false) params.set('photo', '0')
  if (opts.showCover === false) params.set('cover', '0')
  if (opts.showContacts === false) params.set('contacts', '0')
  if (opts.showSwitcher) params.set('switcher', '1')
  if (opts.embedded) params.set('embedded', '1')
  if (opts.draftKey) params.set('draft', opts.draftKey.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32))
  return `/studio/preview?${params.toString()}`
}

export function parseStudioTemplateParam(value?: string | null): TemplateId {
  if (isCurrentTemplate(value)) return value
  return DEFAULT_TEMPLATE
}

export function getTemplateSummary(id: TemplateId) {
  const info = TEMPLATES.find((t) => t.id === id) || TEMPLATES[0]
  const defaults = getTemplateColorDefaults(id)
  return { ...info, defaults }
}
