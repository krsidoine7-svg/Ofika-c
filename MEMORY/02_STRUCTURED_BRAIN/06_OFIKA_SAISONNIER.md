# 🗂️ Fiche Technique 06 : OFIKA Saisonnier (Ambiances & Console Admin 1-Clic)

> **Date de rédaction** : 13 Décembre 2026  
> **Statut** : Validé & Compilé (`npm run build` Code 0)  
> **Modules Associés** : `MOD-SAIS-01`, `MOD-SAIS-02`, `MOD-SAIS-03`, `MOD-SAIS-04` (`M01`–`M07`)

---

## 1. Moteur & Calendrier des Saisons (`lib/config/seasons.ts`)
- **6 ambiances saisonnières + mode Neutre (`neutral`)** :
  - `noel` (Fin d'année / Noël)
  - `saint-valentin` (Saint-Valentin)
  - `printemps` (Printemps)
  - `ete` (Été)
  - `rentree` (Rentrée Pro)
  - `automne` (Automne / Black Friday)
- **Modes de pilotage** : `auto` (détection automatique par date), `manual` (saison forcée depuis l'admin), `off` (mode neutre sans habillage).
- **Sécurité** : validation stricte par liste blanche (`VALID_SEASON_MODES`, `VALID_ACTIVE_SEASONS`) et assainissement via `sanitizeSeasonalConfig()`. Aperçu privé possible sur l'accueil via `?saison=...`.

---

## 2. Composants Visuels & Animations Accueil
- **Actifs SVG légers** ([SeasonalSvgAssets.tsx](file:///C:/Users/Toto.ADMINISTRATOR/Desktop/Ofika-c-main/components/seasonal/SeasonalSvgAssets.tsx)) : ornements pour titres et boutons CTA, particules vectorielles flottantes et motifs de coin au scroll, sans emoji.
- **Contexte & Décorateurs** (`SeasonalContext.tsx`, `SeasonalDecorators.tsx`, keyframes dans [app/globals.css](file:///C:/Users/Toto.ADMINISTRATOR/Desktop/Ofika-c-main/app/globals.css)) : intégration sur [app/page.tsx](file:///C:/Users/Toto.ADMINISTRATOR/Desktop/Ofika-c-main/app/page.tsx) et [ModernHero.tsx](file:///C:/Users/Toto.ADMINISTRATOR/Desktop/Ofika-c-main/components/landing/ModernHero.tsx) avec prise en charge de `prefers-reduced-motion` et rendu transparent aux clics (`pointer-events: none`).

---

## 3. API & Console d'Administration 1-Clic
- **Route publique** : `GET /api/public/season` (`app/api/public/season/route.ts`) lit la clé `seasonal_config` dans `system_config` avec repli silencieux sur `DEFAULT_SEASONAL_CONFIG`.
- **Route admin sécurisée** : `GET` / `PUT /api/admin/season` (`app/api/admin/season/route.ts`) protégée par `requireStaff()` et journalisée via `AuditService.log()`.
- **Interface Admin** : `/dashboard/admin/seasons` ([app/dashboard/admin/seasons/page.tsx](file:///C:/Users/Toto.ADMINISTRATOR/Desktop/Ofika-c-main/app/dashboard/admin/seasons/page.tsx)) accessible depuis le lien « Saisons & Animations » dans [admin-sidebar.tsx](file:///C:/Users/Toto.ADMINISTRATOR/Desktop/Ofika-c-main/components/admin-sidebar.tsx).
