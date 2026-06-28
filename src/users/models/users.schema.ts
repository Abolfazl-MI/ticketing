import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { Document, Types } from 'mongoose';

export enum UserRole {
  USER = 'user',
  SUPPORT = 'support',
  ADMIN= 'admin',
}

export type UserDocument = User & Document & { _id: Types.ObjectId };

@Schema({ timestamps: true })
export class User {
  @ApiProperty({ example: 'John', description: 'First name' })
  @Prop()
  name: string;

  @ApiProperty({ example: 'Doe', description: 'Last name' })
  @Prop()
  fname: string;

  @ApiProperty({ example: 'john.doe@example.com', description: 'Email address' })
  @Prop()
  email: string;

  @ApiProperty({ description: 'Hashed password (never exposed in responses)' })
  @Prop()
  password: string;

  @ApiProperty({
    example: null,
    description: 'Currently active refresh token, if any',
    nullable: true,
  })
  @Prop({ default: null, allowNull: true, type: String })
  refreshToken: string | null;

  @ApiProperty({
    enum: UserRole,
    example: UserRole.USER,
    description: 'Role assigned to the user',
  })
  @Prop({
    type: String,
    enum: UserRole,
    default: UserRole.USER,
    required: true,
  })
  role: UserRole;

  @ApiProperty({
    example: false,
    description: 'Whether the email has been confirmed',
  })
  @Prop({ default: false })
  isEmailConfirmed: boolean;

  @ApiProperty({
    example: null,
    description: 'Token used to confirm the email',
    nullable: true,
  })
  @Prop({ default: null, allowNull: true, type: String })
  emailConfirmationToken: string | null;

  @ApiProperty({
    example: null,
    description: 'Expiration date for the email confirmation token',
    nullable: true,
  })
  @Prop({ default: null, allowNull: true, type: Date })
  emailConfirmationExpires: Date | null;

  @ApiProperty({
    example: null,
    description: 'Token used to reset the password',
    nullable: true,
  })
  @Prop({ default: null, allowNull: true, type: String })
  passwordResetToken: string | null;

  @ApiProperty({
    example: null,
    description: 'Expiration date for the password reset token',
    nullable: true,
  })
  @Prop({ default: null, allowNull: true, type: Date })
  passwordResetExpires: Date | null;
}

export const UserSchema = SchemaFactory.createForClass(User);
