import { Body, Controller, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import {
  EmailConfirmationDto,
  LoginDto,
  RefreshTokenDto,
  ResetPasswordDto,
  SignUpDto,
} from './dto/auth.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiCreatedResponse({
    description: 'User successfully registered. Email confirmation required.',
  })
  @ApiBadRequestResponse({ description: 'Invalid payload or email in use' })
  @ApiConflictResponse({ description: 'Email already exists' })
  async signup(@Body() dto: SignUpDto) {
    return this.authService.signup(dto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiOkResponse({ description: 'Returns access and refresh tokens' })
  @ApiUnauthorizedResponse({
    description: 'Invalid credentials or unconfirmed email',
  })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('refresh-token')
  @ApiOperation({ summary: 'Exchange a refresh token for a new access token' })
  @ApiOkResponse({ description: 'Returns a new access token' })
  @ApiUnauthorizedResponse({ description: 'Invalid or expired refresh token' })
  async refreshToken(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshToken(dto);
  }

  @Post('reset-password')
  @ApiOperation({ summary: 'Reset the user password' })
  @ApiOkResponse({ description: 'Password reset successful' })
  @ApiBadRequestResponse({ description: 'Invalid payload' })
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }

  @Post('email-confirmation')
  @ApiOperation({ summary: 'Confirm the user email address' })
  @ApiOkResponse({ description: 'Email successfully confirmed' })
  @ApiBadRequestResponse({ description: 'Invalid or expired token' })
  async confirmEmail(@Body() dto: EmailConfirmationDto) {
    return this.authService.confirmEmail(dto);
  }
}