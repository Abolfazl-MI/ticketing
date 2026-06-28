import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { TicketingModule } from './ticketing/ticketing.module';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { MessagingModule } from './messaging/messaging.module';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    JwtModule.registerAsync({
      global: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret:
          configService.get<string>('JWT_ACCESS_SECRET') || 'access-secret-key',
        signOptions: {
          expiresIn:
            configService.get<string>('JWT_ACCESS_SECRET') || ('1h' as any),
        }, // adjust as needed
      }),
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (conf: ConfigService) => ({
        uri: conf.get<string>('MONGO_URI'),
      }),
    }),
    UsersModule,
    AuthModule,
    TicketingModule,
    MessagingModule,
  ],
  controllers: [AppController],
  providers: [AppService],
  exports: [],
})
export class AppModule {}
