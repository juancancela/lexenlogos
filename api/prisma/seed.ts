import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('devpassword', 12);

  const devUser = await prisma.user.upsert({
    where: { email: 'dev@lexenlogos.local' },
    update: {},
    create: {
      email: 'dev@lexenlogos.local',
      displayName: 'Dev User',
      provider: 'local',
      passwordHash,
      settings: { create: {} },
    },
  });

  console.log('Dev user created:', devUser.email);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@lexenlogos.local' },
    update: {},
    create: {
      email: 'admin@lexenlogos.local',
      displayName: 'Admin',
      provider: 'local',
      passwordHash,
      role: 'SUPER_ADMIN',
      settings: { create: {} },
    },
  });

  console.log('Admin user created:', adminUser.email);

  const doc = await prisma.document.create({
    data: {
      userId: devUser.id,
      title: 'Welcome to lexenlogos',
      docType: 'NOTE',
      currentContent: '<h1>Welcome to lexenlogos</h1><p>Start writing your next masterpiece here.</p>',
      wordCount: 8,
    },
  });

  await prisma.docVersion.create({
    data: {
      documentId: doc.id,
      content: doc.currentContent!,
      wordCount: doc.wordCount,
      versionNumber: 1,
      commitMessage: 'Initial version',
    },
  });

  console.log('Sample document created:', doc.title);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
