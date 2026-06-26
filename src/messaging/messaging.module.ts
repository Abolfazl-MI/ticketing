import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Message, MessageSchema } from './models/message.schema';
import { TicketingModule } from 'src/ticketing/ticketing.module';
import { MessagingService } from './messaging.service';
import { MessagingController } from './messaging.controller';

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
  controllers:[MessagingController],
  exports: [MessagingService],
})
export class MessagingModule {}
