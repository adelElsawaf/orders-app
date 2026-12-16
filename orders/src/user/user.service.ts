import { Injectable } from '@nestjs/common';

import { UserRepository } from './user.repository';
import { UserNotFoundException } from './exceptions/user-not-found-exception';

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async ensureUserExists(userId: number): Promise<void> {
    if (!(await this.userRepository.existsById(userId))) {
      throw new UserNotFoundException(userId);
    }
  }
}
