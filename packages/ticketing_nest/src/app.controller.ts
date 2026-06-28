import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('default')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Health check / hello endpoint' })
  @ApiOkResponse({ description: 'Returns a greeting string' })
  getHello(): string {
    return this.appService.getHello();
  }
}
