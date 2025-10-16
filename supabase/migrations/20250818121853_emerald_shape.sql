/*
  # Fix RLS Policies for Profile Creation

  1. Problem
    - Users cannot create their own profiles due to RLS policy violations
    - INSERT policy missing or incorrect for profiles table

  2. Solution
    - Add proper INSERT policy for profiles table
    - Ensure users can create profiles with their own user_id
    - Fix any other missing RLS policies

  3. Security
    - Users can only create profiles with their own auth.uid()
    - Users can only read/update their own profiles
    - Users can view other active profiles (for matching)
*/

-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view active profiles" ON profiles;

-- Create correct RLS policies for profiles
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

-- Fix other table policies if needed
DROP POLICY IF EXISTS "Users can manage own photos" ON profile_photos;
DROP POLICY IF EXISTS "Users can view approved photos" ON profile_photos;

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

-- Fix documents policies
DROP POLICY IF EXISTS "Users can manage own documents" ON profile_documents;

CREATE POLICY "Users can manage own documents"
  ON profile_documents
  FOR ALL
  TO authenticated
  USING (profile_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Fix matches policies
DROP POLICY IF EXISTS "Users can view own matches" ON matches;

CREATE POLICY "Users can view own matches"
  ON matches
  FOR SELECT
  TO authenticated
  USING (
    profile1_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()) OR
    profile2_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
  );

-- Fix likes policies
DROP POLICY IF EXISTS "Users can manage own likes" ON likes;
DROP POLICY IF EXISTS "Users can view likes received" ON likes;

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

-- Fix messages policies
DROP POLICY IF EXISTS "Users can view own messages" ON messages;
DROP POLICY IF EXISTS "Users can send messages" ON messages;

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

-- Fix reports policies
DROP POLICY IF EXISTS "Users can create reports" ON reports;
DROP POLICY IF EXISTS "Users can view own reports" ON reports;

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