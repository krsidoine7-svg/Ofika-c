'use client'

import React from 'react'
import type { ActiveSeasonId } from '@/lib/config/seasons'

interface SvgAssetProps {
  season: ActiveSeasonId
  className?: string
  variant?: number
}

/**
 * M02 — Bibliothèque d'Éléments Visuels SVG Légers
 * Dessins vectoriels géométriques sur-mesure (poids minimal, netteté Retina, zéro émoji).
 */

/**
 * Ornement discret posé au coin d'un bouton ou à côté d'un titre clé (M04).
 */
export function SeasonalOrnamentSvg({ season, className = 'w-5 h-5' }: SvgAssetProps) {
  switch (season) {
    case 'noel':
      // Bonnet festif stylisé & épuré (ligne rouge rubis + pompon blanc/or)
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 19C6.5 11.5 11.5 6.5 18.5 6C20.5 5.9 22.5 7 23.5 9C21 9.5 19 11 19 13.5C19 15.5 20.5 17 22 18.5L5 19Z"
            fill="#B91C1C"
            stroke="#991B1B"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <rect x="3.5" y="17.8" width="19.5" height="4.4" rx="2.2" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
          <circle cx="22.8" cy="10.2" r="2.6" fill="#FDE68A" stroke="#D97706" strokeWidth="1" />
        </svg>
      )

    case 'saint-valentin':
      // Cœur géométrique fin double trait
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 20.2C12 20.2 4 14.9 4 9.2C4 6.5 6.1 4.5 8.6 4.5C10.2 4.5 11.4 5.3 12 6.5C12.6 5.3 13.8 4.5 15.4 4.5C17.9 4.5 20 6.5 20 9.2C20 14.9 12 20.2 12 20.2Z"
            fill="#BE185D"
            stroke="#9D174D"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M16.5 7.5C17.2 8 17.5 8.8 17.4 9.6" stroke="#FCE7F3" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      )

    case 'printemps':
      // Fleur minimaliste à 5 pétales
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="6.2" r="3" fill="#10B981" fillOpacity="0.9" />
          <circle cx="17.5" cy="10.2" r="3" fill="#10B981" fillOpacity="0.85" />
          <circle cx="15.4" cy="16.6" r="3" fill="#059669" fillOpacity="0.9" />
          <circle cx="8.6" cy="16.6" r="3" fill="#059669" fillOpacity="0.9" />
          <circle cx="6.5" cy="10.2" r="3" fill="#10B981" fillOpacity="0.85" />
          <circle cx="12" cy="12" r="2.6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1" />
        </svg>
      )

    case 'ete':
      // Soleil géométrique épuré
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="4.6" fill="#F59E0B" stroke="#D97706" strokeWidth="1.2" />
          <path
            d="M12 2.5V5M12 19V21.5M2.5 12H5M19 12H21.5M5.3 5.3L7.1 7.1M16.9 16.9L18.7 18.7M18.7 5.3L16.9 7.1M7.1 16.9L5.3 18.7"
            stroke="#D97706"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      )

    case 'rentree':
      // Étoile d'élan 4 branches pro
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z"
            fill="#1D4ED8"
            stroke="#1E40AF"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <circle cx="18.5" cy="5.5" r="1.4" fill="#F97316" />
        </svg>
      )

    case 'automne':
      // Feuille cuivrée minimaliste
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M18.8 4.2C12 4.2 6.8 8.3 5.7 15.2C5.5 16.6 6.2 17.8 7.6 18C14.5 18.8 19.3 13.7 19.6 5.6C19.6 4.8 19.3 4.2 18.8 4.2Z"
            fill="#C2410C"
            stroke="#9A3412"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M4.5 19.5C8.5 15.5 12.2 11.8 16.5 7.5" stroke="#FDE68A" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      )
  }
}

/**
 * Éléments qui se promènent doucement dans la page (M03) — 2 variantes alternées par saison.
 */
