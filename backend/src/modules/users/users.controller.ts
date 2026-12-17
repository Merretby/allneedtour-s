import { FastifyRequest, FastifyReply } from 'fastify';
import { UsersService } from './users.service.js';
import { sendSuccess, sendNoContent } from '../../common/utils/http.js';
import { AppError } from '../../common/errors/AppError.js';
import { assertAdmin, forgetAdminRole } from '../../common/middlewares/admin.js';
import { UpdateUserInput } from './users.schema.js';

export class UsersController {
  constructor(private service: UsersService) {}

  private async assertSelfOrAdmin(request: FastifyRequest, targetId: string): Promise<void> {
    if (request.user!.userId === targetId) return;
    try {
      await assertAdmin(request);
    } catch {
      throw AppError.forbidden('You can only access your own account');
    }
  }

  async getUser(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    await this.assertSelfOrAdmin(request, request.params.id);
    const user = await this.service.getUser(request.params.id);
    sendSuccess(reply, user);
  }

  async getUsers(
    request: FastifyRequest<{ Querystring: { page?: string; limit?: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    await assertAdmin(request);
    const page = request.query.page ? parseInt(request.query.page) : undefined;
    const limit = request.query.limit ? parseInt(request.query.limit) : undefined;
    const result = await this.service.getUsers({ page, limit });
    sendSuccess(reply, result);
  }

  async updateUser(
    request: FastifyRequest<{
      Params: { id: string };
      Body: UpdateUserInput;
    }>,
    reply: FastifyReply
  ): Promise<void> {
    await this.assertSelfOrAdmin(request, request.params.id);
    const user = await this.service.updateUser(request.params.id, request.body);
    sendSuccess(reply, user);
  }

  async deleteUser(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    await this.assertSelfOrAdmin(request, request.params.id);
    await this.service.deleteUser(request.params.id);
    forgetAdminRole(request.params.id);
    sendNoContent(reply);
  }
}
