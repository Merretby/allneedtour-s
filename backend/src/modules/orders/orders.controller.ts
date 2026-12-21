import { FastifyRequest, FastifyReply } from 'fastify';
import { OrdersService } from './orders.service.js';
import { Order } from './orders.repository.js';
import { sendSuccess, sendCreated } from '../../common/utils/http.js';
import { assertAdmin } from '../../common/middlewares/admin.js';

export class OrdersController {
  constructor(private service: OrdersService) {}

  async getOrder(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    const userId = request.user!.userId;
    const order = await this.service.getOrder(userId, request.params.id);
    sendSuccess(reply, order);
  }

  async getOrders(
    request: FastifyRequest<{ Querystring: { page?: string; limit?: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    const userId = request.user!.userId;
    const page = request.query.page ? parseInt(request.query.page) : undefined;
    const limit = request.query.limit ? parseInt(request.query.limit) : undefined;
    const result = await this.service.getOrders(userId, { page, limit });
    sendSuccess(reply, result);
  }

  async getAllOrders(
    request: FastifyRequest<{ Querystring: { page?: string; limit?: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    await assertAdmin(request);
    const page = request.query.page ? parseInt(request.query.page) : undefined;
    const limit = request.query.limit ? parseInt(request.query.limit) : undefined;
    const result = await this.service.getAllOrders({ page, limit });
    sendSuccess(reply, result);
  }

  async getCustomerHistory(
    request: FastifyRequest<{ Params: { userId: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    await assertAdmin(request);
    const { userId } = request.params;
    if (!/^[0-9a-f-]{36}$/i.test(userId)) {
      sendSuccess(reply, []);
      return;
    }
    sendSuccess(reply, await this.service.getCustomerHistory(userId));
  }

  async createOrder(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const userId = request.user!.userId;
    const order = await this.service.createOrder(userId);
    sendCreated(reply, order);
  }

  async updateOrderStatus(
    request: FastifyRequest<{ Params: { id: string }; Body: { status: Order['status'] } }>,
    reply: FastifyReply
  ): Promise<void> {
    await assertAdmin(request);
    const order = await this.service.updateOrderStatus(
      request.params.id,
      request.body.status,
      request.user!.userId
    );
    sendSuccess(reply, order);
  }
}
