-- ==============================================================================
-- MIGRATION: 20261115_fix_rls_security_audit.sql
-- DESCRIPTION: Colmatage exhaustif des fuites de données anonymes (RLS) et correction
--              des contrôles de rôles admin sur toutes les tables de la base Supabase.
-- AUDIT RÉFÉRENCE: MOD-SEC-04 (Audit RLS Supabase & BOLA/IDOR)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. SUPPORT_TICKETS & TICKET_MESSAGES
--    - Interdire la fuite des tickets privés (seuls les avis 'review' validés sont publics)
--    - Corriger la vérification de rôle admin via app_metadata
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view featured reviews" ON public.support_tickets;
DROP POLICY IF EXISTS "Admins full access to support_tickets" ON public.support_tickets;
DROP POLICY IF EXISTS "Users can view their own tickets" ON public.support_tickets;

-- Avis publics uniquement : catégorie review, validé (featured) et résolu
CREATE POLICY "Public can view featured reviews" 
ON public.support_tickets 
FOR SELECT 
TO public 
USING (category = 'review' AND is_featured = true AND status = 'resolved');

-- Utilisateurs propriétaires : consultation de leurs propres tickets
CREATE POLICY "Users can view their own tickets" 
ON public.support_tickets 
FOR SELECT 
TO authenticated 
USING ((user_id)::text = (auth.uid())::text);

-- Administrateurs : accès complet avec validation de rôle stricte
CREATE POLICY "Admins full access to support_tickets" 
ON public.support_tickets 
FOR ALL 
TO authenticated 
USING (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]))
WITH CHECK (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]));

-- TICKET_MESSAGES
DROP POLICY IF EXISTS "Admins full access to ticket_messages" ON public.ticket_messages;
CREATE POLICY "Admins full access to ticket_messages" 
ON public.ticket_messages 
FOR ALL 
TO authenticated 
USING (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]))
WITH CHECK (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]));

-- ------------------------------------------------------------------------------
-- 2. DIGITAL_NFC_CARDS
--    - Supprimer l'exposition publique (status = 'active') qui permettait de dumper
--      tous les numéros de téléphone, emails, puces RFID et codes d'activation.
--    - Accès sécurisé : propriétaire et administrateurs. Résolution publique via API serveur.
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can view digital cards" ON public.digital_nfc_cards;
DROP POLICY IF EXISTS "public_read_active_profiles" ON public.digital_nfc_cards;
DROP POLICY IF EXISTS "Users can view their own cards" ON public.digital_nfc_cards;
DROP POLICY IF EXISTS "Users can manage their own digital cards" ON public.digital_nfc_cards;
DROP POLICY IF EXISTS "owners_manage_own_profiles" ON public.digital_nfc_cards;
DROP POLICY IF EXISTS "Users can create their own cards" ON public.digital_nfc_cards;
DROP POLICY IF EXISTS "Users can update their own cards" ON public.digital_nfc_cards;
DROP POLICY IF EXISTS "Admins full access to digital_nfc_cards" ON public.digital_nfc_cards;

-- Propriétaire authentifié : lecture et gestion de ses cartes
CREATE POLICY "Users can view their own cards"
ON public.digital_nfc_cards
FOR SELECT
TO authenticated
USING ((select auth.uid())::text = user_id);

CREATE POLICY "Users can manage their own digital cards"
ON public.digital_nfc_cards
FOR ALL
TO authenticated
USING ((select auth.uid())::text = user_id)
WITH CHECK ((select auth.uid())::text = user_id);

-- Administrateurs : accès complet
CREATE POLICY "Admins full access to digital_nfc_cards"
ON public.digital_nfc_cards
FOR ALL
TO authenticated
USING (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]))
WITH CHECK (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]));

-- ------------------------------------------------------------------------------
-- 3. NOTIFICATIONS (Correction BOLA / IDOR)
--    - Supprimer "Authenticated users can read notifications" avec auth.role() = 'authenticated'
--    - Chaque utilisateur ne peut voir QUE ses propres notifications
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated users can read notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users see own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can view their own notifications" ON public.notifications;
DROP POLICY IF EXISTS "users_read_own_notifications" ON public.notifications;

CREATE POLICY "users_read_own_notifications" 
ON public.notifications 
FOR SELECT 
TO authenticated 
USING ((select auth.uid()) = user_id);