export function SeasonalParticleSvg({ season, variant = 0, className = 'w-5 h-5' }: SvgAssetProps) {
  const isAlt = variant % 2 === 1

  switch (season) {
    case 'noel':
      if (isAlt) {
        // Étoile scintillante 4 branches
        return (
          <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path
              d="M12 2.5L13.8 10.2L21.5 12L13.8 13.8L12 21.5L10.2 13.8L2.5 12L10.2 10.2L12 2.5Z"
              fill="currentColor"
            />
          </svg>
        )
      }
      // Flocon géométrique cristallin
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2V22M3.34 7L20.66 17M20.66 7L3.34 17M9.5 4.5L12 6.5L14.5 4.5M9.5 19.5L12 17.5L14.5 19.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )

    case 'saint-valentin':
      if (isAlt) {
        return (
          <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path
              d="M12 3.5C15.5 6.5 17.5 10.5 16 14.5C14.8 17.6 11.2 19.2 8.5 17.6C6.1 16.2 6.5 12.2 8.5 9.2C9.8 7.2 11 5.2 12 3.5Z"
              fill="currentColor"
            />
          </svg>
        )
      }
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 19.5C12 19.5 4.5 14.6 4.5 9.3C4.5 6.8 6.4 5 8.8 5C10.3 5 11.4 5.7 12 6.8C12.6 5.7 13.7 5 15.2 5C17.6 5 19.5 6.8 19.5 9.3C19.5 14.6 12 19.5 12 19.5Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      )

    case 'printemps':
      if (isAlt) {
        return (
          <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path
              d="M19 5C12.5 5 7.5 9 6.5 15.5C6.3 16.8 7 17.8 8.3 18C14.8 18.8 19.2 14 19.5 6.2C19.5 5.5 19.3 5 19 5Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M5 19L15 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        )
      }
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="7" r="2.6" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="16.8" cy="10.5" r="2.6" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="15" cy="16.2" r="2.6" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="9" cy="16.2" r="2.6" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="7.2" cy="10.5" r="2.6" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      )

    case 'ete':
      if (isAlt) {
        return (
          <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
            <path d="M12 3V5.5M12 18.5V21M3 12H5.5M18.5 12H21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        )
      }
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3L14 10L21 12L14 14L12 21L10 14L3 12L10 10L12 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      )

    case 'rentree':
      if (isAlt) {
        return (
          <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <rect x="6" y="6" width="12" height="12" rx="3" transform="rotate(45 12 12)" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        )
      }
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3L13.8 10.2L21 12L13.8 13.8L12 21L10.2 13.8L3 12L10.2 10.2L12 3Z" fill="currentColor" />
        </svg>
      )

    case 'automne':
      if (isAlt) {
        return (
          <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path
              d="M12 3L14.5 8L19.5 7.5L16.5 11.5L19 15L14 15.5L12 20.5L10 15.5L5 15L7.5 11.5L4.5 7.5L9.5 8L12 3Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        )
      }
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M18.5 5C12.2 5 7.2 8.8 6.2 15.2C6 16.5 6.8 17.6 8 17.8C14.3 18.6 18.8 13.8 19 6.1C19 5.5 18.8 5 18.5 5Z"
            fill="currentColor"
          />
        </svg>
      )
  }
}

/**
 * Motif latéral discret qui se révèle au scroll sur les bords des sections (M03).
 */
export function SeasonalScrollCornerSvg({ season, className = 'w-16 h-16' }: SvgAssetProps) {
  switch (season) {
    case 'noel':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M8 54C18 36 32 24 54 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="3 4" />
          <path d="M46 12L48 17L53 19L48 21L46 26L44 21L39 19L44 17L46 12Z" fill="currentColor" />
          <circle cx="24" cy="38" r="2.2" fill="currentColor" />
          <circle cx="34" cy="28" r="1.6" fill="currentColor" />
        </svg>
      )
    case 'saint-valentin':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M10 52C20 40 34 32 50 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M46 22C46 22 40 18.2 40 14.3C40 12.4 41.5 11 43.3 11C44.5 11 45.4 11.6 46 12.5C46.6 11.6 47.5 11 48.7 11C50.5 11 52 12.4 52 14.3C52 18.2 46 22 46 22Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      )
    case 'printemps':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M12 52C18 34 30 22 50 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="48" cy="14" r="3" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="34" cy="27" r="2.5" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="22" cy="40" r="2" fill="currentColor" />
        </svg>
      )
    case 'ete':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="46" cy="18" r="8" stroke="currentColor" strokeWidth="1.6" />
          <path d="M32 18H24M46 32V40M36 28L30 34" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    case 'rentree':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M12 48L48 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="4 4" />
          <path d="M48 16L50 22L56 24L50 26L48 32L46 26L40 24L46 22L48 16Z" fill="currentColor" />
        </svg>
      )
    case 'automne':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M12 50C22 36 34 28 50 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M52 12C45 12 39 16 38 23C37.8 24.4 38.6 25.5 40 25.7C47 26.5 52.3 21.5 52.6 13.3C52.6 12.6 52.4 12 52 12Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      )
  }
}
