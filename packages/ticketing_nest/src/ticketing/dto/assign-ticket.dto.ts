import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty, IsString } from 'class-validator';

export class AssignTicketDto {
  @ApiProperty({
    required: true,
    description: 'The ID of the ticket to be assigned',
    type: String,
  })
  @IsNotEmpty()
  @IsMongoId()
  ticketId: string;

  @ApiProperty({
    required: true,
    description: 'The ID of the agent to whom the ticket will be assigned',
    type: String,
  })
  @IsNotEmpty()
  @IsMongoId()
  agentId: string;
}
