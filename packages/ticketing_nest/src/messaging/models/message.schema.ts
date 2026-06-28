import { Prop, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { Schema } from '@nestjs/mongoose';
import { User } from 'src/users/models/users.schema';

export type MessageDocument = Message & Document & { _id: Types.ObjectId };

@Schema({ timestamps: true })
export class Message {
  @Prop({ type: Types.ObjectId, ref: 'Ticket' })
  ticketId: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  sender: User;

  @Prop({ required: true }) content: string;

  @Prop({ default: Date.now }) sentAt: Date;
}


export const MessageSchema = SchemaFactory.createForClass(Message);