import {
  Body,
  Controller,
  Get,
  Logger,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { TicketingService } from './ticketing.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { AuthGuard } from 'src/commons/guards/auth.guard';
import {
  ApiOperation,
  ApiCreatedResponse,
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiTags,
  ApiParam,
} from '@nestjs/swagger';
import { Permission } from 'src/commons/decorators/permission.decorator';
import { UserRole } from 'src/users/models/users.schema';
import { RolesGuard } from 'src/commons/guards/roles.guard';
import { AssignTicketDto } from './dto/assign-ticket.dto';
import { UpdateTicketStatus } from './dto/update-ticket-status.dto';

@Controller('ticketing')
@ApiTags('ticketing')
export class TicketingController {
  logger: Logger = new Logger('Ticketing-Controller');
  constructor(private readonly ticketingService: TicketingService) {}

  @UseGuards(AuthGuard)
  @Post('create-ticket')
  @ApiOperation({
    summary: 'create a new ticket',
    security: [{ 'JWT-auth': [] }], // <-- match the name used in addBearerAuth
  })
  @ApiCreatedResponse({
    description: 'Ticket successfully created.',
  })
  @ApiBadRequestResponse({ description: 'Invalid payload' })
  @ApiConflictResponse({ description: 'Ticket already exists' })
  //   require swagger auth
  async createTicket(@Body() body: CreateTicketDto, @Req() req: any) {
    return await this.ticketingService.createTicket(body, req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get('user-tickets')
  @ApiOperation({
    summary: 'get all tickets created by the user',
    security: [{ 'JWT-auth': [] }],
  })
  @ApiCreatedResponse({
    description: 'Tickets successfully retrieved.',
  })
  @ApiBadRequestResponse({ description: 'UnAuthorized access ' })
  @ApiConflictResponse({ description: 'Tickets not found' })
  async userTickets(@Req() req: any) {
    console.log('userTickets called with userId:', req.user.sub);
    return await this.ticketingService.findByUser(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get('ticket-by-id/:id')
  @ApiOperation({
    summary: 'get ticket by id',
    security: [{ 'JWT-auth': [] }],
  })
  @ApiCreatedResponse({
    description: 'Ticket successfully retrieved.',
  })
  @ApiBadRequestResponse({ description: 'UnAuthorized access ' })
  @ApiConflictResponse({ description: 'Ticket not found' })
  @ApiParam({
    name: 'id',
    description: 'MongoDB ObjectId of the ticket',
    type: String,
    required: true,
  })
  async getTicketById(@Req() req: any, @Param() params: any) {
    return await this.ticketingService.findById(params.id);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Permission(UserRole.ADMIN)
  @Post('assign-ticket')
  @ApiOperation({
    summary: 'assign ticket to an agent',
    security: [{ 'JWT-auth': [] }],
  })
  @ApiCreatedResponse({
    description: 'Ticket successfully assigned.',
  })
  @ApiBadRequestResponse({ description: 'Invalid payload' })
  @ApiConflictResponse({ description: 'Ticket not found or already assigned' })
  async assignTicket(@Body() body: AssignTicketDto) {
    return await this.ticketingService.assignTicket(
      body.ticketId,
      body.agentId,
    );
  }

  @Permission(UserRole.ADMIN, UserRole.SUPPORT)
  @UseGuards(AuthGuard, RolesGuard)
  @Post('update-ticket-status')
  @ApiOperation({
    summary: 'update ticket status',
    security: [{ 'JWT-auth': [] }],
  })
  @ApiCreatedResponse({
    description: 'Ticket status successfully updated.',
  })
  @ApiBadRequestResponse({ description: 'Invalid payload' })
  @ApiConflictResponse({ description: 'Ticket not found or invalid status' })
  async updateStatus(@Body() body: UpdateTicketStatus, @Req() req: any) {
    return await this.ticketingService.updateStatus(body, req.user);
  }

  @Permission(UserRole.ADMIN, UserRole.SUPPORT)
  @UseGuards(AuthGuard, RolesGuard)
  @ApiOperation({
    summary: 'get all tickets, supports gets assigned tickets list',
    security: [{ 'JWT-auth': [] }],
  })
  @Get()
  async getAllTickets(@Req() req: any) {
    const userId =
      req.user.role === UserRole.SUPPORT ? req.user.sub : undefined;
    this.logger.warn('Filter userId:', userId);

    return await this.ticketingService.getTickets(userId);
  }
}
/**const userId = req.user.role === UserRole.SUPPORT ? req.user.id : undefined;
  return await this.ticketingService.getTickets(userId); */
