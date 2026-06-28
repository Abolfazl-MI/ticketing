import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Ticket, TicketSchema } from './models/tickets.schema';

import { TicketingService } from './ticketing.service';
import { TicketingController } from './ticketing.controller';
import { User, UserSchema } from 'src/users/models/users.schema';
import { TicketingGateway } from './ticket.gateway';
import { MessagingModule } from 'src/messaging/messaging.module';
@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: User.name,
        schema: UserSchema,
      },
      {
        name: Ticket.name,
        schema: TicketSchema,
      },
    ]),
    forwardRef(() => MessagingModule),
  ],
  controllers: [TicketingController, ],
  providers: [TicketingService,TicketingGateway],
  exports: [TicketingService],
})
export class TicketingModule {}
