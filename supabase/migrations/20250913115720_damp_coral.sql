/*
  # Fix infinite recursion in profiles RLS policies

  1. Problem
    - Current RLS policies on profiles table are causing infinite recursion
    - The "Users can view active profiles" policy has a subquery that references profiles table
    - This creates a circular dependency during policy evaluation

  2. Solution
    - Drop the problematic policy that causes recursion
    - Create simpler, direct policies that don't reference the profiles table in subqueries
    - Use direct auth.uid() comparisons instead of complex subqueries

  3. Security
    - Maintain proper access control
    - Users can only see their own profile for editing
    - Users can view other active profiles for matching
    - No complex subqueries that cause recursion
*/

-- Drop the problematic policy that causes infinite recursion
DROP POLICY IF EXISTS "Users can view active profiles" ON profiles;

-- Create a simpler policy for viewing other active profiles
-- This avoids the subquery that was causing recursion
CREATE POLICY "Users can view other active profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    profile_status = 'active' 
    AND user_id != auth.uid()
  );

-- Ensure the existing policies are correct and don't cause recursion
-- The "Users can read own profile" policy should be fine as it directly compares user_id
-- The "Users can update own profile" policy should be fine as it directly compares user_id
-- The "Users can insert own profile" policy should be fine as it directly compares user_id