-- ------------------------------------------------------------------------------
-- 4. SYSTEM_CONFIG & PRICING_CONFIG
--    - Empêcher la lecture publique de la configuration des passerelles et secrets
--    - pricing_config accessible publiquement pour les tarifs des cartes
--    - Corriger les vérifications de rôle admin
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view system config" ON public.system_config;
DROP POLICY IF EXISTS "Admins can manage system config" ON public.system_config;
DROP POLICY IF EXISTS "Public can view pricing config only" ON public.system_config;

-- Lecture publique uniquement de la clé de tarification de base
CREATE POLICY "Public can view pricing config only" 
ON public.system_config 
FOR SELECT 
TO anon, authenticated 
USING (key = 'pricing_config');

-- Administrateurs : gestion complète de system_config
CREATE POLICY "Admins can manage system config" 
ON public.system_config 
FOR ALL 
TO authenticated 
USING (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]))
WITH CHECK (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]));

-- Table PRICING_CONFIG
DROP POLICY IF EXISTS "Only admins can insert pricing config" ON public.pricing_config;
DROP POLICY IF EXISTS "Only admins can update pricing config" ON public.pricing_config;
DROP POLICY IF EXISTS "Admins can manage pricing config" ON public.pricing_config;

CREATE POLICY "Admins can manage pricing config" 
ON public.pricing_config 
FOR ALL 
TO authenticated 
USING (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]))
WITH CHECK (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]));

-- ------------------------------------------------------------------------------
-- 5. QR_REDIRECTS
--    - Supprimer l'énumération publique des redirections QR
--    - La redirection publique est exécutée de manière sécurisée côté serveur via service-role
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can read active redirects for redirection" ON public.qr_redirects;
DROP POLICY IF EXISTS "Anyone can read active redirects" ON public.qr_redirects;
DROP POLICY IF EXISTS "Admins manage all qr redirects" ON public.qr_redirects;

CREATE POLICY "Admins manage all qr redirects" 
ON public.qr_redirects 
FOR ALL 
TO authenticated 
USING (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]))
WITH CHECK (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]));

-- ------------------------------------------------------------------------------
-- 6. REVIEW_LINKS
--    - Supprimer l'accès SELECT public sans restriction
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "review_links_select" ON public.review_links;
CREATE POLICY "review_links_select" 
ON public.review_links 
FOR SELECT 
TO authenticated 
USING (
  ((select auth.uid()) = user_id OR ((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]))
  AND deleted_at IS NULL
);

-- ------------------------------------------------------------------------------
-- 7. PENDING_CREATIONS & ONBOARDING_SESSIONS
--    - Supprimer l'exposition publique (session_id IS NOT NULL) qui permettait
--      de dumper tous les utilisateurs en cours d'onboarding
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Enable select for creations" ON public.pending_creations;
DROP POLICY IF EXISTS "Enable select for users" ON public.onboarding_sessions;
DROP POLICY IF EXISTS "Admins manage pending creations" ON public.pending_creations;
DROP POLICY IF EXISTS "Admins manage onboarding sessions" ON public.onboarding_sessions;

CREATE POLICY "Admins manage pending creations" 
ON public.pending_creations 
FOR ALL 
TO authenticated 
USING (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]))
WITH CHECK (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]));

CREATE POLICY "Admins manage onboarding sessions" 
ON public.onboarding_sessions 
FOR ALL 
TO authenticated 
USING (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]))
WITH CHECK (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]));

-- ------------------------------------------------------------------------------
-- 8. CORRECTION DES RÔLES ADMIN SUR LES AUTRES TABLES
--    - captured_contacts
--    - template_schemas
--    - companies
--    - profile_template_data
-- ------------------------------------------------------------------------------
-- captured_contacts
DROP POLICY IF EXISTS "captured_contacts_admin_all" ON public.captured_contacts;
CREATE POLICY "captured_contacts_admin_all" 
ON public.captured_contacts 
FOR ALL 
TO authenticated 
USING (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]))
WITH CHECK (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]));

-- template_schemas
DROP POLICY IF EXISTS "Only admins can manage templates" ON public.template_schemas;
CREATE POLICY "Only admins can manage templates" 
ON public.template_schemas 
FOR ALL 
TO authenticated 
USING (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]))
WITH CHECK (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]));

-- companies
DROP POLICY IF EXISTS "Admin Full Access Companies" ON public.companies;
CREATE POLICY "Admin Full Access Companies" 
ON public.companies 
FOR ALL 
TO authenticated 
USING (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]))
WITH CHECK (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]));

-- profile_template_data
DROP POLICY IF EXISTS "admin_bypass" ON public.profile_template_data;
CREATE POLICY "admin_bypass" 
ON public.profile_template_data 
FOR ALL 
TO authenticated 
USING (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]))
WITH CHECK (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text]));
