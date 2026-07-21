import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import authRepository from '../repositories/authRepository.js';
import AppError from '../utils/AppError.js';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';

class AuthService {
  async login(username, password) {
    if (!username || !password) {
      throw new AppError('Username and password are required', 400, 'VALIDATION_ERROR');
    }

    if (!JWT_SECRET) {
      throw new AppError('Server auth is misconfigured (missing JWT_SECRET)', 500, 'CONFIG_ERROR');
    }

    const admin = await authRepository.findByUsername(username.trim());

    // Same error for "no such user" and "wrong password" — don't leak which one it was.
    if (!admin || !admin.isActive) {
      throw new AppError('Invalid username or password', 401, 'INVALID_CREDENTIALS');
    }

    const passwordMatches = await bcrypt.compare(password, admin.passwordHash);
    if (!passwordMatches) {
      throw new AppError('Invalid username or password', 401, 'INVALID_CREDENTIALS');
    }

    const token = jwt.sign(
      { sub: admin.id, username: admin.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return {
      token,
      admin: { id: admin.id, username: admin.username },
    };
  }
}

export default new AuthService();