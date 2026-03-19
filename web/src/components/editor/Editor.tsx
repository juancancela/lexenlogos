import { useCallback, useEffect, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import Highlight from '@tiptap/extension-highlight';
import TextAlign from '@tiptap/extension-text-align';
import Link from '@tiptap/extension-link';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Superscript from '@tiptap/extension-superscript';
import Subscript from '@tiptap/extension-subscript';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Typography from '@tiptap/extension-typography';
import { useDocumentStore } from '@/stores/documentStore';
import { useNoteStore } from '@/stores/noteStore';
import { useEditorStore } from '@/stores/editorStore';
import { useAutoSave } from '@/hooks/useAutoSave';
import { MenuBar } from './MenuBar';
import { GhostTextOverlay } from './GhostTextOverlay';
import { InlineCommandPalette } from './InlineCommandPalette';
import { SelectionMenu } from './SelectionMenu';

interface EditorProps {
  hiddenMenuBar?: boolean;
}

export function Editor({ hiddenMenuBar }: EditorProps) {
  const { activeDocument, updateContent, saveVersion } = useDocumentStore();
  const [lastKeystrokeTime, setLastKeystrokeTime] = useState(0);
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const slashPosRef = useRef<number | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      Placeholder.configure({
        placeholder: 'Start writing...',
      }),
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Superscript,
      Subscript,
      TextStyle,
      Color,
      Typography,
    ],
    content: activeDocument?.currentContent || '',
    editorProps: {
      attributes: {
        class: 'tiptap-editor',
      },
      handleKeyDown: (_view, event) => {
        if (event.key === '/') {
          const { state } = _view;
          const { from } = state.selection;
          const $pos = state.doc.resolve(from);
          const textBefore = $pos.parent.textBetween(0, $pos.parentOffset, '\n');

          if (textBefore.length === 0 || textBefore.endsWith(' ')) {
            setTimeout(() => {
              setShowSlashMenu(true);
              slashPosRef.current = from;
            }, 0);
          }
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      setLastKeystrokeTime(Date.now());

      const html = ed.getHTML();
      useDocumentStore.setState((state) => ({
        activeDocument: state.activeDocument ? { ...state.activeDocument, currentContent: html } : null,
      }));

      if (showSlashMenu && slashPosRef.current !== null) {
        const { state } = ed;
        const { from } = state.selection;
        const textSinceSlash = state.doc.textBetween(slashPosRef.current, from, '\n');
        if (!textSinceSlash.startsWith('/')) {
          setShowSlashMenu(false);
          slashPosRef.current = null;
        }
      }
    },
  });

  const setEditorInstance = useEditorStore((s) => s.setEditor);
  useEffect(() => {
    if (editor) setEditorInstance(editor);
    return () => setEditorInstance(null);
  }, [editor, setEditorInstance]);

  useEffect(() => {
    if (editor && activeDocument?.currentContent !== undefined) {
      const currentContent = editor.getHTML();
      if (currentContent !== activeDocument.currentContent) {
        editor.commands.setContent(activeDocument.currentContent || '', false);
      }
    }
  }, [activeDocument?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAutoSave = useCallback(
    async (content: string) => {
      await updateContent(content);
    },
    [updateContent],
  );

  useAutoSave(activeDocument?.currentContent, handleAutoSave);

  useEffect(() => {
    if (!editor) return;

    const updateCurrentLine = () => {
      const { state } = editor;
      const { from } = state.selection;

      const editorDom = editor.view.dom;
      const allBlocks = editorDom.querySelectorAll(':scope > *');

      allBlocks.forEach((block) => block.classList.remove('is-current-line'));

      try {
        const domAtPos = editor.view.domAtPos(from);
        let node = domAtPos.node as HTMLElement;
        while (node && node.parentElement !== editorDom) {
          node = node.parentElement as HTMLElement;
        }
        if (node && node.parentElement === editorDom) {
          node.classList.add('is-current-line');
        }
      } catch {
        // Position might be invalid during rapid edits
      }
    };

    editor.on('selectionUpdate', updateCurrentLine);
    editor.on('update', updateCurrentLine);

    updateCurrentLine();

    return () => {
      editor.off('selectionUpdate', updateCurrentLine);
      editor.off('update', updateCurrentLine);
    };
  }, [editor]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        saveVersion();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [saveVersion]);

  const setHoveredLabelId = useNoteStore((s) => s.setHoveredLabelId);
  useEffect(() => {
    if (!editor) return;
    const editorDom = editor.view.dom;
    const handleMouseOver = (e: Event) => {
      const mark = (e.target as HTMLElement).closest?.('mark[data-note-label]') as HTMLElement | null;
      if (mark) {
        setHoveredLabelId(mark.dataset.noteLabel || null);
      }
    };
    const handleMouseOut = (e: Event) => {
      const mark = (e.target as HTMLElement).closest?.('mark[data-note-label]') as HTMLElement | null;
      if (mark) {
        setHoveredLabelId(null);
      }
    };
    editorDom.addEventListener('mouseover', handleMouseOver);
    editorDom.addEventListener('mouseout', handleMouseOut);
    return () => {
      editorDom.removeEventListener('mouseover', handleMouseOver);
      editorDom.removeEventListener('mouseout', handleMouseOut);
    };
  }, [editor, setHoveredLabelId]);

  const handleCloseSlashMenu = useCallback(() => {
    setShowSlashMenu(false);
    slashPosRef.current = null;
  }, []);

  if (!editor) return null;

  return (
    <div className="flex flex-col h-full">
      {!hiddenMenuBar && <MenuBar editor={editor} />}
      <div className="relative flex-1 overflow-y-auto editor-wrapper">
        <EditorContent editor={editor} className="h-full" />
        <GhostTextOverlay editor={editor} lastKeystrokeTime={lastKeystrokeTime} />
        <InlineCommandPalette
          editor={editor}
          visible={showSlashMenu}
          onClose={handleCloseSlashMenu}
        />
        <SelectionMenu editor={editor} />
      </div>
    </div>
  );
}
