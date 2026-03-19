import { prisma } from '../lib/prisma.js';
import type { TokenTxType } from '@prisma/client';

export const tokenService = {
  async getBalance(userId: string): Promise<number> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { tokenBalance: true },
    });
    return user?.tokenBalance ?? 0;
  },

  async getHistory(userId: string, page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      prisma.tokenTransaction.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.tokenTransaction.count({ where: { userId } }),
    ]);

    return {
      transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  async addTokens(
    userId: string,
    amount: number,
    type: TokenTxType,
    description?: string,
  ) {
    const [, transaction] = await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { tokenBalance: { increment: amount } },
      }),
      prisma.tokenTransaction.create({
        data: {
          userId,
          amount,
          type,
          description,
        },
      }),
    ]);

    return transaction;
  },

  async hasEnoughTokens(userId: string, amount: number): Promise<boolean> {
    const balance = await tokenService.getBalance(userId);
    return balance >= amount;
  },
};
