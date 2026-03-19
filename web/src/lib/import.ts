import { marked } from 'marked';

export interface ImportResult {
  title: string;
  content: string;
}

export async function importFile(file: File): Promise<ImportResult> {
  const text = await file.text();
  const ext = file.name.split('.').pop()?.toLowerCase();
  const baseName = file.name.replace(/\.[^.]+$/, '');

  switch (ext) {
    case 'md':
    case 'markdown':
      return {
        title: extractMarkdownTitle(text) || baseName,
        content: await marked.parse(text),
      };

    case 'txt':
      return {
        title: baseName,
        content: textToHtml(text),
      };

    case 'html':
    case 'htm':
      return {
        title: extractHtmlTitle(text) || baseName,
        content: extractHtmlBody(text),
      };

    default:
      throw new Error(`Unsupported file format: .${ext}. Use .md, .txt, or .html files.`);
  }
}

function extractMarkdownTitle(md: string): string | null {
  const match = md.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : null;
}

function textToHtml(text: string): string {
  return text
    .split(/\n\n+/)
    .filter(Boolean)
    .map((para) => `<p>${para.replace(/\n/g, '<br>')}</p>`)
    .join('\n');
}

function extractHtmlTitle(html: string): string | null {
  const match = html.match(/<title>([^<]+)<\/title>/i);
  return match ? match[1].trim() : null;
}

function extractHtmlBody(html: string): string {
  const match = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  return match ? match[1].trim() : html;
}
