import { supabase } from '../../db/client.js';

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  compare_at_price?: number | null;
  stock: number;
  category: string;
  brand?: string | null;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateProductInput {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  image_url?: string;
  brand?: string;
  compare_at_price?: number | null;
}

export interface UpdateProductInput {
  name?: string;
  description?: string;
  price?: number;
  stock?: number;
  category?: string;
  image_url?: string;
  brand?: string;
  compare_at_price?: number | null;
}

/** Letters, digits, spaces and a few safe signs only: the term is inserted into a PostgREST filter. */
function sanitizeSearch(search: string): string {
  return search
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}\s'&+-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
}

export type ProductSort = 'price_asc' | 'price_desc';

/** The admin-managed product lists of the home page. */
export const HOME_LISTS = ['recommended', 'bestsellers', 'deals'] as const;
export type HomeList = (typeof HOME_LISTS)[number];

/**
 * Name filter: "serum,ampoule" keeps products whose name contains any of the
 * words. Groups separated by ";" must all match ("femme;parfum"), and a word
 * starting with "-" excludes names containing it ("masque;-cheveux").
 */
interface NameFilter {
  anyOf: string[];
  exclude: string[];
}

function parseNameHas(nameHas?: string): NameFilter[] {
  return (nameHas ?? '')
    .split(';')
    .slice(0, 4)
    .map((group) => {
      const words = group.split(',').map((word) => word.trim()).filter(Boolean).slice(0, 15);
      return {
        anyOf: words.filter((word) => !word.startsWith('-')).map(sanitizeSearch).filter(Boolean),
        exclude: words
          .filter((word) => word.startsWith('-'))
          .map((word) => sanitizeSearch(word.slice(1)))
          .filter(Boolean),
      };
    })
    .filter((group) => group.anyOf.length > 0 || group.exclude.length > 0);
}

function applyNameFilters<Q extends { or(filter: string): Q; not(column: string, op: string, value: string): Q }>(
  query: Q,
  filters: NameFilter[]
): Q {
  let next = query;
  for (const { anyOf, exclude } of filters) {
    if (anyOf.length) next = next.or(anyOf.map((word) => `name.ilike.%${word}%`).join(','));
    for (const word of exclude) next = next.not('name', 'ilike', `%${word}%`);
  }
  return next;
}

/** Shoppers only see products that have a picture; admins see every product. */
function withPicture<Q extends { not(column: string, op: string, value: null): Q; neq(column: string, value: string): Q }>(
  query: Q
): Q {
  return query.not('image_url', 'is', null).neq('image_url', '');
}

export class ProductsRepository {
  async findById(id: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (error) return null;
    return data;
  }

