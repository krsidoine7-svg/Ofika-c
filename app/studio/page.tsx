import { Suspense } from 'react'
import type { Metadata } from 'next'
import { PublicProfileStudio } from '@/components/studio/PublicProfileStudio'

export const metadata: Metadata = {
  title: 'Studio Profils Publics — Test Condition Réelle | Ofika',
  description:
    'Testez en condition réelle les 18 designs de profils publics Ofika sur mobile, tablette, ordinateur et directement sur votre smartphone.',
  robots: { index: false, follow: false },
}

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="h-[100dvh] w-full bg-[#f5f6f8] flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-neutral-200 border-t-neutral-900 animate-spin" />
        </div>
      }
    >
      <PublicProfileStudio />
    </Suspense>
  )
}
