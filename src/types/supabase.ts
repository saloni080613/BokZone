export type Database = {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: string;
                    username: string | null;
                    avatar_url: string | null;
                    plan: 'free' | 'pro' | 'institution';
                    plan_expires_at: string | null;
                    reading_goal_pages: number;
                    theme_preference: { fontSize?: 'small' | 'medium' | 'large', theme?: 'light' | 'dark' | 'sepia', lineSpacing?: number } | null;
                    created_at: string;
                };
                Insert: { id: string; username?: string | null; avatar_url?: string | null; plan?: 'free' | 'pro' | 'institution'; plan_expires_at?: string | null; reading_goal_pages?: number; theme_preference?: any; created_at?: string; };
                Update: { id?: string; username?: string | null; avatar_url?: string | null; plan?: 'free' | 'pro' | 'institution'; plan_expires_at?: string | null; reading_goal_pages?: number; theme_preference?: any; created_at?: string; };
            };
            shelves: {
                Row: { id: string; user_id: string; name: string; color: string | null; icon: string | null; created_at: string; };
                Insert: { id?: string; user_id: string; name: string; color?: string | null; icon?: string | null; created_at?: string; };
                Update: { id?: string; user_id?: string; name?: string; color?: string | null; icon?: string | null; created_at?: string; };
            };
            books: {
                Row: { id: string; user_id: string; title: string; author: string | null; format: 'pdf' | 'epub'; file_path: string; cover_url: string | null; genre: string[] | null; tags: string[] | null; total_pages: number | null; is_favorite: boolean; shelf_id: string | null; file_size_bytes: number | null; uploaded_at: string; };
                Insert: { id?: string; user_id: string; title: string; author?: string | null; format: 'pdf' | 'epub'; file_path: string; cover_url?: string | null; genre?: string[] | null; tags?: string[] | null; total_pages?: number | null; is_favorite?: boolean; shelf_id?: string | null; file_size_bytes?: number | null; uploaded_at?: string; };
                Update: { id?: string; user_id?: string; title?: string; author?: string | null; format?: 'pdf' | 'epub'; file_path?: string; cover_url?: string | null; genre?: string[] | null; tags?: string[] | null; total_pages?: number | null; is_favorite?: boolean; shelf_id?: string | null; file_size_bytes?: number | null; uploaded_at?: string; };
            };
            reading_sessions: {
                Row: { id: string; user_id: string; book_id: string; started_at: string; ended_at: string | null; current_page: number | null; pages_read: number; duration_seconds: number | null; };
                Insert: { id?: string; user_id: string; book_id: string; started_at?: string; ended_at?: string | null; current_page?: number | null; pages_read?: number; duration_seconds?: number | null; };
                Update: { id?: string; user_id?: string; book_id?: string; started_at?: string; ended_at?: string | null; current_page?: number | null; pages_read?: number; duration_seconds?: number | null; };
            };
            annotations: {
                Row: { id: string; user_id: string; book_id: string; page_number: number; type: 'highlight' | 'note' | 'shape' | 'bookmark'; color: string | null; selected_text: string | null; note_content: string | null; position_data: any | null; shape_data: any | null; created_at: string; };
                Insert: { id?: string; user_id: string; book_id: string; page_number: number; type: 'highlight' | 'note' | 'shape' | 'bookmark'; color?: string | null; selected_text?: string | null; note_content?: string | null; position_data?: any | null; shape_data?: any | null; created_at?: string; };
                Update: { id?: string; user_id?: string; book_id?: string; page_number?: number; type?: 'highlight' | 'note' | 'shape' | 'bookmark'; color?: string | null; selected_text?: string | null; note_content?: string | null; position_data?: any | null; shape_data?: any | null; created_at?: string; };
            };
            subscriptions: {
                Row: { id: string; user_id: string; plan: 'pro' | 'lifetime'; payment_ref: string | null; status: 'active' | 'cancelled' | 'expired'; starts_at: string; expires_at: string | null; created_at: string; };
                Insert: { id?: string; user_id: string; plan: 'pro' | 'lifetime'; payment_ref?: string | null; status: 'active' | 'cancelled' | 'expired'; starts_at?: string; expires_at?: string | null; created_at?: string; };
                Update: { id?: string; user_id?: string; plan?: 'pro' | 'lifetime'; payment_ref?: string | null; status?: 'active' | 'cancelled' | 'expired'; starts_at?: string; expires_at?: string | null; created_at?: string; };
            };
            reading_goals: {
                Row: { id: string; user_id: string; goal_type: 'daily_pages' | 'weekly_books' | 'monthly_minutes'; target_value: number; current_value: number; period_start: string; achieved_at: string | null; created_at: string; };
                Insert: { id?: string; user_id: string; goal_type: 'daily_pages' | 'weekly_books' | 'monthly_minutes'; target_value: number; current_value?: number; period_start?: string; achieved_at?: string | null; created_at?: string; };
                Update: { id?: string; user_id?: string; goal_type?: 'daily_pages' | 'weekly_books' | 'monthly_minutes'; target_value?: number; current_value?: number; period_start?: string; achieved_at?: string | null; created_at?: string; };
            };
        };
    };
};
