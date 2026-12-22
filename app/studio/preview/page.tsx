import { Suspense } from 'react'
import type { Metadata } from 'next'
import { StudioPreviewClient } from '@/components/studio/StudioPreviewClient'

export const metadata: Metadata = {
  title: 'Aperçu Condition Réelle | Studio Profils Publics Ofika',
  description: 'Rendu plein écran en condition réelle des 18 designs de profils publics Ofika.',
  robots: { index: false, follow: false },
}

export default function StudioPreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] bg-white flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-neutral-200 border-t-neutral-900 animate-spin" />
        </div>
      }
    >
      <StudioPreviewClient />
    </Suspense>
  )
}
