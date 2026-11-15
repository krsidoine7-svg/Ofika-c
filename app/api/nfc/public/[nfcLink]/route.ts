import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/service-role'

export const dynamic = 'force-dynamic'


export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ nfcLink: string }> }
) {
  try {
    const supabase = createAdminClient()
    const { nfcLink } = await params

    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(nfcLink)

    // Récupérer la carte NFC active par son ID ou son lien
    let query = supabase.from('digital_nfc_cards').select('*')
    if (isUUID) {
      query = query.or(`id.eq.${nfcLink},nfc_link.eq.https://ofika.ci/${nfcLink},nfc_link.eq.https://ofika.com/${nfcLink},nfc_link.eq./${nfcLink},nfc_link.eq.${nfcLink},preview_data->>nfc_link.eq.https://ofika.ci/${nfcLink},preview_data->>nfc_link.eq.https://ofika.com/${nfcLink}`)
    } else {
      query = query.or(`nfc_link.eq.https://ofika.ci/${nfcLink},nfc_link.eq.https://ofika.com/${nfcLink},nfc_link.eq./${nfcLink},nfc_link.eq.${nfcLink},preview_data->>nfc_link.eq.https://ofika.ci/${nfcLink},preview_data->>nfc_link.eq.https://ofika.com/${nfcLink}`)
    }

    const { data: searchCard, error: searchError } = await query
      .eq('status', 'active')
      .maybeSingle()
        
    if (searchError || !searchCard) {
      return NextResponse.json(
        { error: 'Carte NFC non trouvée' },
        { status: 404 }
      )
    }

    // Reconstruction du profil public à partir de preview_data
    const p = searchCard.preview_data || {}
    const publicProfile = {
      id: searchCard.id,
      profile_name: searchCard.profile_name || p.profile_name,
      nfc_link: searchCard.nfc_link || p.nfc_link,
      design_choice: searchCard.design_choice || 'design-classic',
      color_theme: searchCard.color_theme || 'black',
      qr_code_url: searchCard.qr_code_url || p.qr_code_url,
      created_at: searchCard.created_at,
      profile_id: searchCard.profile_id,
      full_name: searchCard.full_name || p.full_name,
      company: searchCard.company || p.company,
      job_title: searchCard.job_title || p.job_title,
      bio: p.bio,
      phone: searchCard.phone || p.phone,
      email: searchCard.email || p.email,
      location: p.location,
      instagram: p.instagram,
      tiktok: p.tiktok,
      linkedin: p.linkedin,
      other_links: p.other_links,
      whatsapp: p.whatsapp,
      facebook: p.facebook,
      twitter: p.twitter,
      website: p.website || searchCard.website,
      logo_url: searchCard.logo_url || p.logo_url,
      profile_photo_url: searchCard.profile_photo_url || p.profile_photo_url,
      custom_links: p.custom_links,
      social_links: p.social_links,
      card_type: searchCard.card_type,
      status: searchCard.status,
      updated_at: searchCard.updated_at,
      username: searchCard.username || searchCard.custom_url || p.username || p.custom_url || '',
      custom_url: searchCard.custom_url || p.custom_url || ''
    }

    return NextResponse.json(publicProfile)

  } catch (error) {
    console.error('Error fetching NFC public profile:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du profil' },
      { status: 500 }
    )
  }
}
