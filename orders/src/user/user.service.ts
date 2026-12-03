import { Injectable } from '@nestjs/common';

import { UsersRepository } from './user.repository';
import { UserNotFoundException } from './exceptions/user-not-found-exception';

@Injectable()
export class UserService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async ensureUserExists(userId: number): Promise<void> {
    if (!(await this.usersRepository.existsById(userId))) {
      throw new UserNotFoundException(userId);
    }
  }
}
