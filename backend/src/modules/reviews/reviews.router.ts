import { FastifyInstance } from 'fastify';
import { ReviewsRepository, ReviewRow } from './reviews.repository.js';
import { authenticate } from '../../common/middlewares/auth.js';
import { assertAdmin } from '../../common/middlewares/admin.js';
import { validate } from '../../common/middlewares/validate.js';
import { sendNoContent, sendSuccess } from '../../common/utils/http.js';
import { AppError } from '../../common/errors/AppError.js';
import {
  moderateReviewSchema,
  reviewIdParamsSchema,
  saveReviewSchema,
  SaveReviewInput,
} from './reviews.schema.js';

/** "Leila Benali" -> "Leila B." : the public never sees full names or emails. */
export function publicAuthorName(name: string | null | undefined): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Client(e)';
  const first = parts[0];
  const last = parts.length > 1 ? ` ${parts[parts.length - 1][0].toUpperCase()}.` : '';
  return `${first}${last}`;
}

function toPublic(row: ReviewRow) {
  return {
    id: row.id,
    rating: row.rating,
    comment: row.comment,
    author: publicAuthorName(row.user?.name),
    created_at: row.created_at,
  };
}

export async function reviewsRouter(fastify: FastifyInstance): Promise<void> {
  const repo = new ReviewsRepository();
  const writeLimit = { rateLimit: { max: 10, timeWindow: 15 * 60 * 1000 } };

  // Public: approved reviews for the home page.
  fastify.get('/', async (_request, reply) => {
    // Not cached: an approval must show up on the next page load.
    reply.header('Cache-Control', 'no-cache');
    const rows = await repo.findApproved(20);
    sendSuccess(reply, rows.map(toPublic));
  });

  // The logged-in customer's own review (any status).
  fastify.get('/mine', { preHandler: [authenticate] }, async (request, reply) => {
    const row = await repo.findByUser(request.user!.userId);
    sendSuccess(reply, row && {
      id: row.id,
      rating: row.rating,
      comment: row.comment,
      approved: row.approved,
      updated_at: row.updated_at,
    });
  });

  fastify.put<{ Body: SaveReviewInput }>(
    '/mine',
    { preHandler: [authenticate, validate(saveReviewSchema)], config: writeLimit },
    async (request, reply) => {
      const { rating, comment } = request.body;
      const row = await repo.upsertForUser(request.user!.userId, rating, comment);
      sendSuccess(reply, {
        id: row.id,
        rating: row.rating,
        comment: row.comment,
        approved: row.approved,
        updated_at: row.updated_at,
      });
    }
  );

  fastify.delete('/mine', { preHandler: [authenticate] }, async (request, reply) => {
    await repo.deleteByUser(request.user!.userId);
    sendNoContent(reply);
  });

  // Admin: every review, waiting ones first.
  fastify.get('/admin', { preHandler: [authenticate] }, async (request, reply) => {
    await assertAdmin(request);
    const rows = await repo.findAll();
    sendSuccess(
      reply,
      rows.map((row) => ({
        id: row.id,
        rating: row.rating,
        comment: row.comment,
        approved: row.approved,
        created_at: row.created_at,
        updated_at: row.updated_at,
        author: publicAuthorName(row.user?.name),
        user_name: row.user?.name ?? null,
        user_email: row.user?.email ?? null,
      }))
    );
  });

  fastify.patch<{ Params: { id: string }; Body: { approved: boolean } }>(
    '/:id',
    {
      preHandler: [
        authenticate,
        validate(reviewIdParamsSchema, 'params'),
        validate(moderateReviewSchema),
      ],
    },
    async (request, reply) => {
      await assertAdmin(request);
      const row = await repo.setApproved(request.params.id, request.body.approved);
      if (!row) throw AppError.notFound('Avis introuvable');
      sendSuccess(reply, { id: row.id, approved: row.approved });
    }
  );

  fastify.delete<{ Params: { id: string } }>(
    '/:id',
    { preHandler: [authenticate, validate(reviewIdParamsSchema, 'params')] },
    async (request, reply) => {
      await assertAdmin(request);
      if (!(await repo.deleteById(request.params.id))) throw AppError.notFound('Avis introuvable');
      sendNoContent(reply);
    }
  );
}
