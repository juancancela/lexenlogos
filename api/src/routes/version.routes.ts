import { Router, Request, Response, NextFunction } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { versionService } from '../services/version.service.js';
import { saveVersionSchema } from '@lexenlogos/shared';

const router = Router();
router.use(authenticateToken);

/**
 * @swagger
 * /api/v1/documents/{docId}/versions:
 *   get:
 *     tags: [Versions]
 *     summary: List versions of a document
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: docId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Version list }
 */
router.get('/:docId/versions', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const versions = await versionService.list(req.user!.id, req.params.docId);
    res.json({ success: true, data: versions });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/documents/{docId}/versions/{versionId}:
 *   get:
 *     tags: [Versions]
 *     summary: Get a specific version
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: docId
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: versionId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Version detail }
 */
router.get('/:docId/versions/:versionId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const version = await versionService.getOne(req.user!.id, req.params.docId, req.params.versionId);
    res.json({ success: true, data: version });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/documents/{docId}/versions:
 *   post:
 *     tags: [Versions]
 *     summary: Save a new version
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: docId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [content]
 *             properties:
 *               content: { type: string }
 *               commitMessage: { type: string }
 *     responses:
 *       201: { description: Version created }
 */
router.post('/:docId/versions', validate(saveVersionSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const version = await versionService.create(req.user!.id, req.params.docId, req.body);
    res.status(201).json({ success: true, data: version });
  } catch (err) { next(err); }
});

export { router as versionRoutes };
