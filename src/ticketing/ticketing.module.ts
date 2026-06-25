import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Ticket, TicketSchema } from './models/tickets.schema';
import { Message, MessageSchema } from './models/message.schema';
import { TicketingService } from './ticketing.service';
import { TicketingController } from './ticketing.controller';
import { User, UserSchema } from 'src/users/models/users.schema';
@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name:User.name,
        schema:UserSchema
      },
      {
        name: Ticket.name,
        schema: TicketSchema,
      },
      {
        name: Message.name,
        schema: MessageSchema,
      },
    ]),
  ],
  controllers: [TicketingController],
  providers: [TicketingService],
  exports: [TicketingService],
})
export class TicketingModule {}
