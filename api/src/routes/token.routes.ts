import { Router, Request, Response, NextFunction } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { tokenService } from '../services/token.service.js';

const router = Router();
router.use(authenticateToken);

/**
 * @swagger
 * /api/v1/tokens/balance:
 *   get:
 *     tags: [Tokens]
 *     summary: Get current token balance
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Token balance }
 */
router.get('/balance', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const balance = await tokenService.getBalance(req.user!.id);
    res.json({ success: true, data: { balance } });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/tokens/history:
 *   get:
 *     tags: [Tokens]
 *     summary: Get token transaction history
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200: { description: Paginated transaction history }
 */
router.get('/history', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string, 10) || 20));
    const result = await tokenService.getHistory(req.user!.id, page, limit);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

export { router as tokenRoutes };
