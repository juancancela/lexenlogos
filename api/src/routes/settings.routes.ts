import { Router, Request, Response, NextFunction } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { prisma } from '../lib/prisma.js';
import { updateSettingsSchema } from '@lexenlogos/shared';

const router = Router();
router.use(authenticateToken);

/**
 * @swagger
 * /api/v1/settings:
 *   get:
 *     tags: [Settings]
 *     summary: Get user settings
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: User settings }
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    let settings = await prisma.userSettings.findUnique({
      where: { userId: req.user!.id },
    });
    if (!settings) {
      settings = await prisma.userSettings.create({
        data: { userId: req.user!.id },
      });
    }
    res.json({
      success: true,
      data: {
        theme: settings.theme,
        editorFont: settings.editorFont,
        editorFontSize: settings.editorFontSize,
        autoSaveInterval: settings.autoSaveInterval,
      },
    });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/settings:
 *   patch:
 *     tags: [Settings]
 *     summary: Update user settings
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               theme: { type: string, enum: [light, dark, system] }
 *               editorFont: { type: string }
 *               editorFontSize: { type: number }
 *               autoSaveInterval: { type: number }
 *     responses:
 *       200: { description: Updated settings }
 */
router.patch('/', validate(updateSettingsSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const settings = await prisma.userSettings.upsert({
      where: { userId: req.user!.id },
      update: req.body,
      create: { userId: req.user!.id, ...req.body },
    });
    res.json({
      success: true,
      data: {
        theme: settings.theme,
        editorFont: settings.editorFont,
        editorFontSize: settings.editorFontSize,
        autoSaveInterval: settings.autoSaveInterval,
      },
    });
  } catch (err) { next(err); }
});

export { router as settingsRoutes };
