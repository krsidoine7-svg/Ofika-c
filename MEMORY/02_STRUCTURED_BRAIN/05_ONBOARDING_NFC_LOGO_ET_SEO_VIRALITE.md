# 🗂️ Fiche Technique 05 : Onboarding Carte NFC, Rendu Logo Universel, SEO & Sécurité

> **Date de rédaction** : 15 Novembre 2026  
> **Statut** : Validé & Enregistré  
> **Modules Associés** : `MOD-NFC-ONBOARD-REFONTE-02`, `MOD-CARD-SYNC-01`, `MOD-LOGO-DISPLAY-01`, `BUG-HYDRAT-NFC-01`, `MOD-AUTH-AUDIT-01`, `MOD-SEO-01`, `MOD-SEC-03`, `MOD-SEC-04`

---

## 1. Refonte de l'Onboarding Carte NFC (`/onboarding/nfc-card`)
- **Alignement du Stepper (6 étapes)** : Synchronisation exacte dans `NFCCardLayout.tsx` :
  1. *Découverte* (`NFCCardIntroStep.tsx`)
  2. *Coordonnées* (`NFCCardFormStep.tsx`)
  3. *Design* (`NFCCardDesignStepV2.tsx`)
  4. *Profil* (`ProfileSelectionStep.tsx`)
  5. *Compte* (`NFCCardSignupStep.tsx`)
  6. *Prête* (`NFCCardSuccessStep.tsx`)
- **Épuration Graphique** : Remplacement des dégradés rose/orange criards par la charte noble Apple/Linear (noir mat `#0f1115`, blanc pur `#ffffff`, vert émeraude statutaire pour la réassurance).

---

## 2. Rendu Universel des Logos Téléversés sur Cartes NFC
- **Problème Identifié** : 90% des logos d'entreprises fournis par les clients sont des PNG transparents aux graphismes ou textes noirs/sombres. Placés directement sur une carte **Noir Mat** (`#0b0c10`), les pixels noirs devenaient 100% invisibles.
- **Solution Technique Déployée** :
  - **Badge de contraste de luxe en verre dépoli** :
    - Sur finition Noire : `bg-white/10 backdrop-blur-xs border border-white/15 shadow-sm`
    - Sur finition Blanche : `bg-black/5 backdrop-blur-xs border border-black/10 shadow-sm`
  - **Pérennisation des URLs** : Remplacement des `blob:` éphémères par du Base64 pérenne (`FileReader.readAsDataURL`) dans `NFCCardFormStep.tsx`.
  - **Arrêt de rotation & Exposition Recto** : Dès qu'un logo est importé, la carte 3D suspend sa rotation automatique et expose son Recto pour un aperçu immédiat.
  - **Gravure Atelier** : Sauvegarde du logo dans `metadata.custom_logo_url` lors de la commande pour transmission directe à la machine laser.

---

## 3. Synchronisation Totale des Deux Designs Physiques (Design 1 & Design 2)
- **Design 1 (Balance Pro)** :
  - **Recto** : Logo Ofika officiel vectoriel, ondes sans contact NFC, QR Code vectoriel dynamique en bas à droite.
  - **Verso** : Fond noir mat/blanc pur épuré, centré sur le Nom complet et la Fonction de l'utilisateur (zéro logo redondant).
- **Design 2 (Executive Signature)** :
  - **Recto** : Grand logo officiel ou logo d'entreprise personnalisé centré au milieu, ondes NFC discrètes en bas à gauche.
  - **Verso** : QR Code vectoriel centré avec Nom et Fonction calligraphiés.
- **Cohérence** : Parfaite harmonisation entre le visualiseur 3D interactif (`NFCCard3DViewer.tsx`), le composant vectoriel (`CardVisual.tsx`), le tunnel d'achat (`/dashboard/orders/new`) et la console de fabrication admin (`/dashboard/admin/orders`).

---

## 4. Résolution de l'Erreur d'Hydratation SSR (`BUG-HYDRAT-NFC-01`)
- **Cause** : `NFCCard3DViewer` exploitant Framer Motion (`useSpring`, `useTransform`, suivi de souris), le code HTML généré par le serveur Node.js lors du rendu initial différait du DOM dynamique du navigateur.
- **Correction** : Import dynamique côté client sans SSR (`next/dynamic` avec `{ ssr: false }`) dans `NFCCardIntroStep.tsx` et `NFCCardDesignStepV2.tsx`, couplé à une barrière d'état `mounted` dans la page d'onboarding.

---

