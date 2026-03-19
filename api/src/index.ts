import { app } from './app.js';
import { config } from './config/index.js';
import { prisma } from './lib/prisma.js';

async function main() {
  await prisma.$connect();
  console.log('Database connected');

  app.listen(config.port, () => {
    console.log(`API running at http://localhost:${config.port}`);
    console.log(`Swagger docs at http://localhost:${config.port}/api/docs`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
