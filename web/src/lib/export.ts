import TurndownService from 'turndown';

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
});

export function htmlToMarkdown(html: string): string {
  return turndown.turndown(html);
}

export function htmlToPlainText(html: string): string {
  const temp = document.createElement('div');
  temp.innerHTML = html;
  return temp.textContent || temp.innerText || '';
}

export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportAsMarkdown(title: string, html: string) {
  const md = htmlToMarkdown(html);
  const filename = `${sanitizeFilename(title)}.md`;
  downloadFile(md, filename, 'text/markdown');
}

export function exportAsText(title: string, html: string) {
  const text = htmlToPlainText(html);
  const filename = `${sanitizeFilename(title)}.txt`;
  downloadFile(text, filename, 'text/plain');
}

export function exportAsHtml(title: string, html: string) {
  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: Georgia, 'Times New Roman', serif; max-width: 720px; margin: 2rem auto; padding: 0 1rem; line-height: 1.75; color: #1c1917; }
    h1 { font-size: 2em; margin-bottom: 0.5em; }
    h2 { font-size: 1.5em; margin-bottom: 0.5em; }
    h3 { font-size: 1.25em; margin-bottom: 0.4em; }
    blockquote { border-left: 3px solid #6366f1; padding-left: 1em; color: #78716c; font-style: italic; }
    code { background: #f5f5f4; border-radius: 4px; padding: 0.15em 0.4em; font-size: 0.9em; }
    pre { background: #f5f5f4; border-radius: 8px; padding: 1em; overflow-x: auto; }
    a { color: #6366f1; }
    hr { border: none; border-top: 1px solid #e7e5e4; margin: 1.5em 0; }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  ${html}
</body>
</html>`;
  const filename = `${sanitizeFilename(title)}.html`;
  downloadFile(fullHtml, filename, 'text/html');
}

export async function exportAsPdf(title: string) {
  window.print();
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9_\- ]/g, '').trim().replace(/\s+/g, '-') || 'document';
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
