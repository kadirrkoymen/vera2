/*
  # Hayırlısı Dating App - Complete Database Schema

  1. New Tables
    - `profiles` - Kullanıcı profil bilgileri
    - `profile_photos` - Kullanıcı fotoğrafları
    - `profile_documents` - CV, diploma, kimlik belgeleri
    - `profile_videos` - Video tanıtımlar
    - `profile_references` - Referans kişiler
    - `matches` - Eşleşmeler
    - `messages` - Mesajlar
    - `likes` - Beğeniler
    - `reports` - Şikayetler
    - `verification_requests` - Doğrulama talepleri
    - `family_approvals` - Aile onayları
    - `safety_flags` - Güvenlik bayrakları
    - `user_activities` - Kullanıcı aktiviteleri

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
    - Secure file storage policies

  3. Features
    - Comprehensive user profiles
    - File storage for photos/documents
    - Matching system
    - Messaging system
    - Safety and verification system
*/

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table - Ana kullanıcı profilleri
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Kişisel Bilgiler
  first_name text NOT NULL,
  last_name text,
  birth_date date NOT NULL,
  gender text NOT NULL CHECK (gender IN ('erkek', 'kadın')),
  city text NOT NULL,
  profession text,
  bio text,
  height integer, -- cm cinsinden
  weight integer, -- kg cinsinden
  
  -- İletişim
  phone text,
  email text,
  
  -- Eğitim
  education_level text CHECK (education_level IN ('lise', 'önlisans', 'lisans', 'yükseklisans', 'doktora')),
  school_name text,
  graduation_year integer,
  field_of_study text,
  
  -- Kariyer
  work_status text CHECK (work_status IN ('çalışıyor', 'öğrenci', 'işsiz', 'emekli')),
  company_name text,
  job_title text,
  income_range text CHECK (income_range IN ('düşük', 'orta-alt', 'orta', 'orta-üst', 'yüksek')),
  work_experience integer, -- yıl cinsinden
  
  -- Dini Değerler (1-5 skala)
  prayer_frequency integer CHECK (prayer_frequency BETWEEN 1 AND 5),
  fasting_commitment integer CHECK (fasting_commitment BETWEEN 1 AND 5),
  halal_food boolean DEFAULT true,
  alcohol_tolerance integer CHECK (alcohol_tolerance BETWEEN 0 AND 3),
  smoking_tolerance integer CHECK (smoking_tolerance BETWEEN 0 AND 3),
  religious_education boolean DEFAULT false,
  hajj_umrah text CHECK (hajj_umrah IN ('hayır', 'hac', 'umre', 'ikisi')),
  mosque_attendance integer CHECK (mosque_attendance BETWEEN 1 AND 5),
  
  -- Aile Bilgileri
  family_structure text CHECK (family_structure IN ('muhafazakar', 'geleneksel', 'modern')),
  father_profession text,
  mother_status text,
  siblings_count integer DEFAULT 0,
  family_income text CHECK (family_income IN ('düşük', 'orta-alt', 'orta', 'orta-üst', 'yüksek')),
  family_education text,
  marriage_approval boolean DEFAULT false,
  
  -- Yaşam Tarzı
  hobbies text[], -- JSON array
  sports_activity integer CHECK (sports_activity BETWEEN 1 AND 5),
  social_media_usage integer CHECK (social_media_usage BETWEEN 1 AND 5),
  travel_frequency integer CHECK (travel_frequency BETWEEN 1 AND 5),
  reading_habits integer CHECK (reading_habits BETWEEN 1 AND 5),
  music_preferences text[],
  movie_preferences text[],
  
  -- Evlilik Beklentileri
  marriage_timeline text CHECK (marriage_timeline IN ('6months', '1year', '2years', 'uncertain')),
  children_desire boolean,
  children_count integer,
  living_arrangement text CHECK (living_arrangement IN ('separate', 'withFamily', 'flexible')),
  working_spouse boolean,
  financial_expectation text,
  location_flexibility boolean DEFAULT false,
  
  -- Tercihler
  age_min integer,
  age_max integer,
  education_preferences text[],
  profession_preferences text[],
  city_preferences text[],
  height_min integer,
  height_max integer,
  income_preferences text[],
  
  -- Doğrulama Durumları
  phone_verified boolean DEFAULT false,
  email_verified boolean DEFAULT false,
  identity_verified boolean DEFAULT false,
  face_verified boolean DEFAULT false,
  professional_verified boolean DEFAULT false,
  education_verified boolean DEFAULT false,
  reference_verified boolean DEFAULT false,
  
  -- Güvenlik ve Davranış
  behavior_score integer DEFAULT 50 CHECK (behavior_score BETWEEN 0 AND 100),
  risk_score integer DEFAULT 0 CHECK (risk_score BETWEEN 0 AND 100),
  report_count integer DEFAULT 0,
  block_count integer DEFAULT 0,
  
  -- Profil Durumu
  profile_status text DEFAULT 'active' CHECK (profile_status IN ('active', 'inactive', 'suspended', 'banned')),
  profile_completion integer DEFAULT 0 CHECK (profile_completion BETWEEN 0 AND 100),
  last_active timestamp with time zone DEFAULT now(),
  is_online boolean DEFAULT false,
  
  -- Metadata
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Profile Photos table - Kullanıcı fotoğrafları
CREATE TABLE IF NOT EXISTS profile_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  
  file_path text NOT NULL, -- Supabase storage path
  file_name text NOT NULL,
  file_size integer, -- bytes
  mime_type text,
  
  is_primary boolean DEFAULT false,
  display_order integer DEFAULT 0,
  
  -- Moderasyon
  moderation_status text DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
  moderation_reason text,
  moderated_at timestamp with time zone,
  moderated_by uuid,
  
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Profile Documents table - Belgeler (CV, diploma, kimlik)
CREATE TABLE IF NOT EXISTS profile_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  
  document_type text NOT NULL CHECK (document_type IN ('cv', 'diploma', 'work_certificate', 'identity', 'other')),
  file_path text NOT NULL,
  file_name text NOT NULL,
  file_size integer,
  mime_type text,
  
  -- Doğrulama
  verification_status text DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  verification_notes text,
  verified_at timestamp with time zone,
  verified_by uuid,
  
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Profile Videos table - Video tanıtımlar
CREATE TABLE IF NOT EXISTS profile_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  
  file_path text NOT NULL,
  file_name text NOT NULL,
  file_size integer,
  duration integer, -- saniye cinsinden
  thumbnail_path text,
  
  -- Moderasyon
  moderation_status text DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
  moderation_reason text,
  moderated_at timestamp with time zone,
  
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Profile References table - Referans kişiler
CREATE TABLE IF NOT EXISTS profile_references (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  
  reference_name text NOT NULL,
  relationship text NOT NULL, -- 'aile', 'arkadaş', 'iş', 'din'
  phone text NOT NULL,
  email text,
  
  -- Doğrulama
  verification_status text DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  verification_code text,
  verification_attempts integer DEFAULT 0,
  verified_at timestamp with time zone,
  
  -- Referans Yorumu
  reference_comment text,
  knows_duration integer, -- yıl cinsinden
  religious_knowledge boolean DEFAULT false,
  character_assessment text,
  
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Matches table - Eşleşmeler
CREATE TABLE IF NOT EXISTS matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile1_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  profile2_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Eşleşme Bilgileri
  compatibility_score integer CHECK (compatibility_score BETWEEN 0 AND 100),
  match_algorithm_version text DEFAULT 'v1.0',
  
  -- Durum
  status text DEFAULT 'active' CHECK (status IN ('active', 'expired', 'blocked')),
  matched_at timestamp with time zone DEFAULT now(),
  expires_at timestamp with time zone,
  
  -- İstatistikler
  messages_count integer DEFAULT 0,
  last_message_at timestamp with time zone,
  
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  
  -- Unique constraint - aynı çift sadece bir kez eşleşebilir
  UNIQUE(profile1_id, profile2_id)
);

