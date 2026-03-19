import { prisma } from '../lib/prisma.js';

interface OnboardingData {
  writingStyle?: string;
  genres?: string[];
  influences?: string[];
  profession?: string;
  goals?: string[];
  tonePreferences?: string;
  vocabularyLevel?: string;
  aiPersonality?: string;
}

export const profileService = {
  async getProfile(userId: string) {
    return prisma.writerProfile.findUnique({ where: { userId } });
  },

  async createProfile(userId: string, data: OnboardingData) {
    const profile = await prisma.$transaction(async (tx) => {
      const created = await tx.writerProfile.create({
        data: {
          userId,
          writingStyle: data.writingStyle,
          genres: data.genres ?? [],
          influences: data.influences ?? [],
          profession: data.profession,
          goals: data.goals ?? [],
          tonePreferences: data.tonePreferences,
          vocabularyLevel: data.vocabularyLevel,
          aiPersonality: data.aiPersonality ?? 'balanced',
        },
      });

      await tx.user.update({
        where: { id: userId },
        data: { onboarded: true },
      });

      return created;
    });

    return profile;
  },

  async updateProfile(
    userId: string,
    data: Partial<OnboardingData>,
  ) {
    return prisma.writerProfile.update({
      where: { userId },
      data: {
        ...(data.writingStyle !== undefined && { writingStyle: data.writingStyle }),
        ...(data.genres !== undefined && { genres: data.genres }),
        ...(data.influences !== undefined && { influences: data.influences }),
        ...(data.profession !== undefined && { profession: data.profession }),
        ...(data.goals !== undefined && { goals: data.goals }),
        ...(data.tonePreferences !== undefined && { tonePreferences: data.tonePreferences }),
        ...(data.vocabularyLevel !== undefined && { vocabularyLevel: data.vocabularyLevel }),
        ...(data.aiPersonality !== undefined && { aiPersonality: data.aiPersonality }),
      },
    });
  },
};
