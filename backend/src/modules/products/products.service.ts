import { ProductsRepository, Product, CreateProductInput, UpdateProductInput, ProductSort, HomeList } from './products.repository.js';
import { CampaignsRepository } from '../campaigns/campaigns.repository.js';
import { applyCampaignPricing } from '../campaigns/campaigns.pricing.js';
import { AppError } from '../../common/errors/AppError.js';
import { ErrorCodes } from '../../common/errors/error-codes.js';
import { calculatePagination, createPaginatedResult, PaginationParams } from '../../common/utils/pagination.js';
import { uploadProductImage } from './products.storage.js';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const CATEGORY_AVAILABILITY_TTL_MS = 5 * 60_000;
const categoryAvailabilityCache = new Map<string, { value: boolean; expires: number }>();

export class ProductsService {
  constructor(
    private repository: ProductsRepository,
    private campaignsRepository: CampaignsRepository = new CampaignsRepository()
  ) {}

  /** Accepts a product id or its slug, so old /product/<id> links keep working. */
  async getProduct(idOrSlug: string, basePricing = false): Promise<Product> {
    const [product, promoMap] = await Promise.all([
      UUID_PATTERN.test(idOrSlug)
        ? this.repository.findById(idOrSlug)
        : this.repository.findBySlug(idOrSlug.toLowerCase()),
      basePricing ? Promise.resolve(null) : this.campaignsRepository.getActivePromoMap(),
    ]);
    if (!product) {
      throw AppError.notFound('Product not found', ErrorCodes.PRODUCT_NOT_FOUND);
    }

    if (!promoMap) return product;
    return applyCampaignPricing(product, promoMap);
  }

  async getProducts(
    params: PaginationParams & {
      category?: string;
      search?: string;
      minPrice?: number;
      maxPrice?: number;
      sort?: ProductSort;
      /** Comma-separated words: the product name contains at least one. */
      nameHas?: string;
      /** Brand slug ("cerave"): only that brand's products. */
      brand?: string;
      basePricing?: boolean;
      /** The min/max price costs two extra queries: only pages with a price filter ask for it. */
      withPriceRange?: boolean;
    }
  ) {
    const { page, limit, offset } = calculatePagination(params);
    const brands = params.brand ? await this.repository.findBrandSpellings(params.brand) : undefined;
    const [{ products, total }, priceRange, promoMap] = await Promise.all([
      this.repository.findAll(
      limit,
      offset,
      params.category,
      params.search,
      params.minPrice,
      params.maxPrice,
      params.sort,
      // Admins (base pricing) also see products without a picture, to add one.
      params.basePricing,
      params.nameHas,
      brands
      ),
      params.withPriceRange
        ? this.repository.findPriceBounds(params.category, params.search, params.basePricing, params.nameHas, brands)
        : Promise.resolve(undefined),
      params.basePricing
        ? Promise.resolve(new Map<string, number>())
        : this.campaignsRepository.getActivePromoMap(),
    ]);
    const result = createPaginatedResult(products, total, page, limit);
    const resultWithPriceRange = { ...result, priceRange };

    if (promoMap.size === 0) return resultWithPriceRange;

    return {
      ...resultWithPriceRange,
      data: resultWithPriceRange.data.map((product) => applyCampaignPricing(product, promoMap)),
    };
  }

  /** For each navigation group, whether any product exists in its categories. */
  async getCategoryAvailability(
    groups: Record<string, string[]>
  ): Promise<Record<string, boolean>> {
    const now = Date.now();
    const entries = await Promise.all(
      Object.entries(groups).map(async ([key, categories]) => {
        const cacheKey = [...categories].sort().join('\u0000');
        const cached = categoryAvailabilityCache.get(cacheKey);
        if (cached && cached.expires > now) return [key, cached.value] as const;
        const value = await this.repository.hasProductsIn(categories);
        categoryAvailabilityCache.set(cacheKey, { value, expires: now + CATEGORY_AVAILABILITY_TTL_MS });
        return [key, value] as const;
      })
    );
    return Object.fromEntries(entries);
  }

  async getRecommended(list: HomeList = 'recommended'): Promise<Product[]> {
    const [products, promoMap] = await Promise.all([
      this.repository.findRecommended(list),
      this.campaignsRepository.getActivePromoMap(),
    ]);
    if (promoMap.size === 0) return products;
    return products.map((product) => applyCampaignPricing(product, promoMap));
  }

  async setRecommended(productIds: string[], list: HomeList = 'recommended'): Promise<Product[]> {
    const unique = [...new Set(productIds)];
    if (unique.length > 0 && (await this.repository.countExisting(unique)) !== unique.length) {
      throw AppError.badRequest('One or more products do not exist');
    }
    await this.repository.replaceRecommended(unique, list);
    return this.getRecommended(list);
  }

  async createProduct(input: CreateProductInput): Promise<Product> {
    return this.repository.create(input);
  }

  async updateProduct(id: string, input: UpdateProductInput): Promise<Product> {
    const product = await this.repository.findById(id);
    if (!product) {
      throw AppError.notFound('Product not found', ErrorCodes.PRODUCT_NOT_FOUND);
    }
    return this.repository.update(id, input);
  }

  async uploadImage(buffer: Buffer, mimetype: string): Promise<string> {
    return uploadProductImage(buffer, mimetype);
  }

  async deleteProduct(id: string): Promise<void> {
    const product = await this.repository.findById(id);
    if (!product) {
      throw AppError.notFound('Product not found', ErrorCodes.PRODUCT_NOT_FOUND);
    }
    await this.repository.delete(id);
  }
}
