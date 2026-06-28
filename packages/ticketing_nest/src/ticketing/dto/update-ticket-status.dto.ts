import { IsEnum, IsMongoId, IsNotEmpty } from 'class-validator';
import { TicketStatus } from '../models';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateTicketStatus {
  @ApiProperty({
    required: true,
    description: 'ticket id',
  })
  @IsNotEmpty()
  @IsMongoId()
  ticketId: string;

  @ApiProperty({
    required: true,
    description: 'ticket status',
    enum: TicketStatus,
    enumName: 'TicketStatus',
  })
  @IsNotEmpty()
  @IsEnum(TicketStatus, {
    message: `ticket status should be one of followings : ${Object.values(TicketStatus)}`,
  })
  status: TicketStatus;
}
