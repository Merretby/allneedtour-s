import { supabase } from '../../db/client.js';

export interface BrandRow {
  id: string;
  slug: string;
  name: string;
  /** Hidden brands stay in the admin's list but not in the shop. */
  visible: boolean;
}

const BRAND_COLUMNS = 'id, slug, name, visible';

/** A brand found on products (database view `product_brands`). */
export interface ProductBrand {
  slug: string;
  name: string;
  /** Products that have this brand / that shoppers can see (with a picture). */
  total: number;
  visible: number;
  cover: string | null;
}

const PRODUCT_BRAND_COLUMNS = 'slug, name, total, visible, cover';

/** Same result as the database's slugify(), which builds product_brands.slug. */
export function slugifyBrand(name: string): string {
  return name
    .replace(/œ/gi, 'oe')
    .replace(/æ/gi, 'ae')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export class BrandsRepository {
  async findAll(): Promise<BrandRow[]> {
    const { data, error } = await supabase
      .from('brands')
      .select(BRAND_COLUMNS)
      .order('name', { ascending: true });
    if (error) throw error;
    return data ?? [];
  }

  async findProductBrands(slugs: string[]): Promise<ProductBrand[]> {
    if (slugs.length === 0) return [];
    const { data, error } = await supabase
      .from('product_brands')
      .select(PRODUCT_BRAND_COLUMNS)
      .in('slug', slugs);
    if (error) throw error;
    return (data ?? []) as ProductBrand[];
  }

  /** Brands found on products, biggest first; the slug makes accents and case irrelevant. */
  async searchProductBrands(search: string, limit: number): Promise<ProductBrand[]> {
    let query = supabase.from('product_brands').select(PRODUCT_BRAND_COLUMNS);
    const term = slugifyBrand(search);
    if (term) query = query.like('slug', `%${term}%`);
    const { data, error } = await query
      .order('visible', { ascending: false })
      .order('slug', { ascending: true })
      .limit(limit);
    if (error) throw error;
    return (data ?? []) as ProductBrand[];
  }

  /** Returns null when the brand is already in the list. */
  async create(slug: string, name: string): Promise<BrandRow | null> {
    const { data, error } = await supabase
      .from('brands')
      .insert({ slug, name })
      .select(BRAND_COLUMNS)
      .single();
    if (error?.code === '23505') return null;
    if (error) throw error;
    return data;
  }

  async setVisible(id: string, visible: boolean): Promise<BrandRow | null> {
    const { data, error } = await supabase
      .from('brands')
      .update({ visible })
      .eq('id', id)
      .select(BRAND_COLUMNS)
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  /** Renames the brand and its products together. 'taken': another brand has this name. */
  async rename(id: string, name: string): Promise<BrandRow | 'taken' | null> {
    const { data, error } = await supabase
      .rpc('rename_brand', { p_id: id, p_name: name })
      .select(BRAND_COLUMNS)
      .maybeSingle();
    if (error?.code === '23505') return 'taken';
    if (error) throw error;
    return data as BrandRow | null;
  }

  async deleteById(id: string): Promise<boolean> {
    const { data, error } = await supabase.from('brands').delete().eq('id', id).select('id');
    if (error) throw error;
    return (data ?? []).length > 0;
  }
}
