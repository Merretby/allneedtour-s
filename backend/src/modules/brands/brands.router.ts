import { FastifyInstance } from 'fastify';
import { BrandsRepository, slugifyBrand, type BrandRow } from './brands.repository.js';
import { authenticate } from '../../common/middlewares/auth.js';
import { assertAdmin } from '../../common/middlewares/admin.js';
import { validate } from '../../common/middlewares/validate.js';
import { sendCreated, sendNoContent, sendSuccess } from '../../common/utils/http.js';
import { AppError } from '../../common/errors/AppError.js';
import {
  addBrandSchema,
  brandIdParamsSchema,
  updateBrandSchema,
  AddBrandInput,
  UpdateBrandInput,
} from './brands.schema.js';

/** Counting products per brand reads the whole catalogue, so shoppers share one answer. */
const PUBLIC_CACHE_MS = 60_000;

export async function brandsRouter(fastify: FastifyInstance): Promise<void> {
  const repo = new BrandsRepository();

  const listBrands = async () => {
    const brands = await repo.findAll();
    const found = await repo.findProductBrands(brands.map((brand) => brand.slug));
    const bySlug = new Map(found.map((brand) => [brand.slug, brand]));
    return brands.map((brand) => ({
      ...brand,
      products: bySlug.get(brand.slug)?.visible ?? 0,
      cover: bySlug.get(brand.slug)?.cover ?? null,
    }));
  };

  let publicBrands: { data: Awaited<ReturnType<typeof listBrands>>; expires: number } | null = null;
  const forgetPublicBrands = () => {
    publicBrands = null;
  };

  // Public: brands the admin shows, with at least one product shoppers can see.
  fastify.get('/', { config: { rateLimit: false } }, async (_request, reply) => {
    // Not cached by browsers: the admin's changes show on the next page load.
    reply.header('Cache-Control', 'no-cache');
    if (!publicBrands || publicBrands.expires <= Date.now()) {
      const data = (await listBrands()).filter((brand) => brand.visible && brand.products > 0);
      publicBrands = { data, expires: Date.now() + PUBLIC_CACHE_MS };
    }
    sendSuccess(reply, publicBrands.data);
  });

  // Admin: every brand of the list, even without products yet.
  fastify.get('/admin', { preHandler: [authenticate] }, async (request, reply) => {
    await assertAdmin(request);
    sendSuccess(reply, await listBrands());
  });

  // Admin: brands found on products, to pick from.
  fastify.get<{ Querystring: { q?: string } }>(
    '/admin/suggestions',
    { preHandler: [authenticate] },
    async (request, reply) => {
      await assertAdmin(request);
      const search = String(request.query.q ?? '').slice(0, 80);
      const found = await repo.searchProductBrands(search, 20);
      sendSuccess(
        reply,
        found.map(({ slug, name, visible }) => ({ slug, name, products: visible }))
      );
    }
  );

  fastify.post<{ Body: AddBrandInput }>(
    '/',
    { preHandler: [authenticate, validate(addBrandSchema)] },
    async (request, reply) => {
      await assertAdmin(request);
      const { name } = request.body;
      const slug = slugifyBrand(name);
      if (!slug) throw AppError.badRequest('Nom de marque invalide');
      const brand = await repo.create(slug, name);
      if (!brand) throw AppError.conflict('Cette marque est déjà dans la liste');
      forgetPublicBrands();
      sendCreated(reply, brand);
    }
  );

  fastify.patch<{ Params: { id: string }; Body: UpdateBrandInput }>(
    '/:id',
    {
      preHandler: [
        authenticate,
        validate(brandIdParamsSchema, 'params'),
        validate(updateBrandSchema),
      ],
    },
    async (request, reply) => {
      await assertAdmin(request);
      const { id } = request.params;
      const { name, visible } = request.body;
      let brand: BrandRow | null = null;
      if (name !== undefined) {
        if (!slugifyBrand(name)) throw AppError.badRequest('Nom de marque invalide');
        const renamed = await repo.rename(id, name);
        if (renamed === 'taken') throw AppError.conflict('Une autre marque porte déjà ce nom');
        brand = renamed;
      }
      if (visible !== undefined) brand = await repo.setVisible(id, visible);
      if (!brand) throw AppError.notFound('Marque introuvable');
      forgetPublicBrands();
      sendSuccess(reply, brand);
    }
  );

  // Removes the brand from the "Marques" section only; its products stay.
  fastify.delete<{ Params: { id: string } }>(
    '/:id',
    { preHandler: [authenticate, validate(brandIdParamsSchema, 'params')] },
    async (request, reply) => {
      await assertAdmin(request);
      if (!(await repo.deleteById(request.params.id))) throw AppError.notFound('Marque introuvable');
      forgetPublicBrands();
      sendNoContent(reply);
    }
  );
}
