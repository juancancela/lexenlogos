import { Router, Request, Response, NextFunction } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { documentService } from '../services/document.service.js';
import { createDocumentSchema, updateDocumentSchema } from '@lexenlogos/shared';

const router = Router();
router.use(authenticateToken);

/**
 * @swagger
 * /api/v1/documents:
 *   get:
 *     tags: [Documents]
 *     summary: List all documents
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [title, updatedAt, createdAt, wordCount] }
 *       - in: query
 *         name: order
 *         schema: { type: string, enum: [asc, desc] }
 *     responses:
 *       200: { description: Document list }
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const docs = await documentService.list(req.user!.id, req.query as any);
    res.json({ success: true, data: docs });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/documents:
 *   post:
 *     tags: [Documents]
 *     summary: Create a new document
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               docType: { type: string, enum: [NOTE, ESSAY, ARTICLE, STORY, PAPER, BOOK_CHAPTER, LETTER, REPORT, OTHER] }
 *     responses:
 *       201: { description: Created document }
 */
router.post('/', validate(createDocumentSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const doc = await documentService.create(req.user!.id, req.body);
    res.status(201).json({ success: true, data: doc });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/documents/{id}:
 *   get:
 *     tags: [Documents]
 *     summary: Get a document by ID
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Document with content }
 */
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const doc = await documentService.getById(req.user!.id, req.params.id);
    res.json({ success: true, data: doc });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/documents/{id}:
 *   patch:
 *     tags: [Documents]
 *     summary: Update a document
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               currentContent: { type: string }
 *               status: { type: string }
 *     responses:
 *       200: { description: Updated document }
 */
router.patch('/:id', validate(updateDocumentSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const doc = await documentService.update(req.user!.id, req.params.id, req.body);
    res.json({ success: true, data: doc });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/documents/{id}:
 *   delete:
 *     tags: [Documents]
 *     summary: Archive a document
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Document archived }
 */
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await documentService.archive(req.user!.id, req.params.id);
    res.json({ success: true, message: 'Document archived' });
  } catch (err) { next(err); }
});

export { router as documentRoutes };
