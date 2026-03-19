import { Router, Request, Response, NextFunction } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { userService } from '../services/user.service.js';
import { updateUserSchema } from '@lexenlogos/shared';

const router = Router();
router.use(authenticateToken);

/**
 * @swagger
 * /api/v1/users/me:
 *   get:
 *     tags: [Users]
 *     summary: Get current user profile
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: User profile }
 */
router.get('/me', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await userService.getMe(req.user!.id);
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/users/me:
 *   patch:
 *     tags: [Users]
 *     summary: Update current user profile
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               displayName: { type: string }
 *               avatarUrl: { type: string, nullable: true }
 *     responses:
 *       200: { description: Updated user profile }
 */
router.patch('/me', validate(updateUserSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await userService.updateMe(req.user!.id, req.body);
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/users/me:
 *   delete:
 *     tags: [Users]
 *     summary: Delete account
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Account deleted }
 */
router.delete('/me', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await userService.deleteMe(req.user!.id);
    res.json({ success: true, message: 'Account deleted' });
  } catch (err) { next(err); }
});

export { router as userRoutes };
