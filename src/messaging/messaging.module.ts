import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Message, MessageSchema } from './models/message.schema';
import { TicketingModule } from 'src/ticketing/ticketing.module';
import { MessagingService } from './messaging.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Message.name,
        schema: MessageSchema,
      },
    ]),
    forwardRef(() => TicketingModule),
  ],
  providers: [MessagingService],
  exports: [MessagingService],
})
export class MessagingModule {}
