import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Ticket, TicketDocument, TicketStatus } from './models';
import { Model, QueryFilter } from 'mongoose';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketStatus } from './dto/update-ticket-status.dto';
import { User, UserDocument, UserRole } from 'src/users/models/users.schema';

@Injectable()
export class TicketingService {
  private readonly logger: Logger;
  constructor(
    @InjectModel(Ticket.name)
    private readonly ticketModel: Model<TicketDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {
    this.logger = new Logger('TicketingService');
  }

  async getTickets(role: UserRole, userId?: string) {
    const filter: QueryFilter<TicketDocument> = {};
    if (userId) {
      switch (role) {
        case UserRole.USER:
          filter.createdBy = userId;
          break;
        case UserRole.SUPPORT:
          filter.assignedTo = userId;
          break;
      }
    }
    return await this.ticketModel.find(filter).populate('assignedTo', 'name');
  }

  async createTicket(
    ticketDto: CreateTicketDto,
    userId: string,
  ): Promise<TicketDocument> {
    const newTicket = new this.ticketModel({
      ...ticketDto,
      createdBy: userId,
      status: TicketStatus.CREATED,
    });
    return await newTicket.save();
  }
  async findById(id: string): Promise<TicketDocument> {
    const ticket = await this.ticketModel
      .findById(id)
      .populate('assignedTo', 'name');
    if (!ticket) throw new NotFoundException('Ticket not found');
    return ticket;
  }

  async findByUser(userId: string): Promise<TicketDocument[]> {
    return this.ticketModel
      .find({ createdBy: userId as any })
      .populate('assignedTo', 'name')
      .sort({ updatedAt: -1 });
  }

  async findActiveForSupport(): Promise<TicketDocument[]> {
    return this.ticketModel
      .find({
        status: {
          $in: [
            TicketStatus.CREATED,
            TicketStatus.ASSIGNED,
            TicketStatus.INPROGRESS,
          ],
        },
      })
      .populate('createdBy', 'name')
      .sort({ updatedAt: -1 });
  }

  async assignTicket(
    ticketId: string,
    agentId: string,
  ): Promise<TicketDocument> {
    const ticket = await this.ticketModel
      .findByIdAndUpdate(
        ticketId,
        { assignedTo: agentId, status: TicketStatus.ASSIGNED },
        { new: true },
      )
      .populate('createdBy') // <-- critical
      .populate('assignedTo')
      .exec();

    if (!ticket) {
      throw new BadRequestException(
        'Ticket is not available for assignment (already taken or invalid).',
      );
    }
    return ticket;
  }

  async updateStatus(
    updateTicketStatusDto: UpdateTicketStatus,
    user: { id: string; role: string },
  ): Promise<TicketDocument> {
    let ticket: TicketDocument | null = null;
    if (user.role === UserRole.SUPPORT) {
      ticket = await this.ticketModel.findOne({
        _id: updateTicketStatusDto.ticketId,
        'assignedTo': user.id,
      });
    } else if (user.role === UserRole.ADMIN || user.role===UserRole.USER) {
      ticket = await this.ticketModel.findOne({
        _id: updateTicketStatusDto.ticketId,
      });
    }
    if (!ticket) {
      throw new NotFoundException(
        'Ticket not found or you do not have permission to update it.',
      );
    }
    const newStatus = updateTicketStatusDto.status;
    // --- BUSINESS RULE: The "Closed" loop is NOT handled here.
    // Why? Because status changes from Closed happen automatically on NEW MESSAGES.
    // We will handle that in the MessageService.
    // Here we only handle MANUAL changes by support (Resolve, Close).
    const validManualTransitions: Record<TicketStatus, TicketStatus[]> = {
      [TicketStatus.CREATED]: [],
      [TicketStatus.ASSIGNED]: [
        TicketStatus.INPROGRESS,
        TicketStatus.RESOLVED,
        TicketStatus.CLOSED,
      ],
      [TicketStatus.INPROGRESS]: [TicketStatus.RESOLVED, TicketStatus.CLOSED],
      [TicketStatus.RESOLVED]: [TicketStatus.CLOSED],
      [TicketStatus.CLOSED]: [],
    };

    if (!validManualTransitions[ticket.status]?.includes(newStatus)) {
      throw new BadRequestException(
        `Cannot manually change status from ${ticket.status} to ${newStatus}`,
      );
    }

    ticket.status = newStatus;
    if (newStatus === TicketStatus.RESOLVED) ticket.resolvedAt = new Date();
    if (newStatus === TicketStatus.CLOSED) ticket.closedAt = new Date();

    return ticket.save();
  }
}