-- Likes table - Beğeniler
CREATE TABLE IF NOT EXISTS likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  liker_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  liked_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  
  like_type text DEFAULT 'normal' CHECK (like_type IN ('normal', 'super')),
  
  -- Durum
  status text DEFAULT 'active' CHECK (status IN ('active', 'withdrawn')),
  
  created_at timestamp with time zone DEFAULT now(),
  
  -- Unique constraint - aynı kişi aynı kişiyi sadece bir kez beğenebilir
  UNIQUE(liker_id, liked_id)
);

-- Messages table - Mesajlar
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid REFERENCES matches(id) ON DELETE CASCADE,
  sender_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Mesaj İçeriği
  message_type text DEFAULT 'text' CHECK (message_type IN ('text', 'voice', 'image', 'file')),
  content text, -- metin mesajlar için
  file_path text, -- dosya mesajları için
  file_name text,
  file_size integer,
  duration integer, -- sesli mesajlar için (saniye)
  
  -- Durum
  status text DEFAULT 'sent' CHECK (status IN ('sent', 'delivered', 'read', 'deleted')),
  delivered_at timestamp with time zone,
  read_at timestamp with time zone,
  
  -- Moderasyon
  moderation_status text DEFAULT 'approved' CHECK (moderation_status IN ('pending', 'approved', 'flagged', 'blocked')),
  moderation_reason text,
  
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Reports table - Şikayetler
CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  reported_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  
  report_type text NOT NULL CHECK (report_type IN ('inappropriate_content', 'harassment', 'fake_profile', 'spam', 'other')),
  report_reason text NOT NULL,
  evidence_files text[], -- file paths
  
  -- Durum
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'investigating', 'resolved', 'dismissed')),
  resolution text,
  resolved_at timestamp with time zone,
  resolved_by uuid,
  
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Verification Requests table - Doğrulama talepleri
CREATE TABLE IF NOT EXISTS verification_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  
  verification_type text NOT NULL CHECK (verification_type IN ('identity', 'professional', 'education', 'face')),
  
  -- Gönderilen Belgeler
  submitted_files text[], -- file paths
  additional_info jsonb,
  
  -- Durum
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'requires_more_info')),
  reviewer_notes text,
  reviewed_at timestamp with time zone,
  reviewed_by uuid,
  
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Family Approvals table - Aile onayları
CREATE TABLE IF NOT EXISTS family_approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Aile Üyesi Bilgileri
  family_member_name text NOT NULL,
  relationship text NOT NULL, -- 'anne', 'baba', 'kardeş', 'diğer'
  phone text NOT NULL,
  email text,
  
  -- Onay Durumu
  approval_status text DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
  approval_code text,
  approval_message text,
  approved_at timestamp with time zone,
  
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Safety Flags table - Güvenlik bayrakları
CREATE TABLE IF NOT EXISTS safety_flags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  
  flag_type text NOT NULL CHECK (flag_type IN ('inappropriate_content', 'suspicious_behavior', 'fake_profile', 'harassment', 'multiple_accounts')),
  severity text NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  description text NOT NULL,
  
  -- Kaynak
  flagged_by text CHECK (flagged_by IN ('system', 'user', 'moderator')),
  reporter_id uuid REFERENCES profiles(id),
  
  -- Durum
  status text DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'dismissed')),
  resolution_notes text,
  resolved_at timestamp with time zone,
  
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- User Activities table - Kullanıcı aktiviteleri
CREATE TABLE IF NOT EXISTS user_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  
  activity_type text NOT NULL CHECK (activity_type IN ('login', 'logout', 'profile_view', 'like', 'message', 'match', 'report')),
  target_profile_id uuid REFERENCES profiles(id),
  
  -- Aktivite Detayları
  activity_data jsonb,
  ip_address inet,
  user_agent text,
  device_info jsonb,
  
  created_at timestamp with time zone DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE safety_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activities ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Profiles