  async findBySlug(slug: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error) return null;
    return data;
  }

  /** Products the admin picked for a home page list, in their chosen order. */
  async findRecommended(list: HomeList = 'recommended'): Promise<Product[]> {
    const query =
      list === 'recommended'
        ? supabase.from('product_recommendations').select('position, product:products(*)')
        : supabase.from('home_product_picks').select('position, product:products(*)').eq('list', list);
    const { data, error } = await query.order('position', { ascending: true });

    if (error) throw error;
    return (data || [])
      .map((row) => (row as unknown as { product: Product | null }).product)
      .filter((product): product is Product => Boolean(product));
  }

  async replaceRecommended(productIds: string[], list: HomeList = 'recommended'): Promise<void> {
    if (list === 'recommended') {
      const { error: deleteError } = await supabase
        .from('product_recommendations')
        .delete()
        .not('product_id', 'is', null);
      if (deleteError) throw deleteError;

      if (productIds.length === 0) return;
      const { error } = await supabase
        .from('product_recommendations')
        .insert(productIds.map((product_id, position) => ({ product_id, position })));
      if (error) throw error;
      return;
    }

    const { error: deleteError } = await supabase
      .from('home_product_picks')
      .delete()
      .eq('list', list);
    if (deleteError) throw deleteError;

    if (productIds.length === 0) return;
    const { error } = await supabase
      .from('home_product_picks')
      .insert(productIds.map((product_id, position) => ({ list, product_id, position })));
    if (error) throw error;
  }

  async countExisting(ids: string[]): Promise<number> {
    const { count, error } = await supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .in('id', ids);
    if (error) throw error;
    return count || 0;
  }

  /** True when at least one product belongs to one of these categories. */
  async hasProductsIn(categories: string[]): Promise<boolean> {
    if (categories.length === 0) return false;
    const { data, error } = await supabase
      .from('products')
      .select('id')
      .in('category', categories)
      .not('image_url', 'is', null)
      .neq('image_url', '')
      .limit(1);
    if (error) throw error;
    return (data?.length ?? 0) > 0;
  }

  /** "l-oreal-paris" -> every way the brand is written on products. */
  async findBrandSpellings(slug: string): Promise<string[]> {
    const { data, error } = await supabase
      .from('product_brands')
      .select('spellings')
      .eq('slug', slug)
      .maybeSingle();
    if (error) throw error;
    return (data?.spellings as string[] | undefined) ?? [];
  }

  async findAll(
    limit: number,
    offset: number,
    category?: string,
    search?: string,
    minPrice?: number,
    maxPrice?: number,
    sort?: ProductSort,
    includeWithoutPicture = false,
    nameHas?: string,
    /** Exact spellings of one brand, from findBrandSpellings(). */
    brands?: string[]
  ): Promise<{ products: Product[]; total: number }> {
    let query = supabase.from('products').select('*', { count: 'exact' });
    if (!includeWithoutPicture) query = withPicture(query);
    query = applyNameFilters(query, parseNameHas(nameHas));
    if (brands) query = query.in('brand', brands);

    if (category) {
      const categories = category.split(',').map((value) => value.trim()).filter(Boolean);
      if (categories.length === 1) query = query.eq('category', categories[0]);
      else if (categories.length > 1) query = query.in('category', categories);
    }
    if (search) {
      const term = sanitizeSearch(search);
      if (term) query = query.or(`name.ilike.%${term}%,brand.ilike.%${term}%,category.ilike.%${term}%`);
    }
    if (minPrice !== undefined) query = query.gte('price', minPrice);
    if (maxPrice !== undefined) query = query.lte('price', maxPrice);
    if (sort === 'price_asc' || sort === 'price_desc') {
      // The id makes the order stable, so no product repeats across pages.
      query = query
        .order('price', { ascending: sort === 'price_asc' })
        .order('id', { ascending: true });
    }

    const { data: products, count, error } = await query.range(offset, offset + limit - 1);

    if (error) throw error;

    return {
      products: products || [],
      total: count || 0,
    };
  }

  async findPriceBounds(
    category?: string,
    search?: string,
    includeWithoutPicture = false,
    nameHas?: string,
    /** Exact spellings of one brand, from findBrandSpellings(). */
    brands?: string[]
  ): Promise<{ min: number; max: number }> {
    const nameFilters = parseNameHas(nameHas);
    const findPrice = async (ascending: boolean) => {
      let query = supabase
        .from('products')
        .select('price')
        .order('price', { ascending })
        .limit(1);
      if (!includeWithoutPicture) query = withPicture(query);
      query = applyNameFilters(query, nameFilters);
      if (brands) query = query.in('brand', brands);
      if (category) {
        const categories = category.split(',').map((value) => value.trim()).filter(Boolean);
        if (categories.length === 1) query = query.eq('category', categories[0]);
        else if (categories.length > 1) query = query.in('category', categories);
      }
      if (search) {
        const term = sanitizeSearch(search);
        if (term) query = query.or(`name.ilike.%${term}%,brand.ilike.%${term}%,category.ilike.%${term}%`);
      }
      const { data, error } = await query;
      if (error) throw error;
      return Number(data?.[0]?.price ?? 0);
    };

    const [min, max] = await Promise.all([
      findPrice(true),
      findPrice(false),
    ]);
    return { min, max };
  }

  async create(input: CreateProductInput): Promise<Product> {
    const { data, error } = await supabase
      .from('products')
      .insert(input)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async update(id: string, input: UpdateProductInput): Promise<Product> {
    const { data, error } = await supabase
      .from('products')
      .update(input)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;
  }

  async updateStock(id: string, quantity: number): Promise<void> {
    const { error } = await supabase
      .from('products')
      .update({ stock: quantity })
      .eq('id', id);

    if (error) throw error;
  }
}
