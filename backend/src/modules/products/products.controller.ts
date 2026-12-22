import { FastifyRequest, FastifyReply } from 'fastify';
import { ProductsService } from './products.service.js';
import { CreateProductInput, UpdateProductInput, HOME_LISTS, HomeList } from './products.repository.js';
import { sendSuccess, sendCreated, sendNoContent } from '../../common/utils/http.js';
import { AppError } from '../../common/errors/AppError.js';
import { assertAdmin } from '../../common/middlewares/admin.js';
import { downloadProductImage } from './products.storage.js';
import { getCachedImage, parseImageWidth, setCachedImage, toWebp } from './products.images.js';

export class ProductsController {
  constructor(private service: ProductsService) {}


  private wantsBasePricing(request: FastifyRequest): boolean {
    return (
      (request as FastifyRequest<{ Querystring: { pricing?: string } }>).query
        ?.pricing === 'base' && request.user?.role === 'admin'
    );
  }

  async getProduct(
    request: FastifyRequest<{ Params: { id: string }; Querystring: { pricing?: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    const product = await this.service.getProduct(
      request.params.id,
      this.wantsBasePricing(request)
    );
    sendSuccess(reply, product);
  }

  async getCategoryAvailability(
    request: FastifyRequest<{ Body: { groups: Record<string, string[]> } }>,
    reply: FastifyReply
  ): Promise<void> {
    sendSuccess(reply, await this.service.getCategoryAvailability(request.body.groups));
  }

  /** ?list=bestsellers|deals; anything else means "Nos recommandations beauté". */
  private homeList(request: FastifyRequest): HomeList {
    const list = (request.query as { list?: string } | undefined)?.list;
    return HOME_LISTS.includes(list as HomeList) ? (list as HomeList) : 'recommended';
  }

  async getRecommended(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    sendSuccess(reply, await this.service.getRecommended(this.homeList(request)));
  }

  async setRecommended(
    request: FastifyRequest<{ Body: { productIds: string[] }; Querystring: { list?: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    await assertAdmin(request);
    sendSuccess(
      reply,
      await this.service.setRecommended(request.body.productIds, this.homeList(request))
    );
  }

  async getProducts(
    request: FastifyRequest<{
      Querystring: {
        page?: string;
        limit?: string;
        category?: string;
        search?: string;
        minPrice?: string;
        maxPrice?: string;
        sort?: string;
        pricing?: string;
        withPriceRange?: string;
        nameHas?: string;
        brand?: string;
      };
    }>,
    reply: FastifyReply
  ): Promise<void> {
    const page = request.query.page ? parseInt(request.query.page) : undefined;
    const limit = request.query.limit ? parseInt(request.query.limit) : undefined;
    const result = await this.service.getProducts({
      page,
      limit,
      category: request.query.category,
      search: request.query.search,
      minPrice: request.query.minPrice ? Number(request.query.minPrice) : undefined,
      maxPrice: request.query.maxPrice ? Number(request.query.maxPrice) : undefined,
      // Anything else keeps the default order.
      sort:
        request.query.sort === 'price_asc' || request.query.sort === 'price_desc'
          ? request.query.sort
          : undefined,
      basePricing: this.wantsBasePricing(request),
      withPriceRange: request.query.withPriceRange === 'true',
      nameHas: request.query.nameHas?.slice(0, 600),
      brand: request.query.brand?.slice(0, 120),
    });
    sendSuccess(reply, result);
  }

  async proxyImage(
    request: FastifyRequest<{ Querystring: { url?: string; w?: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    const rawUrl = request.query.url;
    if (!rawUrl) {
      throw AppError.badRequest('Image URL is required');
    }

    let imageUrl: URL;
    try {
      imageUrl = new URL(rawUrl);
    } catch {
      throw AppError.badRequest('Invalid image URL');
    }

    if (
      imageUrl.protocol !== 'https:' ||
      !['universparadiscount.ma', 'www.universparadiscount.ma'].includes(
        imageUrl.hostname
      )
    ) {
      throw AppError.badRequest('Image host is not allowed');
    }

    const width = parseImageWidth(request.query.w);
    const cacheKey = `remote|${imageUrl.href}|${width}`;
    const cached = getCachedImage(cacheKey);
    if (cached) {
      this.sendImage(reply, cached, 'public, max-age=604800, stale-while-revalidate=86400');
      return;
    }

    const response = await fetch(imageUrl, {
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      throw AppError.notFound('Product image not found');
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.startsWith('image/')) {
      throw AppError.badRequest('Remote resource is not an image');
    }

    const contentLength = Number(response.headers.get('content-length') ?? 0);
    if (contentLength > 5 * 1024 * 1024) {
      throw AppError.badRequest('Product image is too large');
    }

    const image = Buffer.from(await response.arrayBuffer());
    if (image.length > 5 * 1024 * 1024) {
      throw AppError.badRequest('Product image is too large');
    }

    const optimized = await toWebp(image, contentType, width);
    setCachedImage(cacheKey, optimized);
    this.sendImage(reply, optimized, 'public, max-age=604800, stale-while-revalidate=86400');
  }

  private sendImage(
    reply: FastifyReply,
    image: { buffer: Buffer; contentType: string },
    cacheControl: string
  ): void {
    reply.header('Cache-Control', cacheControl).type(image.contentType).send(image.buffer);
  }

  async getStoredImage(
    request: FastifyRequest<{ Querystring: { path?: string; w?: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    const path = request.query.path;
    if (!path) {
      throw AppError.badRequest('Image path is required');
    }

    const width = parseImageWidth(request.query.w);
    const cacheKey = `stored|${path}|${width}`;
    const cached = getCachedImage(cacheKey);
    if (cached) {
      this.sendImage(reply, cached, 'public, max-age=31536000, immutable');
      return;
    }

    const image = await downloadProductImage(path);
    const optimized = await toWebp(image.buffer, image.contentType, width);
    setCachedImage(cacheKey, optimized);
    this.sendImage(reply, optimized, 'public, max-age=31536000, immutable');
  }

  async uploadImage(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    await assertAdmin(request);

    const file = await request.file();
    if (!file) {
      throw AppError.badRequest('Aucun fichier fourni');
    }

    if (!file.mimetype.startsWith('image/')) {
      throw AppError.badRequest('Le fichier doit être une image');
    }

    const buffer = await file.toBuffer();
    const url = await this.service.uploadImage(buffer, file.mimetype);
    sendCreated(reply, { url });
  }

  async createProduct(
    request: FastifyRequest<{ Body: CreateProductInput }>,
    reply: FastifyReply
  ): Promise<void> {
    await assertAdmin(request);
    const product = await this.service.createProduct(request.body);
    sendCreated(reply, product);
  }

  async updateProduct(
    request: FastifyRequest<{ Params: { id: string }; Body: UpdateProductInput }>,
    reply: FastifyReply
  ): Promise<void> {
    await assertAdmin(request);
    const product = await this.service.updateProduct(request.params.id, request.body);
    sendSuccess(reply, product);
  }

  async deleteProduct(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    await assertAdmin(request);
    await this.service.deleteProduct(request.params.id);
    sendNoContent(reply);
  }
}
