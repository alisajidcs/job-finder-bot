import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserRole } from '../common/enums/user-role.enum';
import { UpdateUserDto } from './dto/update-user.dto';
import { User, UserDocument } from './schemas/user.schema';

interface CreateUserInput {
  fullName: string;
  email: string;
  passwordHash: string;
  role?: UserRole;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async createUser(input: CreateUserInput): Promise<UserDocument> {
    const normalizedEmail = input.email.toLowerCase().trim();

    const existingUser = await this.userModel
      .findOne({ email: normalizedEmail })
      .lean()
      .exec();

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    return this.userModel.create({
      ...input,
      email: normalizedEmail,
      role: input.role ?? UserRole.USER,
    });
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase().trim() }).exec();
  }

  async findById(id: string): Promise<UserDocument> {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async listUsers(
    page: number,
    limit: number,
  ): Promise<{
    data: UserDocument[];
    page: number;
    limit: number;
    total: number;
  }> {
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.userModel
        .find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.userModel.countDocuments(),
    ]);

    return {
      data,
      page,
      limit,
      total,
    };
  }

  async updateUser(id: string, payload: UpdateUserDto): Promise<UserDocument> {
    if (payload.email) {
      payload.email = payload.email.toLowerCase().trim();
      const existingUser = await this.userModel
        .findOne({ email: payload.email, _id: { $ne: id } })
        .lean()
        .exec();

      if (existingUser) {
        throw new ConflictException('Email already exists');
      }
    }

    const user = await this.userModel
      .findByIdAndUpdate(id, payload, { new: true, runValidators: true })
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async removeUser(id: string): Promise<{ deleted: boolean }> {
    const deletedUser = await this.userModel.findByIdAndDelete(id).exec();
    if (!deletedUser) {
      throw new NotFoundException('User not found');
    }

    return { deleted: true };
  }
}
