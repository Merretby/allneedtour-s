import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AuthRepository, User } from './auth.repository.js';
import { RegisterInput, LoginInput, ChangePasswordInput } from './auth.schema.js';
import { AppError } from '../../common/errors/AppError.js';
import { ErrorCodes } from '../../common/errors/error-codes.js';

export class AuthService {
  constructor(private repository: AuthRepository) {}

  async register(input: RegisterInput): Promise<{ user: Omit<User, 'password_hash'>; token: string }> {
    const existingUser = await this.repository.findUserByEmail(input.email);
    if (existingUser) {
      throw AppError.conflict('Email already exists', ErrorCodes.EMAIL_ALREADY_EXISTS);
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await this.repository.createUser(
      input.email,
      input.name,
      input.phone,
      passwordHash
    );

    const token = this.generateToken(user.id, user.email, user.role);

    const { password_hash, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  }

  async login(input: LoginInput): Promise<{ user: Omit<User, 'password_hash'>; token: string }> {
    const user = await this.repository.findUserByEmail(input.email);
    if (!user) {
      throw AppError.unauthorized('Invalid credentials', ErrorCodes.INVALID_CREDENTIALS);
    }

    const isValidPassword = await bcrypt.compare(input.password, user.password_hash);
    if (!isValidPassword) {
      throw AppError.unauthorized('Invalid credentials', ErrorCodes.INVALID_CREDENTIALS);
    }

    const token = this.generateToken(user.id, user.email, user.role);

    const { password_hash, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  }

  async getMe(userId: string): Promise<Omit<User, 'password_hash'>> {
    const user = await this.repository.findUserById(userId);
    if (!user) {
      throw AppError.notFound('User not found', ErrorCodes.USER_NOT_FOUND);
    }
    const { password_hash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
    const user = await this.repository.findUserById(userId);
    if (!user) {
      throw AppError.notFound('User not found', ErrorCodes.USER_NOT_FOUND);
    }

    const isValidPassword = await bcrypt.compare(input.currentPassword, user.password_hash);
    if (!isValidPassword) {
      throw AppError.badRequest('Mot de passe actuel incorrect', ErrorCodes.INVALID_CREDENTIALS);
    }

    if (input.currentPassword === input.newPassword) {
      throw AppError.badRequest('Le nouveau mot de passe doit être différent de l’actuel');
    }

    await this.repository.updatePasswordHash(userId, await bcrypt.hash(input.newPassword, 10));
  }

  private generateToken(userId: string, email: string, role: User['role']): string {
    return jwt.sign({ userId, email, role }, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    });
  }
}