CREATE POLICY "Users can read own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can view active profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (profile_status = 'active' AND id != (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- RLS Policies for Profile Photos
CREATE POLICY "Users can manage own photos"
  ON profile_photos
  FOR ALL
  TO authenticated
  USING (profile_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

CREATE POLICY "Users can view approved photos"
  ON profile_photos
  FOR SELECT
  TO authenticated
  USING (moderation_status = 'approved');

-- RLS Policies for Profile Documents
CREATE POLICY "Users can manage own documents"
  ON profile_documents
  FOR ALL
  TO authenticated
  USING (profile_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- RLS Policies for Matches
CREATE POLICY "Users can view own matches"
  ON matches
  FOR SELECT
  TO authenticated
  USING (
    profile1_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()) OR
    profile2_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
  );

-- RLS Policies for Likes
CREATE POLICY "Users can manage own likes"
  ON likes
  FOR ALL
  TO authenticated
  USING (liker_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

CREATE POLICY "Users can view likes received"
  ON likes
  FOR SELECT
  TO authenticated
  USING (liked_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- RLS Policies for Messages
CREATE POLICY "Users can view own messages"
  ON messages
  FOR SELECT
  TO authenticated
  USING (
    sender_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()) OR
    receiver_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can send messages"
  ON messages
  FOR INSERT
  TO authenticated
  WITH CHECK (sender_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- RLS Policies for Reports
CREATE POLICY "Users can create reports"
  ON reports
  FOR INSERT
  TO authenticated
  WITH CHECK (reporter_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

CREATE POLICY "Users can view own reports"
  ON reports
  FOR SELECT
  TO authenticated
  USING (reporter_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON profiles(profile_status);
CREATE INDEX IF NOT EXISTS idx_profiles_city ON profiles(city);
CREATE INDEX IF NOT EXISTS idx_profiles_age ON profiles(birth_date);
CREATE INDEX IF NOT EXISTS idx_profiles_last_active ON profiles(last_active);

CREATE INDEX IF NOT EXISTS idx_profile_photos_profile_id ON profile_photos(profile_id);
CREATE INDEX IF NOT EXISTS idx_profile_photos_primary ON profile_photos(is_primary);

CREATE INDEX IF NOT EXISTS idx_matches_profiles ON matches(profile1_id, profile2_id);
CREATE INDEX IF NOT EXISTS idx_matches_status ON matches(status);

CREATE INDEX IF NOT EXISTS idx_likes_liker ON likes(liker_id);
CREATE INDEX IF NOT EXISTS idx_likes_liked ON likes(liked_id);

CREATE INDEX IF NOT EXISTS idx_messages_match ON messages(match_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at);

CREATE INDEX IF NOT EXISTS idx_user_activities_profile ON user_activities(profile_id);
CREATE INDEX IF NOT EXISTS idx_user_activities_type ON user_activities(activity_type);
CREATE INDEX IF NOT EXISTS idx_user_activities_created ON user_activities(created_at);

-- Functions for automatic updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_profile_photos_updated_at BEFORE UPDATE ON profile_photos FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_profile_documents_updated_at BEFORE UPDATE ON profile_documents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_matches_updated_at BEFORE UPDATE ON matches FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_messages_updated_at BEFORE UPDATE ON messages FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate profile completion
CREATE OR REPLACE FUNCTION calculate_profile_completion(profile_id uuid)
RETURNS integer AS $$
DECLARE
    completion_score integer := 0;
    photo_count integer;
    document_count integer;
BEGIN
    -- Basic info (40 points)
    SELECT 
        CASE WHEN first_name IS NOT NULL THEN 5 ELSE 0 END +
        CASE WHEN birth_date IS NOT NULL THEN 5 ELSE 0 END +
        CASE WHEN gender IS NOT NULL THEN 5 ELSE 0 END +
        CASE WHEN city IS NOT NULL THEN 5 ELSE 0 END +
        CASE WHEN profession IS NOT NULL THEN 5 ELSE 0 END +
        CASE WHEN bio IS NOT NULL AND length(bio) > 50 THEN 10 ELSE 0 END +
        CASE WHEN education_level IS NOT NULL THEN 5 ELSE 0 END
    INTO completion_score
    FROM profiles WHERE id = profile_id;
    
    -- Photos (25 points)
    SELECT COUNT(*) INTO photo_count FROM profile_photos WHERE profile_id = profile_id AND moderation_status = 'approved';
    completion_score := completion_score + LEAST(photo_count * 8, 25);
    
    -- Documents (15 points)
    SELECT COUNT(*) INTO document_count FROM profile_documents WHERE profile_id = profile_id AND verification_status = 'verified';
    completion_score := completion_score + LEAST(document_count * 5, 15);
    
    -- Religious values (10 points)
    SELECT completion_score + 
        CASE WHEN prayer_frequency IS NOT NULL THEN 3 ELSE 0 END +
        CASE WHEN fasting_commitment IS NOT NULL THEN 3 ELSE 0 END +
        CASE WHEN halal_food IS NOT NULL THEN 2 ELSE 0 END +
        CASE WHEN mosque_attendance IS NOT NULL THEN 2 ELSE 0 END
    INTO completion_score
    FROM profiles WHERE id = profile_id;
    
    -- Expectations (10 points)
    SELECT completion_score + 
        CASE WHEN marriage_timeline IS NOT NULL THEN 5 ELSE 0 END +
        CASE WHEN children_desire IS NOT NULL THEN 3 ELSE 0 END +
        CASE WHEN living_arrangement IS NOT NULL THEN 2 ELSE 0 END
    INTO completion_score
    FROM profiles WHERE id = profile_id;
    
    RETURN LEAST(completion_score, 100);
END;
$$ LANGUAGE plpgsql;

-- Function to create automatic match when mutual like occurs
CREATE OR REPLACE FUNCTION create_match_on_mutual_like()
RETURNS TRIGGER AS $$
BEGIN
    -- Check if there's a mutual like
    IF EXISTS (
        SELECT 1 FROM likes 
        WHERE liker_id = NEW.liked_id 
        AND liked_id = NEW.liker_id 
        AND status = 'active'
    ) THEN
        -- Create match
        INSERT INTO matches (profile1_id, profile2_id, compatibility_score, matched_at)
        VALUES (
            LEAST(NEW.liker_id, NEW.liked_id),
            GREATEST(NEW.liker_id, NEW.liked_id),
            85, -- Default compatibility score, can be calculated later
            now()
        )
        ON CONFLICT (profile1_id, profile2_id) DO NOTHING;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for automatic match creation
CREATE TRIGGER create_match_on_mutual_like_trigger
    AFTER INSERT ON likes
    FOR EACH ROW
    EXECUTE FUNCTION create_match_on_mutual_like();

-- Function to update message counts in matches
CREATE OR REPLACE FUNCTION update_match_message_count()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE matches 
    SET 
        messages_count = messages_count + 1,
        last_message_at = NEW.created_at
    WHERE id = NEW.match_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for message count updates
CREATE TRIGGER update_match_message_count_trigger
    AFTER INSERT ON messages
    FOR EACH ROW
    EXECUTE FUNCTION update_match_message_count();