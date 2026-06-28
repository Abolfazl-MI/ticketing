import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { Model } from 'mongoose';
import { User, UserDocument } from '../users/models/users.schema';
import {
  EmailConfirmationDto,
  LoginDto,
  RefreshTokenDto,
  ResetPasswordDto,
  SignUpDto,
} from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async signup(dto: SignUpDto) {
    const existing = await this.userModel.findOne({ email: dto.email });
    if (existing) {
      throw new BadRequestException('Email already in use');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);

    // Generate email confirmation token (random secure token)
    const emailConfirmationToken = await bcrypt.hash(
      `${dto.email}-${Date.now()}`,
      8,
    );
    const emailConfirmationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    const user = new this.userModel({
      name: dto.name,
      fname: dto.fname,
      email: dto.email,
      password: hashedPassword,
      emailConfirmationToken,
      emailConfirmationExpires,
    });
    await user.save();

    // In production, send this token via email. Returning it here for testing.
    return {
      message: 'Signup successful. Please confirm your email.',
      emailConfirmationToken,
      user: {
        id: user._id,
        name: user.name,
        fname: user.fname,
        email: user.email,
        isEmailConfirmed: user.isEmailConfirmed,
      },
    };
  }

  async login(dto: LoginDto) {
    const user = await this.userModel.findOne({ email: dto.email });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isEmailConfirmed) {
      throw new UnauthorizedException('Please confirm your email first');
    }

    return this.generateTokens(user);
  }

  async refreshToken(dto: RefreshTokenDto) {
    try {
      const payload = this.jwtService.verify<{ sub: string; type: string }>(
        dto.refreshToken,
        {
          secret:
            this.configService.get<string>('JWT_REFRESH_SECRET') ||
            'refresh-secret-key',
        },
      );

      if (payload.type !== 'refresh') {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const user = await this.userModel.findById(payload.sub);
      if (!user || user.refreshToken !== dto.refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      return this.generateTokens(user);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.userModel.findOne({ email: dto.email });
    if (!user) {
      throw new BadRequestException('User not found');
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, 12);
    user.password = hashedPassword;
    user.refreshToken = null;
    await user.save();

    return { message: 'Password reset successfully' };
  }

  async confirmEmail(dto: EmailConfirmationDto) {
    const user = await this.userModel.findOne({
      emailConfirmationToken: dto.token,
    });

    if (!user) {
      throw new BadRequestException('Invalid confirmation token');
    }

    if (
      !user.emailConfirmationExpires ||
      user.emailConfirmationExpires < new Date()
    ) {
      throw new BadRequestException('Confirmation token has expired');
    }

    user.isEmailConfirmed = true;
    user.emailConfirmationToken = null;
    user.emailConfirmationExpires = null;
    await user.save();

    return { message: 'Email confirmed successfully' };
  }

  private async generateTokens(user: UserDocument) {
    const payload = {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(
      { ...payload, type: 'access' },
      {
        secret:
          this.configService.get<string>('JWT_ACCESS_SECRET') ||
          'access-secret-key',
        expiresIn:
          (this.configService.get<string>('JWT_ACCESS_EXPIRES') as any) ||
          '15m',
      },
    );

    const refreshToken = this.jwtService.sign(
      { sub: user._id.toString(), type: 'refresh' },
      {
        secret:
          this.configService.get<string>('JWT_REFRESH_SECRET') ||
          'refresh-secret-key',
        expiresIn:
          (this.configService.get<string>('JWT_REFRESH_EXPIRES') as any) ||
          '7d',
      },
    );

    user.refreshToken = refreshToken;
    await user.save();

    return {
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        fname: user.fname,
        email: user.email,
        role: user.role,
        isEmailConfirmed: user.isEmailConfirmed,
      },
    };
  }
}