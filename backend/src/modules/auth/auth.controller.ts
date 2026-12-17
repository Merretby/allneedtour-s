import { FastifyRequest, FastifyReply } from 'fastify';
import { AuthService } from './auth.service.js';
import { RegisterInput, LoginInput, ChangePasswordInput } from './auth.schema.js';
import { sendSuccess, sendCreated } from '../../common/utils/http.js';

export class AuthController {
  constructor(private service: AuthService) {}

  async register(
    request: FastifyRequest<{ Body: RegisterInput }>,
    reply: FastifyReply
  ): Promise<void> {
    const result = await this.service.register(request.body);
    sendCreated(reply, result);
  }

  async login(
    request: FastifyRequest<{ Body: LoginInput }>,
    reply: FastifyReply
  ): Promise<void> {
    const result = await this.service.login(request.body);
    sendSuccess(reply, result);
  }

  async changePassword(
    request: FastifyRequest<{ Body: ChangePasswordInput }>,
    reply: FastifyReply
  ): Promise<void> {
    await this.service.changePassword(request.user!.userId, request.body);
    sendSuccess(reply, { changed: true });
  }

  async me(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    const user = await this.service.getMe(request.user!.userId);
    sendSuccess(reply, user);
  }
}
