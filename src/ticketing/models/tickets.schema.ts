import { Prop, Schema, SchemaFactory, } from '@nestjs/mongoose';
import {Types, Document} from 'mongoose'
import { User,UserDocument } from 'src/users/models/users.schema';

export enum TicketStatus {
  CREATED = 'created',
  ASSIGNED = 'assigned',
  INPROGRESS = 'inprogress',
  RESOLVED = 'resolved',
  CLOSED = 'closed',
}

export enum ResponseStatus {
  CLIENT_RESPONSE = 'client_response',
  SUPPORT_RESPONSE = 'support_response',
}

export type TicketDocument = Ticket & Document & { _id: Types.ObjectId };

@Schema({ timestamps: true })
export class Ticket {
  @Prop({ required: true }) title: string;
  @Prop({ required: true }) description: string;

  @Prop({
    type: String,
    enum: TicketStatus,
    default: TicketStatus.CREATED,
  })
  status: TicketStatus;

  @Prop({
    type: String,
    enum: ResponseStatus,
    required: false,
  })
  response_status: ResponseStatus;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  createdBy: UserDocument; 

  @Prop({ type: Types.ObjectId, ref: 'User' })
  assignedTo: UserDocument; 


   @Prop({ type: Date })
  resolvedAt: Date;

  @Prop({ type: Date })
  closedAt: Date;
}


export const TicketSchema = SchemaFactory.createForClass(Ticket);