import { Router, Request, Response, NextFunction } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { noteService } from '../services/note.service.js';
import type { NoteStatus } from '@prisma/client';

const router = Router();
router.use(authenticateToken);

/**
 * @swagger
 * /api/v1/documents/{documentId}/notes:
 *   get:
 *     tags: [Notes]
 *     summary: List all notes for a document
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: documentId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: List of notes }
 */
router.get('/:documentId/notes', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const notes = await noteService.listNotes(req.params.documentId);
    res.json({ success: true, data: notes });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/documents/{documentId}/notes:
 *   post:
 *     tags: [Notes]
 *     summary: Create a note on a document
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: documentId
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
 *               anchorFrom: { type: integer }
 *               anchorTo: { type: integer }
 *               anchorText: { type: string }
 *               color: { type: string }
 *               source: { type: string }
 *     responses:
 *       201: { description: Created note }
 */
router.post('/:documentId/notes', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const note = await noteService.createNote(req.params.documentId, req.body);
    res.status(201).json({ success: true, data: note });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/documents/notes/{noteId}:
 *   patch:
 *     tags: [Notes]
 *     summary: Update a note's status
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: noteId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [ACTIVE, RESOLVED, HIDDEN] }
 *     responses:
 *       200: { description: Updated note }
 */
router.patch('/notes/:noteId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, content, metadata } = req.body;
    const note = await noteService.updateNote(req.params.noteId, {
      status: status as NoteStatus | undefined,
      content,
      metadata,
    });
    res.json({ success: true, data: note });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/v1/documents/notes/{noteId}:
 *   delete:
 *     tags: [Notes]
 *     summary: Delete a note
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: noteId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Note deleted }
 */
router.delete('/notes/:noteId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await noteService.deleteNote(req.params.noteId);
    res.json({ success: true, message: 'Note deleted' });
  } catch (err) { next(err); }
});

export { router as noteRoutes };
