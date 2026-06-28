import { IsBoolean, IsOptional } from 'class-validator';

export class GetTicketMessagesDto {
  @IsOptional()
  @IsBoolean()
  me: boolean;
}
