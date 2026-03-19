import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { config } from './config/index.js';
import { errorHandler } from './middleware/error-handler.js';
import { authRoutes } from './routes/auth.routes.js';
import { userRoutes } from './routes/user.routes.js';
import { documentRoutes } from './routes/document.routes.js';
import { versionRoutes } from './routes/version.routes.js';
import { settingsRoutes } from './routes/settings.routes.js';
import { aiRoutes } from './routes/ai.routes.js';
import { noteRoutes } from './routes/note.routes.js';
import { profileRoutes } from './routes/profile.routes.js';
import { tokenRoutes } from './routes/token.routes.js';
import { setupSwagger } from './swagger/index.js';

const app = express();

app.use(helmet());
app.use(cors({
  origin: [config.frontendUrl, config.adminUrl],
  credentials: true,
}));
app.use(morgan(config.isDev ? 'dev' : 'combined'));
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());

setupSwagger(app);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/documents', documentRoutes);
app.use('/api/v1/documents', versionRoutes);
app.use('/api/v1/settings', settingsRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/documents', noteRoutes);
app.use('/api/v1/profile', profileRoutes);
app.use('/api/v1/tokens', tokenRoutes);

app.use(errorHandler);

export { app };
