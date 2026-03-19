import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../middleware/auth.js';
import { AppError } from '../middleware/error-handler.js';
import type { AuthTokens } from '@lexenlogos/shared';

interface GoogleProfile {
  id: string;
  email: string;
  displayName?: string;
  avatarUrl?: string;
}

function issueTokens(userId: string, role: string): AuthTokens {
  return {
    accessToken: generateAccessToken(userId, role),
    refreshToken: generateRefreshToken(userId, role),
  };
}

export const authService = {
  async registerLocal(email: string, password: string, displayName?: string): Promise<AuthTokens> {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new AppError(409, 'Email already registered');

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        displayName: displayName || email.split('@')[0],
        provider: 'local',
        settings: { create: {} },
      },
    });

    return issueTokens(user.id, user.role);
  },

  async loginLocal(email: string, password: string): Promise<AuthTokens> {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) throw new AppError(401, 'Invalid credentials');
    if (user.isBanned) throw new AppError(403, 'Account is banned');
    if (!user.isActive) throw new AppError(403, 'Account is deactivated');

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new AppError(401, 'Invalid credentials');

    return issueTokens(user.id, user.role);
  },

  async handleGoogleAuth(profile: GoogleProfile): Promise<AuthTokens> {
    let user = await prisma.user.findFirst({
      where: { provider: 'google', providerId: profile.id },
    });

    if (!user) {
      user = await prisma.user.findUnique({ where: { email: profile.email } });
      if (user) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: { provider: 'google', providerId: profile.id },
        });
      } else {
        user = await prisma.user.create({
          data: {
            email: profile.email,
            displayName: profile.displayName || profile.email.split('@')[0],
            avatarUrl: profile.avatarUrl,
            provider: 'google',
            providerId: profile.id,
            settings: { create: {} },
          },
        });
      }
    }

    if (user.isBanned) throw new AppError(403, 'Account is banned');
    return issueTokens(user.id, user.role);
  },

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    const payload = verifyRefreshToken(refreshToken);
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, role: true, isActive: true, isBanned: true },
    });

    if (!user || !user.isActive || user.isBanned) {
      throw new AppError(403, 'Account is not accessible');
    }

    return issueTokens(user.id, user.role);
  },

  async devLogin(): Promise<AuthTokens> {
    let user = await prisma.user.findUnique({ where: { email: 'dev@lexenlogos.local' } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: 'dev@lexenlogos.local',
          displayName: 'Dev User',
          provider: 'local',
          passwordHash: await bcrypt.hash('devpassword', 12),
          settings: { create: {} },
        },
      });
    }
    return issueTokens(user.id, user.role);
  },
};