## 5. Audit Authentification & Unification des Parcours (`MOD-AUTH-AUDIT-01`)
- Remplacement des boutons factices sans lien dans [LoginForm.tsx](file:///c:/Users/Toto.ADMINISTRATOR/Desktop/Ofika-c-main/components/core/auth/LoginForm.tsx) par de véritables liens légaux vers `/terms` et `/privacy`.
- Unification de tous les liens de connexion du site directement vers `/login` (suppression de l'étape intermédiaire `/auth/login`).
- Redirections permanentes Next.js configurées dans [next.config.mjs](file:///c:/Users/Toto.ADMINISTRATOR/Desktop/Ofika-c-main/next.config.mjs) (`/signup` -> `/auth/signup`, `/register` -> `/auth/signup`, `/signin` -> `/login`).

---

## 6. Pack SEO, Open Graph & Viralité WhatsApp (`MOD-SEO-01`)
- **Images de partage 1200×630 garanties** : Déclaration explicite des tableaux `openGraph.images` et `twitter.images` avec dimensions et type PNG sur l'accueil et chaque profil public.
- **Déblocage WebP & Supabase Storage** : Le générateur dynamique [opengraph-image.tsx](file:///c:/Users/Toto.ADMINISTRATOR/Desktop/Ofika-c-main/app/[username]/opengraph-image.tsx) prend désormais en charge les photos de profil au format `.webp`, les avatars Supabase Storage et Google OAuth avec badge prestigieux `OFIKA · CARTE NFC`.
- **Bouton Direct 1-Clic WhatsApp** : Intégration dans `ProfileShareButton.tsx` d'un bouton vert WhatsApp ouvrant directement l'application avec un message d'invitation pré-rempli.

---

## 7. Audit de Sécurité & Défense en Profondeur (`MOD-SEC-03`)
- **Élimination de la clé secrète en dur** : Dans `locust-load-tests/scripts/create_test_users.py`, remplacement de la clé en clair par `os.environ.get("SUPABASE_SERVICE_ROLE_KEY")`.
- **Protection contre l'injection PostgREST** : Dans `lib/services/public-profile.ts`, assainissement strict de `cleanUsername` (`replace(/[^a-zA-Z0-9_\-]/g, '')`) empêchant toute altération des filtres `.or()`.
- **Vérification globale** : Calcul de prix 100% côté serveur, webhooks GeniusPay sécurisés par HMAC-SHA256 avec anti-rejeu et idempotence, contrôle d'accès strict sur `/api/admin/` et zéro vulnérabilité de production sur `npm audit`.

---

## 8. Audit RLS Supabase & Colmatage des Fuites de Données (`MOD-SEC-04`)
- **Audit Exhaustif** : Analyse des 33 tables du schéma public PostgreSQL et des 117 politiques RLS de la base Supabase.
- **5 Fuites de Données Critiques Colmatées en Direct** :
  1. `digital_nfc_cards` : L'ancienne politique `USING (status = 'active')` permettait à n'importe quel internaute non connecté d'extraire la liste complète des cartes (téléphones, emails privés, numéros de puces RFID physiques, codes d'activation). Corrigé : accès réservé au propriétaire (`user_id = auth.uid()::text`) et admins ; résolution publique sécurisée via route API serveur `/api/nfc/public/[nfcLink]` avec `createAdminClient()`.
  2. `support_tickets` : L'ancienne politique `USING (is_featured = true OR category = 'review')` avec `is_featured = true` par défaut exposait les réclamations de support privées d'utilisateurs réels (noms, avatars, localisations, descriptions de bugs). Corrigé : seuls les avis `category = 'review' AND is_featured = true AND status = 'resolved'` sont consultables publiquement.
  3. `system_config` : L'ancienne politique `USING (true)` exposait les passerelles de paiement internes. Corrigé : accès public restreint strictement à `key = 'pricing_config'` (tarif de base).
  4. `qr_redirects` : L'ancienne politique `USING (is_active = true AND deleted_at IS NULL)` permettait d'énumérer toutes les redirections QR et identifiants utilisateurs. Corrigé : suppression de l'accès direct anonyme ; résolution ultra-rapide maintenue côté serveur via `/qr/[shortCode]` avec `createAdminClient()`.
  5. `pending_creations` : L'ancienne politique `USING (session_id IS NOT NULL)` exposait les données brutes d'onboarding (emails, téléphones). Corrigé : suppression du select anonyme ; manipulation 100% isolée via `createAdminClient()` dans les endpoints `/api/onboarding/save-temp` et `/api/onboarding/finalize`.
- **Éradication de la Vulnérabilité BOLA / IDOR sur `notifications`** :
  - L'ancienne politique `Authenticated users can read notifications` autorisait n'importe quel utilisateur connecté à consulter toutes les notifications de tous les autres comptes (`auth.role() = 'authenticated'`).
  - Corrigé : politique stricte `users_read_own_notifications` restreinte à `auth.uid() = user_id`.
- **Correction des Politiques Administrateurs** :
  - Remplacement des vérifications défaillantes `auth.jwt() ->> 'role'` (qui échouaient car le rôle custom réside dans les métadonnées de l'application) par `((auth.jwt() -> 'app_metadata') ->> 'role') = ANY (ARRAY['admin', 'super_admin'])`.
  - Élimination des filtres obsolètes sur l'ancienne colonne `users.subscription_tier = 'admin'` (`captured_contacts`, `template_schemas`, `pricing_config`).
- **Migration & Validation en Direct** :
  - Migration SQL `supabase/migrations/20261115_fix_rls_security_audit.sql` exécutée avec succès sur la base Supabase distante.
  - Test PostgREST anonyme complet : **0 fuite, 0 ligne de données privées retournée**.
