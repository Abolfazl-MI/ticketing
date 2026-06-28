import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateTicketDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: 'Demanded service', description: 'title of ticket' })
  title: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: 'Description of the demanded service', description: 'description of ticket' })
  description: string;
}
