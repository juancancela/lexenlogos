import { useState, useCallback } from 'react';
import type { Editor } from '@tiptap/react';
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  Heading1, Heading2, Heading3,
  List, ListOrdered, ListChecks, Quote, Minus, Code,
  Undo2, Redo2,
  AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Highlighter, Link as LinkIcon, Unlink,
  Superscript as SuperscriptIcon, Subscript as SubscriptIcon,
  Palette, RemoveFormatting,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface MenuBarProps {
  editor: Editor;
}

interface ToolItem {
  icon: typeof Bold;
  label: string;
  action: () => void;
  isActive?: () => boolean;
  isDisabled?: () => boolean;
}

const COLORS = [
  { label: 'Default', value: '' },
  { label: 'Red', value: '#EF4444' },
  { label: 'Orange', value: '#F97316' },
  { label: 'Yellow', value: '#EAB308' },
  { label: 'Green', value: '#22C55E' },
  { label: 'Blue', value: '#3B82F6' },
  { label: 'Purple', value: '#A855F7' },
  { label: 'Pink', value: '#EC4899' },
  { label: 'Gray', value: '#6B7280' },
];

function ColorPicker({ editor }: { editor: Editor }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        title="Text Color"
        className="p-2 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors duration-100"
      >
        <Palette size={16} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 mt-1 z-50 bg-[var(--bg-editor)] border border-[var(--border)] rounded-lg shadow-lg p-2 grid grid-cols-3 gap-1 min-w-[140px]">
            {COLORS.map(({ label, value }) => (
              <button
                key={label}
                onClick={() => {
                  if (value) {
                    editor.chain().focus().setColor(value).run();
                  } else {
                    editor.chain().focus().unsetColor().run();
                  }
                  setOpen(false);
                }}
                title={label}
                className="flex items-center gap-1.5 px-2 py-1 rounded text-xs hover:bg-[var(--bg-secondary)] transition-colors"
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border border-[var(--border)] flex-shrink-0"
                  style={{ backgroundColor: value || 'var(--text-primary)' }}
                />
                {label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function MenuBar({ editor }: MenuBarProps) {
  const setLink = useCallback(() => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('URL', previousUrl);
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }, [editor]);

  const tools: (ToolItem | 'separator')[] = [
    // Text formatting
    { icon: Bold, label: 'Bold (Ctrl+B)', action: () => editor.chain().focus().toggleBold().run(), isActive: () => editor.isActive('bold') },
    { icon: Italic, label: 'Italic (Ctrl+I)', action: () => editor.chain().focus().toggleItalic().run(), isActive: () => editor.isActive('italic') },
    { icon: UnderlineIcon, label: 'Underline (Ctrl+U)', action: () => editor.chain().focus().toggleUnderline().run(), isActive: () => editor.isActive('underline') },
    { icon: Strikethrough, label: 'Strikethrough', action: () => editor.chain().focus().toggleStrike().run(), isActive: () => editor.isActive('strike') },
    { icon: Highlighter, label: 'Highlight', action: () => editor.chain().focus().toggleHighlight().run(), isActive: () => editor.isActive('highlight') },
    { icon: SuperscriptIcon, label: 'Superscript', action: () => editor.chain().focus().toggleSuperscript().run(), isActive: () => editor.isActive('superscript') },
    { icon: SubscriptIcon, label: 'Subscript', action: () => editor.chain().focus().toggleSubscript().run(), isActive: () => editor.isActive('subscript') },
    'separator',

    // Headings
    { icon: Heading1, label: 'Heading 1', action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), isActive: () => editor.isActive('heading', { level: 1 }) },
    { icon: Heading2, label: 'Heading 2', action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), isActive: () => editor.isActive('heading', { level: 2 }) },
    { icon: Heading3, label: 'Heading 3', action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), isActive: () => editor.isActive('heading', { level: 3 }) },
    'separator',

    // Alignment
    { icon: AlignLeft, label: 'Align Left', action: () => editor.chain().focus().setTextAlign('left').run(), isActive: () => editor.isActive({ textAlign: 'left' }) },
    { icon: AlignCenter, label: 'Align Center', action: () => editor.chain().focus().setTextAlign('center').run(), isActive: () => editor.isActive({ textAlign: 'center' }) },
    { icon: AlignRight, label: 'Align Right', action: () => editor.chain().focus().setTextAlign('right').run(), isActive: () => editor.isActive({ textAlign: 'right' }) },
    { icon: AlignJustify, label: 'Justify', action: () => editor.chain().focus().setTextAlign('justify').run(), isActive: () => editor.isActive({ textAlign: 'justify' }) },
    'separator',

    // Lists & blocks
    { icon: List, label: 'Bullet List', action: () => editor.chain().focus().toggleBulletList().run(), isActive: () => editor.isActive('bulletList') },
    { icon: ListOrdered, label: 'Ordered List', action: () => editor.chain().focus().toggleOrderedList().run(), isActive: () => editor.isActive('orderedList') },
    { icon: ListChecks, label: 'Task List', action: () => editor.chain().focus().toggleTaskList().run(), isActive: () => editor.isActive('taskList') },
    { icon: Quote, label: 'Blockquote', action: () => editor.chain().focus().toggleBlockquote().run(), isActive: () => editor.isActive('blockquote') },
    { icon: Code, label: 'Code Block', action: () => editor.chain().focus().toggleCodeBlock().run(), isActive: () => editor.isActive('codeBlock') },
    { icon: Minus, label: 'Divider', action: () => editor.chain().focus().setHorizontalRule().run() },
    'separator',

    // Links
    { icon: LinkIcon, label: 'Add Link', action: setLink, isActive: () => editor.isActive('link') },
    { icon: Unlink, label: 'Remove Link', action: () => editor.chain().focus().unsetLink().run(), isDisabled: () => !editor.isActive('link') },
    'separator',

    // Utilities
    { icon: RemoveFormatting, label: 'Clear Formatting', action: () => editor.chain().focus().clearNodes().unsetAllMarks().run() },
    { icon: Undo2, label: 'Undo (Ctrl+Z)', action: () => editor.chain().focus().undo().run() },
    { icon: Redo2, label: 'Redo (Ctrl+Shift+Z)', action: () => editor.chain().focus().redo().run() },
  ];

  return (
    <div className="flex items-center gap-1 px-4 py-2 border-b border-[var(--border)] bg-[var(--bg-primary)] overflow-x-auto scrollbar-thin">
      {tools.map((tool, i) => {
        if (tool === 'separator') {
          return <div key={i} className="w-px h-5 bg-[var(--border)] mx-1 flex-shrink-0" />;
        }
        const { icon: Icon, label, action, isActive, isDisabled } = tool;
        const active = isActive?.();
        const disabled = isDisabled?.();
        return (
          <button
            key={label}
            onClick={action}
            title={label}
            disabled={disabled}
            className={cn(
              'p-2 rounded-md transition-colors duration-100 flex-shrink-0',
              disabled && 'opacity-30 cursor-not-allowed',
              active
                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]',
            )}
          >
            <Icon size={16} />
          </button>
        );
      })}
      <div className="w-px h-5 bg-[var(--border)] mx-1 flex-shrink-0" />
      <ColorPicker editor={editor} />
    </div>
  );
}
