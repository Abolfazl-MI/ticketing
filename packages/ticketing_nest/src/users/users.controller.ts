import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserService } from './users.services';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @ApiOperation({
    summary: 'Create a sample random user (demo endpoint)',
  })
  @ApiOkResponse({ description: 'A randomly generated user is returned' })
  async getUsers() {
    const user = await this.userService.createUser();
    return { user };
  }
}
