import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument, UserRole } from './models/users.schema';
import { Model } from 'mongoose';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async createUser() {
    const names = ['ali', 'reza', 'zahra', 'abolfazl'];
    const selectedNameIndex = Math.ceil(Math.random() * names.length);
    const selectedFamilyI = Math.ceil(Math.random() * names.length);
    const user = new this.userModel({
      name: names[selectedNameIndex],
      fname: `${names[selectedNameIndex]}_${names[selectedFamilyI]}`,
      email: `${names[selectedNameIndex]}_${names[selectedFamilyI]}@gmail.com`,
      password: 'bullshit!',
      role: UserRole.USER,
    });
    await user.save();
    return user;
  }
}
