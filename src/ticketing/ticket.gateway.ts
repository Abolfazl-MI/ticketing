import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

import { MessagingService } from 'src/messaging/messaging.service';
import { TicketingService } from './ticketing.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { TicketStatus } from './models';
import { JwtService } from '@nestjs/jwt';
import { Logger } from '@nestjs/common';

const userSocketMap = new Map<string, string>();

@WebSocketGateway({ cors: true, namespace: 'tickets' })
export class TicketingGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  logger: Logger = new Logger('Gateway');
  afterInit(server: any) {
    server.use((socket: Socket, next) => {
      try {
        this.logger.warn('connection made->', {
          auth:
            socket.handshake.auth?.token ||
            socket.handshake.headers?.authorization?.replace('Bearer ', '') ||
            socket.handshake.query?.token,
        });
        // 1. Extract token – prefer from auth, fallback to headers/query
        const token =
          socket.handshake.auth?.token ||
          socket.handshake.headers?.authorization?.replace('Bearer ', '') ||
          socket.handshake.query?.token;

        if (!token) {
          return next(new Error('Authentication token missing'));
        }

        // 2. Verify token using JwtService
        const payload = this.jwtService.verify(token, {
          secret: process.env.JWT_SECRET, // or get from config
        });

        // 3. Attach user to socket.data
        socket.data.user = {
          id: payload.sub || payload.id, // adjust based on your token payload
          role: payload.role,
        };
        this.logger.warn(`user data is ${JSON.stringify(socket.data.user)}`);
        next(); // success
      } catch (error) {
        // Token invalid or expired
        return next(new Error('Invalid or expired token'));
      }
    });
  }

  @WebSocketServer() server: Server;
  constructor(
    private ticketsService: TicketingService,
    private messagesService: MessagingService,
    private jwtService: JwtService,
  ) {}

  handleConnection(client: Socket) {
    this.logger.warn(`connection data: `, JSON.stringify(client.data));
    const { user } = client.data;
    const { id, role } = user;
    // const userId = client.handshake.query.userId as string;
    // const role = client.handshake.query.role as string;
    // if (!userId) {
    //   client.disconnect();
    //   return;
    // }
    client.data.user = { id: id, role: role };
    userSocketMap.set(id, client.id);

    if (role === 'support') {
      client.join('agents');
      this.logger.warn(`Support ${id} connected`);
    } else {
      this.logger.warn(`User ${id} connected`);
    }
  }

  handleDisconnect(client: any) {
    this.logger.error(
      `disconnection is being initiated`,
      JSON.stringify(client.data),
    );
    const userId = client.data.user?.id;
    if (userId) userSocketMap.delete(userId);
  }

  @SubscribeMessage('ticket:create')
  async handleCreate(
    @ConnectedSocket() client: Socket,
    @MessageBody() dto: CreateTicketDto,
  ) {
    try {
      this.logger.error('on create called');
      const user = client.data.user;
      const ticket = await this.ticketsService.createTicket(dto, user.id);

      client.join(`ticket-${ticket._id}`);
      this.server.to('agents').emit('ticket:new', ticket);

      return { event: 'ticket:created', data: ticket };
    } catch (error) {
      throw new Error(error as any);
    }
  }

  @SubscribeMessage('ticket:pick')
  async handlePick(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { ticketId: string },
  ) {
    const support = client.data.user;
    const ticket = await this.ticketsService.assignTicket(
      payload.ticketId,
      support.id,
    );
    client.join(`ticket-${ticket._id}`);
    const clientSocketId = userSocketMap.get(ticket.createdBy._id.toString());

    if (clientSocketId) {
      this.server.to(clientSocketId).emit('ticket:assigned', {
        ticketId: ticket._id,
        message:
          'Your ticket is assigned to support and will be responded to very soon!',
      });
    }
    this.server.to(`ticket-${ticket._id}`).emit('ticket:updated', ticket);
    return { event: 'ticket:picked', data: ticket };
  }

  @SubscribeMessage('message:send')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { ticketId: string; content: string },
  ) {
    const user = client.data.user;
    const message = await this.messagesService.addMessage(
      payload.ticketId,
      {
        id: user.id,
        role: user.role,
      },
      payload.content,
    );
    this.server.to(`ticket-${payload.ticketId}`).emit('message:new', message);
    return { success: true };
  }

  @SubscribeMessage('ticket:resolve')
  async handleResolve(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { ticketId: string },
  ) {
    const user = client.data.user;

    // authorization need to pass user founded token to this function
    const ticket = await this.ticketsService.updateStatus(
      {
        status: TicketStatus.RESOLVED,
        ticketId: payload.ticketId,
      },
      { id: user.id, role: user.role },
    );
    this.server.to(`ticket-${ticket._id}`).emit('ticket:updated', ticket);
    this.server.to('agents').emit('ticket:updated', ticket);
  }
  @SubscribeMessage('ticket:close')
  async handleClose(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { ticketId: string },
  ) {
    const user = client.data.user;

    const ticket = await this.ticketsService.updateStatus(
      {
        status: TicketStatus.CLOSED,
        ticketId: payload.ticketId,
      },
      { id: user.id, role: user.role },
    );
    this.server.to(`ticket-${ticket._id}`).emit('ticket:updated', ticket);
    this.server.to('agents').emit('ticket:updated', ticket);
    this.logger.log(
      `📢 Broadcasting ticket:updated for ${ticket._id} to agents`,
    );
  }

  @SubscribeMessage('ticket:join')
  async handelJoinTicket(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { ticketId: string },
  ) {
    client.join(`ticket-${payload.ticketId}`);
    this.logger.log(
      `Socket ${client.id} joined room ticket-${payload.ticketId}`,
    );
  }
}
