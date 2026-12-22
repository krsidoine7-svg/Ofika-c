import { NextRequest, NextResponse } from 'next/server'
import { getPublicProfile } from '@/lib/services/public-profile'
import { sanitizePublicSlug } from '@/lib/studio/presets'

export const dynamic = 'force-dynamic'

/**
 * GET /api/studio/profile?slug=<public_slug>
 * Charge uniquement un profil DÉJÀ public et actif (is_public = true, is_active = true)
 * pour le prévisualiser en condition réelle dans le Studio sur les 8 designs.
 */
export async function GET(request: NextRequest) {
  try {
    const rawSlug = request.nextUrl.searchParams.get('slug') || ''
    const slug = sanitizePublicSlug(rawSlug)

    if (!slug || slug.length < 2) {
      return NextResponse.json(
        { error: 'Veuillez indiquer un identifiant de profil valide.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      )
    }

    const profile = await getPublicProfile(slug)

    if (!profile || !profile.is_active) {
      return NextResponse.json(
        { error: 'Aucun profil public actif trouvé pour cet identifiant.' },
        { status: 404, headers: { 'Cache-Control': 'no-store' } }
      )
    }

    // Exposition stricte des seuls champs d'affichage déjà publics sur /[username]
    const safePublicProfile = {
      id: profile.id,
      name: profile.full_name || profile.profile_name || 'Profil Ofika',
      full_name: profile.full_name || profile.profile_name || 'Profil Ofika',
      profile_name: profile.profile_name || profile.full_name || 'Profil Ofika',
      job_title: profile.job_title || '',
      company: profile.company || '',
      bio: profile.bio || '',
      location: profile.location || '',
      phone: profile.phone || '',
      whatsapp: profile.whatsapp || '',
      email: profile.email || '',
      image_url: profile.image_url || '',
      cover_image_url: profile.cover_image_url || '',
      custom_url: slug,
      username: slug,
      design_choice: profile.design_choice || 'editorial',
      is_active: true,
      is_public: true,
      display_reviews: true,
      theme_settings: {
        primary_color: profile.theme_settings?.primary_color,
        secondary_color: profile.theme_settings?.secondary_color,
      },
      social_links: Array.isArray(profile.social_links) ? profile.social_links : [],
      custom_links: Array.isArray(profile.custom_links) ? profile.custom_links : [],
    }

    return NextResponse.json(
      { success: true, profile: safePublicProfile },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (error) {
    console.error('Erreur chargement profil studio:', error)
    return NextResponse.json(
      { error: 'Impossible de charger ce profil pour le moment.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    )
  }
}
