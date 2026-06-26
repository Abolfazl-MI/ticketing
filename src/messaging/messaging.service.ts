import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter } from 'mongoose';
import { Message } from './models/message.schema';
import { UserDocument } from 'src/users/models/users.schema';
import { ResponseStatus, TicketStatus } from 'src/ticketing/models';
import { TicketingService } from 'src/ticketing/ticketing.service';

export interface SocketUser {
  id: string;
  role: string;
}

@Injectable()
export class MessagingService {
  constructor(
    @InjectModel(Message.name) private messageModel: Model<Message>,
    private ticketsService: TicketingService,
  ) {}

  async addMessage(
    ticketId: string,
    sender: SocketUser,
    content: string,
  ): Promise<Message> {
    const ticket = await this.ticketsService.findById(ticketId);
    if (!ticket) throw new NotFoundException('Ticket not found');
    const newMessage = new this.messageModel({
      ticketId,
      sender: sender.id,
      content,
    });
    await newMessage.save();
    // dealing with ticket

    if (sender.role === 'user') {
      ticket.response_status = ResponseStatus.CLIENT_RESPONSE;
    } else if (sender.role === 'support') {
      ticket.response_status = ResponseStatus.SUPPORT_RESPONSE;
    }
    if (ticket.status === TicketStatus.CLOSED) {
      ticket.status = TicketStatus.INPROGRESS;
    }
    if (ticket.status === TicketStatus.ASSIGNED && sender.role === 'support') {
      ticket.status = TicketStatus.INPROGRESS;
    }
    if (ticket.status === TicketStatus.RESOLVED) {
      ticket.status = TicketStatus.INPROGRESS;
    }
    await ticket.save();
    return newMessage.populate('sender', 'name email role');
  }

  async findByTicket(ticketId: string, senderId?: string): Promise<Message[]> {
    const filter: QueryFilter<Message> = {
      ticketId,
    };
    if (senderId) {
      filter.sender = senderId as any;
    }
    return this.messageModel
      .find(filter)
      .populate('sender', 'name email role')
      .sort({ sentAt: 1 });
  }
}
