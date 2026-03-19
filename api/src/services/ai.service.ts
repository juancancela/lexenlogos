import { prisma } from '../lib/prisma.js';
import { openaiProvider } from '../providers/openai.provider.js';
import { config } from '../config/index.js';
import { TOKEN_COSTS } from '@lexenlogos/shared';
import type { InteractionType } from '@prisma/client';

const COMMAND_MAP: Record<string, { type: InteractionType; instruction: string }> = {
  '/rewrite': { type: 'REWRITE', instruction: 'Rewrite the following text, improving clarity and flow while preserving the original meaning and voice.' },
  '/expand': { type: 'EXPAND', instruction: 'Expand the following text with additional detail, examples, and depth while maintaining the same voice and tone.' },
  '/summarize': { type: 'SUMMARIZE', instruction: 'Summarize the following text concisely, capturing all key points.' },
  '/formal': { type: 'REWRITE', instruction: 'Rewrite the following text in a more formal, professional tone while preserving the core meaning.' },
  '/casual': { type: 'REWRITE', instruction: 'Rewrite the following text in a more casual, conversational tone while preserving the core meaning.' },
  '/brainstorm': { type: 'BRAINSTORM', instruction: 'Based on the following text, brainstorm related ideas, angles, and directions the writer could explore. Present as a bulleted list.' },
  '/research': { type: 'RESEARCH', instruction: 'Research the following topic and provide a structured summary with key facts, perspectives, and sources the writer should consider. Be thorough and informative.' },
  '/voice-insert': { type: 'REWRITE', instruction: 'Clean up the following voice transcription. Fix grammar, punctuation, and formatting while preserving the original meaning and voice. Return the cleaned text only, no explanations.' },
};

async function deductTokens(
  userId: string,
  amount: number,
  description: string,
  referenceId?: string,
): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { tokenBalance: true } });
  if (!user || user.tokenBalance < amount) {
    throw new Error('Insufficient token balance');
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { tokenBalance: { decrement: amount } },
    }),
    prisma.tokenTransaction.create({
      data: {
        userId,
        amount: -amount,
        type: 'USAGE',
        description,
        referenceId,
      },
    }),
  ]);
}

async function buildSystemPrompt(userId: string, documentId?: string): Promise<string> {
  const profile = await prisma.writerProfile.findUnique({ where: { userId } });
  let prompt = 'You are a writing assistant for Lexenlogos, a literary writing platform.';

  if (profile) {
    if (profile.writingStyle) prompt += ` The writer's style: ${profile.writingStyle}.`;
    if (profile.tonePreferences) prompt += ` Preferred tone: ${profile.tonePreferences}.`;
    if (profile.vocabularyLevel) prompt += ` Vocabulary level: ${profile.vocabularyLevel}.`;
    if (profile.aiPersonality) prompt += ` Personality: ${profile.aiPersonality}.`;
  }

  if (documentId) {
    const doc = await prisma.document.findUnique({
      where: { id: documentId },
      select: { title: true, docType: true },
    });
    if (doc) {
      prompt += ` Currently working on "${doc.title}" (${doc.docType}).`;
    }
  }

  return prompt;
}

