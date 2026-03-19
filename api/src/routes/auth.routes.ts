import { Router, Request, Response, NextFunction } from 'express';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { config } from '../config/index.js';
import { authService } from '../services/auth.service.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, registerSchema } from '@lexenlogos/shared';

const router = Router();

if (config.google.clientId && config.google.clientSecret) {
  passport.use(new GoogleStrategy(
    {
      clientID: config.google.clientId,
      clientSecret: config.google.clientSecret,
      callbackURL: config.google.callbackUrl,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const tokens = await authService.handleGoogleAuth({
          id: profile.id,
          email: profile.emails?.[0]?.value || '',
          displayName: profile.displayName,
          avatarUrl: profile.photos?.[0]?.value,
        });
        done(null, tokens);
      } catch (err) {
        done(err as Error);
      }
    },
  ));
}

/**
 * @swagger
 * /api/v1/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register with email and password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 8 }
 *               displayName: { type: string }
 *     responses:
 *       201: { description: Tokens returned }
 *       409: { description: Email already registered }
 */
router.post('/register', validate(registerSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, displayName } = req.body;
    const tokens = await authService.registerLocal(email, password, displayName);
    res.status(201).json({ success: true, data: tokens });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login with email and password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200: { description: Tokens returned }
 *       401: { description: Invalid credentials }
 */
router.post('/login', validate(loginSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const tokens = await authService.loginLocal(email, password);
    res.json({ success: true, data: tokens });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Refresh access token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string }
 *     responses:
 *       200: { description: New tokens returned }
 */
router.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(400).json({ success: false, error: 'Refresh token required' });
      return;
    }
    const tokens = await authService.refreshTokens(refreshToken);
    res.json({ success: true, data: tokens });
  } catch (err) { next(err); }
});

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));

router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${config.frontendUrl}/login?error=auth_failed` }),
  (req: Request, res: Response) => {
    const tokens = req.user as any;
    const params = new URLSearchParams({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
    res.redirect(`${config.frontendUrl}/auth/callback?${params.toString()}`);
  },
);

if (config.isDev) {
  /**
   * @swagger
   * /api/v1/auth/dev-login:
   *   post:
   *     tags: [Auth]
   *     summary: "[DEV ONLY] Quick login for development"
   *     responses:
   *       200: { description: Dev tokens returned }
   */
  router.post('/dev-login', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const tokens = await authService.devLogin();
      res.json({ success: true, data: tokens });
    } catch (err) { next(err); }
  });
}

export { router as authRoutes };
