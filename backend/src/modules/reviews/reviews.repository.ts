import { supabase } from '../../db/client.js';

export interface ReviewRow {
  id: string;
  user_id: string;
  rating: number;
  comment: string;
  approved: boolean;
  created_at: string;
  updated_at: string;
  user?: { name: string | null; email?: string | null } | null;
}

const PUBLIC_COLUMNS = 'id, rating, comment, created_at, user:users(name)';

export class ReviewsRepository {
  async findApproved(limit: number): Promise<ReviewRow[]> {
    const { data, error } = await supabase
      .from('reviews')
      .select(PUBLIC_COLUMNS)
      .eq('approved', true)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []) as unknown as ReviewRow[];
  }

  async findAll(): Promise<ReviewRow[]> {
    const { data, error } = await supabase
      .from('reviews')
      .select('*, user:users(name, email)')
      .order('approved', { ascending: true })
      .order('updated_at', { ascending: false })
      .limit(500);
    if (error) throw error;
    return (data ?? []) as unknown as ReviewRow[];
  }

  async findByUser(userId: string): Promise<ReviewRow | null> {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    return data as ReviewRow | null;
  }

  /** Creates or replaces the customer's review; it goes back to "waiting". */
  async upsertForUser(userId: string, rating: number, comment: string): Promise<ReviewRow> {
    const { data, error } = await supabase
      .from('reviews')
      .upsert(
        { user_id: userId, rating, comment, approved: false, updated_at: new Date().toISOString() },
        { onConflict: 'user_id' }
      )
      .select('*')
      .single();
    if (error) throw error;
    return data as ReviewRow;
  }

  async setApproved(id: string, approved: boolean): Promise<ReviewRow | null> {
    const { data, error } = await supabase
      .from('reviews')
      .update({ approved })
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data as ReviewRow | null;
  }

  async deleteById(id: string): Promise<boolean> {
    const { data, error } = await supabase.from('reviews').delete().eq('id', id).select('id');
    if (error) throw error;
    return (data ?? []).length > 0;
  }

  async deleteByUser(userId: string): Promise<void> {
    const { error } = await supabase.from('reviews').delete().eq('user_id', userId);
    if (error) throw error;
  }
}