export const aiService = {
  async ghostText(
    userId: string,
    documentId: string,
    content: string,
    cursorContext: string,
  ): Promise<{ text: string; tokensUsed: number; interactionId: string }> {
    await deductTokens(userId, TOKEN_COSTS.GHOST_TEXT, 'Ghost text suggestion');

    const systemPrompt = await buildSystemPrompt(userId, documentId);
    const userPrompt =
      `Continue the following text naturally. Provide only the continuation, no explanations.\n\n` +
      `Context around cursor:\n${cursorContext}\n\nFull content:\n${content}`;

    const text = await openaiProvider.complete(systemPrompt, userPrompt, {
      maxTokens: 150,
      temperature: 0.6,
    });

    const interaction = await prisma.aIInteraction.create({
      data: {
        userId,
        documentId,
        interactionType: 'GHOST_TEXT',
        prompt: userPrompt.slice(0, 2000),
        response: text,
        tokensUsed: TOKEN_COSTS.GHOST_TEXT,
        modelUsed: config.openai.defaultModel,
      },
    });

    return { text, tokensUsed: TOKEN_COSTS.GHOST_TEXT, interactionId: interaction.id };
  },

  async executeCommand(
    userId: string,
    documentId: string,
    command: string,
    selectedText: string,
    fullContent: string,
  ): Promise<{ text: string; tokensUsed: number; interactionId: string }> {
    const normalizedCmd = command.startsWith('/') ? command : `/${command}`;
    const cmd = COMMAND_MAP[normalizedCmd];
    if (!cmd) throw new Error(`Unknown command: ${command}`);

    await deductTokens(userId, TOKEN_COSTS.INLINE_COMMAND, `Command: ${command}`);

    const systemPrompt = await buildSystemPrompt(userId, documentId);
    const userPrompt =
      `${cmd.instruction}\n\nSelected text:\n${selectedText}\n\nFull document for context:\n${fullContent.slice(0, 3000)}`;

    const text = await openaiProvider.complete(systemPrompt, userPrompt, {
      maxTokens: 2048,
      temperature: 0.7,
    });

    const interaction = await prisma.aIInteraction.create({
      data: {
        userId,
        documentId,
        interactionType: cmd.type,
        prompt: userPrompt.slice(0, 2000),
        response: text,
        tokensUsed: TOKEN_COSTS.INLINE_COMMAND,
        modelUsed: config.openai.defaultModel,
      },
    });

    return { text, tokensUsed: TOKEN_COSTS.INLINE_COMMAND, interactionId: interaction.id };
  },

  async chat(
    userId: string,
    documentId: string,
    message: string,
    chatHistory: Array<{ role: 'user' | 'assistant'; content: string }>,
  ): Promise<{ reply: string; tokensUsed: number; interactionId: string }> {
    const cost = 2;
    await deductTokens(userId, cost, 'AI chat');

    const systemPrompt = await buildSystemPrompt(userId, documentId);

    const doc = await prisma.document.findUnique({
      where: { id: documentId },
      select: { currentContent: true, title: true },
    });

    const documentContext = doc?.currentContent
      ? `\n\nDocument "${doc.title}" current content:\n${doc.currentContent.slice(0, 4000)}`
      : '';

    const historyContext = chatHistory
      .slice(-10)
      .map((m) => `${m.role}: ${m.content}`)
      .join('\n');

    const userPrompt = `${documentContext}${historyContext ? `\n\nPrevious conversation:\n${historyContext}` : ''}\n\nUser: ${message}`;

    const reply = await openaiProvider.complete(systemPrompt, userPrompt, {
      maxTokens: 1024,
      temperature: 0.8,
    });

    const interaction = await prisma.aIInteraction.create({
      data: {
        userId,
        documentId,
        interactionType: 'CHAT',
        prompt: userPrompt.slice(0, 2000),
        response: reply,
        tokensUsed: cost,
        modelUsed: config.openai.defaultModel,
      },
    });

    return { reply, tokensUsed: cost, interactionId: interaction.id };
  },

  async transcribe(
    userId: string,
    audioBuffer: Buffer,
    mimeType: string,
  ): Promise<{ text: string; tokensUsed: number }> {
    const cost = TOKEN_COSTS.VOICE_PER_MINUTE;
    await deductTokens(userId, cost, 'Voice transcription');

    const blob = new Blob([Uint8Array.from(audioBuffer)], { type: mimeType });
    const file = new File([blob], 'audio.webm', { type: mimeType });
    const openai = new (await import('openai')).default({ apiKey: config.openai.apiKey });
    const transcription = await openai.audio.transcriptions.create({
      file,
      model: 'whisper-1',
    });

    return { text: transcription.text, tokensUsed: cost };
  },
};
