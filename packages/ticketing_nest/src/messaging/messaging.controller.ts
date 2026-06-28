import { Controller, Get, Param, Query, Req, UseGuards } from '@nestjs/common';
import { MessagingService } from './messaging.service';
import { AuthGuard } from 'src/commons/guards/auth.guard';
import { ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import { GetTicketMessagesDto } from './dto/get-ticket-messages.dto';

@Controller('messaging')
export class MessagingController {
  constructor(private readonly messagingService: MessagingService) {}

  @ApiOperation({
    description: 'get ticket messages',
    security: [{ 'JWT-auth': [] }],
  })
  @ApiParam({
    name: 'ticketId',
    type: String,
  })
  @ApiQuery({
    name: 'me',
    required: false,
    type: Boolean,
    description: 'If true, only returns messages authored by the current user',
  })
  @Get('/:ticketId')
  @UseGuards(AuthGuard)
  async getTicketMessages(
    @Param() param: any,
    @Req() req: any,
    @Query() query: GetTicketMessagesDto,
  ) {
    const { ticketId } = param;
    const { sub: userId } = req.user;
    const { me } = query;
    return await this.messagingService.findByTicket(
      ticketId,
      me ? userId : undefined,
    );
  }
}
