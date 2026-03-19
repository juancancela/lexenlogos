import { Router, Request, Response, NextFunction } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { profileService } from '../services/profile.service.js';

const router = Router();
router.use(authenticateToken);

/**
 * @swagger
 * /api/v1/profile:
 *   get:
 *     tags: [Profile]
 *     summary: Get writer profile
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Writer profile or null }
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await profileService.getProfile(req.user!.id);
    res.json({ success: true, data: profile });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/profile/onboarding:
 *   post:
 *     tags: [Profile]
 *     summary: Complete onboarding and create writer profile
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               writingStyle: { type: string }
 *               genres: { type: array, items: { type: string } }
 *               influences: { type: array, items: { type: string } }
 *               profession: { type: string }
 *               goals: { type: array, items: { type: string } }
 *               tonePreferences: { type: string }
 *               vocabularyLevel: { type: string }
 *               aiPersonality: { type: string }
 *     responses:
 *       201: { description: Created writer profile }
 */
router.post('/onboarding', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await profileService.createProfile(req.user!.id, req.body);
    res.status(201).json({ success: true, data: profile });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/profile:
 *   patch:
 *     tags: [Profile]
 *     summary: Update writer profile
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               writingStyle: { type: string }
 *               genres: { type: array, items: { type: string } }
 *               influences: { type: array, items: { type: string } }
 *               profession: { type: string }
 *               goals: { type: array, items: { type: string } }
 *               tonePreferences: { type: string }
 *               vocabularyLevel: { type: string }
 *               aiPersonality: { type: string }
 *     responses:
 *       200: { description: Updated writer profile }
 */
router.patch('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await profileService.updateProfile(req.user!.id, req.body);
    res.json({ success: true, data: profile });
  } catch (err) { next(err); }
});

export { router as profileRoutes };
