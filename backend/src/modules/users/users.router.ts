import { FastifyInstance } from 'fastify';
import type { RouteHandlerMethod } from 'fastify';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { UsersRepository } from './users.repository.js';
import { authenticate } from '../../common/middlewares/auth.js';
import { validate } from '../../common/middlewares/validate.js';
import { updateUserSchema, userIdParamsSchema } from './users.schema.js';

export async function usersRouter(fastify: FastifyInstance): Promise<void> {
  const repository = new UsersRepository();
  const service = new UsersService(repository);
  const controller = new UsersController(service);

  fastify.get('/', { preHandler: [authenticate] }, controller.getUsers.bind(controller) as unknown as RouteHandlerMethod);

  fastify.get('/:id', { preHandler: [authenticate, validate(userIdParamsSchema, 'params')] }, controller.getUser.bind(controller) as unknown as RouteHandlerMethod);

  fastify.patch(
    '/:id',
    { preHandler: [authenticate, validate(userIdParamsSchema, 'params'), validate(updateUserSchema)] },
    controller.updateUser.bind(controller) as unknown as RouteHandlerMethod
  );

  fastify.delete('/:id', { preHandler: [authenticate, validate(userIdParamsSchema, 'params')] }, controller.deleteUser.bind(controller) as unknown as RouteHandlerMethod);
}
