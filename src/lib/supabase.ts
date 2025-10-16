import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: 'pkce'
  }
});

// Database Types
export interface Profile {
  id: string;
  user_id: string;
  first_name: string;
  last_name?: string;
  birth_date: string;
  gender: 'erkek' | 'kadın';
  city: string;
  profession?: string;
  bio?: string;
  height?: number;
  weight?: number;
  phone?: string;
  email?: string;
  education_level?: 'lise' | 'önlisans' | 'lisans' | 'yükseklisans' | 'doktora';
  school_name?: string;
  graduation_year?: number;
  field_of_study?: string;
  work_status?: 'çalışıyor' | 'öğrenci' | 'işsiz' | 'emekli';
  company_name?: string;
  job_title?: string;
  income_range?: 'düşük' | 'orta-alt' | 'orta' | 'orta-üst' | 'yüksek';
  work_experience?: number;
  prayer_frequency?: number;
  fasting_commitment?: number;
  halal_food?: boolean;
  alcohol_tolerance?: number;
  smoking_tolerance?: number;
  religious_education?: boolean;
  hajj_umrah?: 'hayır' | 'hac' | 'umre' | 'ikisi';
  mosque_attendance?: number;
  family_structure?: 'muhafazakar' | 'geleneksel' | 'modern';
  father_profession?: string;
  mother_status?: string;
  siblings_count?: number;
  family_income?: 'düşük' | 'orta-alt' | 'orta' | 'orta-üst' | 'yüksek';
  family_education?: string;
  marriage_approval?: boolean;
  hobbies?: string[];
  sports_activity?: number;
  social_media_usage?: number;
  travel_frequency?: number;
  reading_habits?: number;
  music_preferences?: string[];
  movie_preferences?: string[];
  marriage_timeline?: '6months' | '1year' | '2years' | 'uncertain';
  children_desire?: boolean;
  children_count?: number;
  living_arrangement?: 'separate' | 'withFamily' | 'flexible';
  working_spouse?: boolean;
  financial_expectation?: string;
  location_flexibility?: boolean;
  age_min?: number;
  age_max?: number;
  education_preferences?: string[];
  profession_preferences?: string[];
  city_preferences?: string[];
  height_min?: number;
  height_max?: number;
  income_preferences?: string[];
  phone_verified: boolean;
  email_verified: boolean;
  identity_verified: boolean;
  face_verified: boolean;
  professional_verified: boolean;
  education_verified: boolean;
  reference_verified: boolean;
  behavior_score: number;
  risk_score: number;
  report_count: number;
  block_count: number;
  profile_status: 'active' | 'inactive' | 'suspended' | 'banned';
  profile_completion: number;
  last_active: string;
  is_online: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProfilePhoto {
  id: string;
  profile_id: string;
  file_path: string;
  file_name: string;
  file_size?: number;
  mime_type?: string;
  is_primary: boolean;
  display_order: number;
  moderation_status: 'pending' | 'approved' | 'rejected';
  moderation_reason?: string;
  moderated_at?: string;
  moderated_by?: string;
  created_at: string;
  updated_at: string;
}

export interface ProfileDocument {
  id: string;
  profile_id: string;
  document_type: 'cv' | 'diploma' | 'work_certificate' | 'identity' | 'other';
  file_path: string;
  file_name: string;
  file_size?: number;
  mime_type?: string;
  verification_status: 'pending' | 'verified' | 'rejected';
  verification_notes?: string;
  verified_at?: string;
  verified_by?: string;
  created_at: string;
  updated_at: string;
}

export interface Match {
  id: string;
  profile1_id: string;
  profile2_id: string;
  compatibility_score?: number;
  match_algorithm_version: string;
  status: 'active' | 'expired' | 'blocked';
  matched_at: string;
  expires_at?: string;
  messages_count: number;
  last_message_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Like {
  id: string;
  liker_id: string;
  liked_id: string;
  like_type: 'normal' | 'super';
  status: 'active' | 'withdrawn';
  created_at: string;
}

export interface Message {
  id: string;
  match_id: string;
  sender_id: string;
  receiver_id: string;
  message_type: 'text' | 'voice' | 'image' | 'file';
  content?: string;
  file_path?: string;
  file_name?: string;
  file_size?: number;
  duration?: number;
  status: 'sent' | 'delivered' | 'read' | 'deleted';
  delivered_at?: string;
  read_at?: string;
  moderation_status: 'pending' | 'approved' | 'flagged' | 'blocked';
  moderation_reason?: string;
  created_at: string;
  updated_at: string;
}

// Database Service Functions
export class DatabaseService {
  // Profile Operations
  static async createProfile(profileData: Partial<Profile>) {
    const { data, error } = await supabase
      .from('profiles')
      .insert([profileData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async getProfile(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (error) throw error;
    return data;
  }

  static async updateProfile(profileId: string, updates: Partial<Profile>) {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', profileId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async getDiscoverProfiles(currentProfileId: string, limit: number = 10) {
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        *,
        profile_photos!inner(*)
      `)
      .eq('profile_status', 'active')
      .neq('id', currentProfileId)
      .eq('profile_photos.moderation_status', 'approved')
      .limit(limit);
    
    if (error) throw error;
    return data;
  }

  // Photo Operations
  static async uploadProfilePhotoAfterAuth(file: File, profileId: string, displayOrder: number = 0, isPrimary: boolean = false) {
    const fileExt = file.name.split('.').pop();
    const fileName = `${profileId}/${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('profile-photos')
      .upload(fileName, file);
    
    if (uploadError) throw uploadError;

    const { data, error } = await supabase
      .from('profile_photos')
      .insert([{
        profile_id: profileId,
        file_path: uploadData.path,
        file_name: file.name,
        file_size: file.size,
        mime_type: file.type,
        is_primary: isPrimary,
        display_order: displayOrder
      }])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async uploadProfilePhoto(file: File, profileId: string) {
    const fileExt = file.name.split('.').pop();
    const fileName = `${profileId}/${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('profile-photos')
      .upload(fileName, file);
    
    if (uploadError) throw uploadError;

    const { data, error } = await supabase
      .from('profile_photos')
      .insert([{
        profile_id: profileId,
        file_path: uploadData.path,
        file_name: file.name,
        file_size: file.size,
        mime_type: file.type,
        is_primary: false,
        display_order: 0
      }])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async getProfilePhotos(profileId: string) {
    const { data, error } = await supabase
      .from('profile_photos')
      .select(`
        *,
        url:file_path
      `)
      .eq('profile_id', profileId)
      .eq('moderation_status', 'approved')
      .order('display_order');
    
    if (error) throw error;
    
    // Add public URLs
    const photosWithUrls = data?.map(photo => ({
      ...photo,
      url: this.getPhotoUrl(photo.file_path)
    })) || [];
    
    return photosWithUrls;
  }

  // Like Operations
  static async createLike(likerId: string, likedId: string, likeType: 'normal' | 'super' = 'normal') {
    const { data, error } = await supabase
      .from('likes')
      .insert([{
        liker_id: likerId,
        liked_id: likedId,
        like_type: likeType
      }])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async getLikesReceived(profileId: string) {
    const { data, error } = await supabase
      .from('likes')
      .select(`
        *,
        liker:profiles!liker_id(*)
      `)
      .eq('liked_id', profileId)
      .eq('status', 'active')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  static async getLikesSent(profileId: string) {
    const { data, error } = await supabase
      .from('likes')
      .select(`
        *,
        liked:profiles!liked_id(*)
      `)
      .eq('liker_id', profileId)
      .eq('status', 'active')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  // Match Operations
  static async getMatches(profileId: string) {
    const { data, error } = await supabase
      .from('matches')
      .select(`
        *,
        profile1:profiles!profile1_id(*),
        profile2:profiles!profile2_id(*)
      `)
      .or(`profile1_id.eq.${profileId},profile2_id.eq.${profileId}`)
      .eq('status', 'active')
      .order('matched_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  // Message Operations
  static async sendMessage(matchId: string, senderId: string, receiverId: string, content: string) {
    const { data, error } = await supabase
      .from('messages')
      .insert([{
        match_id: matchId,
        sender_id: senderId,
        receiver_id: receiverId,
        message_type: 'text',
        content: content
      }])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async getMessages(matchId: string) {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('match_id', matchId)
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return data;
  }

  static async markMessageAsRead(messageId: string) {
    const { data, error } = await supabase
      .from('messages')
      .update({ 
        status: 'read',
        read_at: new Date().toISOString()
      })
      .eq('id', messageId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  // Document Operations
  static async uploadDocument(file: File, profileId: string, documentType: string) {
    const fileExt = file.name.split('.').pop();
    const fileName = `${profileId}/${documentType}/${Date.now()}.${fileExt}`;
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('profile-documents')
      .upload(fileName, file);
    
    if (uploadError) throw uploadError;

    const { data, error } = await supabase
      .from('profile_documents')
      .insert([{
        profile_id: profileId,
        document_type: documentType,
        file_path: uploadData.path,
        file_name: file.name,
        file_size: file.size,
        mime_type: file.type
      }])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  // Utility Functions
  static getPhotoUrl(filePath: string) {
    try {
      const { data } = supabase.storage
        .from('profile-photos')
        .getPublicUrl(filePath);
      
      return data.publicUrl;
    } catch (error) {
      console.warn('Error getting photo URL:', error);
      return '';
    }
  }

  static getDocumentUrl(filePath: string) {
    try {
      const { data } = supabase.storage
        .from('profile-documents')
        .getPublicUrl(filePath);
      
      return data.publicUrl;
    } catch (error) {
      console.warn('Error getting document URL:', error);
      return '';
    }
  }

  // Kullanıcı profil verilerini yükle
  static async loadUserProfile(userId: string) {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();
      
      if (error) {
        console.warn('Profile not found in database:', error);
        return null;
      }
      
      return profile;
    } catch (error) {
      console.error('Error loading user profile:', error);
      return null;
    }
  }

  // Profil verilerini güncelle
  static async updateUserProfile(userId: string, updates: Partial<Profile>) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId)
        .select()
        .single();
      
      if (error) {
        console.error('Profile update error:', error);
        throw error;
      }
      
      // localStorage'ı da güncelle
      localStorage.setItem('current_user_profile', JSON.stringify(data));
      
      return data;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }
  // Real-time subscriptions
  static subscribeToMessages(matchId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`messages:${matchId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `match_id=eq.${matchId}`
      }, callback)
      .subscribe();
  }

  static subscribeToMatches(profileId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`matches:${profileId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'matches',
        filter: `profile1_id=eq.${profileId}`
      }, callback)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'matches',
        filter: `profile2_id=eq.${profileId}`
      }, callback)
      .subscribe();
  }
}