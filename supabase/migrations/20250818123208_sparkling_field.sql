/*
  # Fix Existing Triggers and Policies

  1. Safety Checks
    - Check if triggers exist before creating
    - Drop and recreate if necessary
    - Handle existing policies safely

  2. Clean Setup
    - Ensure all RLS policies work correctly
    - Fix any conflicts with existing schema
*/

-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
DROP TRIGGER IF EXISTS update_profile_photos_updated_at ON profile_photos;
DROP TRIGGER IF EXISTS update_profile_documents_updated_at ON profile_documents;
DROP TRIGGER IF EXISTS update_matches_updated_at ON matches;
DROP TRIGGER IF EXISTS update_messages_updated_at ON messages;
DROP TRIGGER IF EXISTS create_match_on_mutual_like_trigger ON likes;
DROP TRIGGER IF EXISTS update_match_message_count_trigger ON messages;

-- Drop existing functions if they exist
DROP FUNCTION IF EXISTS update_updated_at_column();
DROP FUNCTION IF EXISTS create_match_on_mutual_like();
DROP FUNCTION IF EXISTS update_match_message_count();

-- Recreate the updated_at function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Recreate triggers for updated_at
CREATE TRIGGER update_profiles_updated_at 
    BEFORE UPDATE ON profiles 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profile_photos_updated_at 
    BEFORE UPDATE ON profile_photos 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profile_documents_updated_at 
    BEFORE UPDATE ON profile_documents 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_matches_updated_at 
    BEFORE UPDATE ON matches 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_messages_updated_at 
    BEFORE UPDATE ON messages 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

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
        -- Create match with proper ordering
        INSERT INTO matches (profile1_id, profile2_id, compatibility_score, matched_at)
        VALUES (
            LEAST(NEW.liker_id, NEW.liked_id),
            GREATEST(NEW.liker_id, NEW.liked_id),
            85, -- Default compatibility score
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

-- Ensure RLS policies are correct (drop and recreate safely)
DO $$ 
BEGIN
    -- Drop existing policies if they exist
    DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
    DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
    DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
    DROP POLICY IF EXISTS "Users can view active profiles" ON profiles;
EXCEPTION
    WHEN undefined_object THEN NULL;
END $$;

-- Recreate RLS policies for profiles
CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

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

CREATE POLICY "Users can view active profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (profile_status = 'active' AND id != (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Ensure profiles table has RLS enabled
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;