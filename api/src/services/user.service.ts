import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/error-handler.js';
import type { UserPublic } from '@lexenlogos/shared';

function toPublic(user: {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  role: string;
  tokenBalance: number;
  onboarded: boolean;
  createdAt: Date;
}): UserPublic {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl,
    role: user.role as UserPublic['role'],
    tokenBalance: user.tokenBalance,
    onboarded: user.onboarded,
    createdAt: user.createdAt.toISOString(),
  };
}

export const userService = {
  async getMe(userId: string): Promise<UserPublic> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true, email: true, displayName: true, avatarUrl: true,
        role: true, tokenBalance: true, onboarded: true, createdAt: true,
      },
    });
    if (!user) throw new AppError(404, 'User not found');
    return toPublic(user);
  },

  async updateMe(userId: string, data: { displayName?: string; avatarUrl?: string | null }): Promise<UserPublic> {
    const user = await prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true, email: true, displayName: true, avatarUrl: true,
        role: true, tokenBalance: true, onboarded: true, createdAt: true,
      },
    });
    return toPublic(user);
  },

  async deleteMe(userId: string): Promise<void> {
    await prisma.user.delete({ where: { id: userId } });
  },
};
