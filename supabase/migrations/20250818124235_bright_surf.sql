/*
  # Auto Profile Creation Trigger

  1. Function
    - `handle_new_user()` - Yeni kullanıcı kaydında otomatik profil oluşturur

  2. Trigger
    - `on_auth_user_created` - auth.users tablosuna INSERT sonrası tetiklenir

  3. Security
    - SECURITY DEFINER ile yetki problemi çözülür
    - Otomatik profil oluşturma garantilenir
*/

-- Create a function to handle new user sign-ups
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    user_id, 
    email, 
    phone, 
    first_name, 
    birth_date, 
    gender, 
    city, 
    profile_status, 
    profile_completion
  )
  VALUES (
    NEW.id, 
    NEW.email, 
    NEW.raw_user_meta_data->>'phone', 
    'Yeni Kullanıcı', 
    '1990-01-01', 
    'erkek', 
    'İstanbul', 
    'active', 
    10
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a trigger that fires after a new user is inserted into auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();