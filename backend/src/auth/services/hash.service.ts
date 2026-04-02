import * as bcrypt from 'bcryptjs';
import { Injectable } from '@nestjs/common';
import { User } from '../../models/user.model';

@Injectable()
export class HashService {
  private static readonly saltRounds = 10;

  public async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, HashService.saltRounds);
  }

  public async checkPassword(
    user: User,
    inputPassword: string,
  ): Promise<boolean> {
    return bcrypt.compare(inputPassword, user.hashPassword);
  }
}
