import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { authenticateToken } from '../middleware/auth.js';
import { aiService } from '../services/ai.service.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const router = Router();
router.use(authenticateToken);

/**
 * @swagger
 * /api/v1/ai/ghost-text:
 *   post:
 *     tags: [AI]
 *     summary: Generate ghost text suggestion
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [documentId, content, cursorContext]
 *             properties:
 *               documentId: { type: string }
 *               content: { type: string }
 *               cursorContext: { type: string }
 *     responses:
 *       200: { description: Ghost text suggestion }
 */
router.post('/ghost-text', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { documentId, content, cursorContext } = req.body;
    const result = await aiService.ghostText(req.user!.id, documentId, content, cursorContext);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/ai/command:
 *   post:
 *     tags: [AI]
 *     summary: Execute an inline AI command
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [documentId, command, selectedText, fullContent]
 *             properties:
 *               documentId: { type: string }
 *               command: { type: string, enum: [/rewrite, /expand, /summarize] }
 *               selectedText: { type: string }
 *               fullContent: { type: string }
 *     responses:
 *       200: { description: Command result }
 */
router.post('/command', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { documentId, command, selectedText, fullContent } = req.body;
    const result = await aiService.executeCommand(req.user!.id, documentId, command, selectedText, fullContent);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/ai/chat:
 *   post:
 *     tags: [AI]
 *     summary: Chat with the AI about a document
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [documentId, message]
 *             properties:
 *               documentId: { type: string }
 *               message: { type: string }
 *               chatHistory:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     role: { type: string, enum: [user, assistant] }
 *                     content: { type: string }
 *     responses:
 *       200: { description: Chat response }
 */
router.post('/chat', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { documentId, message, chatHistory } = req.body;
    const result = await aiService.chat(req.user!.id, documentId, message, chatHistory || []);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

router.post('/transcribe', upload.single('audio'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No audio file provided' });
    }
    const result = await aiService.transcribe(
      req.user!.id,
      req.file.buffer,
      req.file.mimetype,
    );
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

export { router as aiRoutes };
