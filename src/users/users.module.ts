import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UserService } from './users.services';
import {
  User,
  UserDocument,
  UserRole,
  UserSchema,
} from './models/users.schema';

import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
  providers: [UserService],
  controllers: [UsersController],
})
export class UsersModule {}
