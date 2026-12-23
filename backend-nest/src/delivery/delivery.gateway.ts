import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { OrderDocument } from '../orders/schemas/order.schema';
import { docId } from '../common/doc-id';

@WebSocketGateway({
  cors: { origin: true, credentials: true },
})
export class DeliveryGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(DeliveryGateway.name);

  handleConnection(client: Socket) {
    this.logger.debug(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.debug(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('order:join')
  handleJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { orderId: string },
  ) {
    if (!payload?.orderId) {
      return { ok: false };
    }
    client.join(payload.orderId);
    return { ok: true, orderId: payload.orderId };
  }

  @SubscribeMessage('location:update')
  handleLocationUpdate(
    @MessageBody() payload: { orderId: string; lat: number; lng: number },
  ) {
    if (!payload?.orderId) {
      return { ok: false };
    }
    this.server.to(payload.orderId).emit('location:changed', payload);
    return { ok: true };
  }

  emitOrderUpdate(order: OrderDocument) {
    const payload = {
      id: docId(order),
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      estimatedMinutes: order.estimatedMinutes,
      timeline: order.timeline,
    };
    this.server.to(docId(order)).emit('order:updated', payload);
    this.server.to(order.orderNumber).emit('order:updated', payload);
  }
}
