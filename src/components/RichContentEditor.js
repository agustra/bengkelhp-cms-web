"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import { Node, mergeAttributes } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableHeader from "@tiptap/extension-table-header";
import TableCell from "@tiptap/extension-table-cell";
import { countWords, estimateReadingTime } from "@/lib/editorSeo";
import {
  buildEditorCommandSections,
  filterEditorCommandSections,
  flattenEditorCommandSections,
} from "@/lib/editorCommands";
import NodeDragHandle from "@/components/NodeDragHandle";

const SLASH_MENU_WIDTH = 320;
const SLASH_MENU_MAX_HEIGHT = 360;
const SLASH_MENU_GUTTER = 16;

const CALLOUT_PRESETS = {
  note: {
    icon: "i",
    label: "Note",
    text: "Catatan: Tambahkan informasi penting, tips singkat, atau perhatian khusus di sini.",
  },
  warning: {
    icon: "!",
    label: "Warning",
    text: "Perhatian: Pastikan langkah ini dicek kembali sebelum konten dipublikasikan.",
  },
  success: {
    icon: "✓",
    label: "Success",
    text: "Berhasil: Gunakan blok ini untuk menonjolkan hasil, manfaat, atau kabar baik.",
  },
};

const CTA_PRESETS = {
  primary: {
    icon: "→",
    label: "Primary",
    title: "Butuh bantuan cepat?",
    text: "Hubungi kami sekarang juga untuk konsultasi, estimasi, atau penjadwalan servis.",
  },
  promo: {
    icon: "%",
    label: "Promo",
    title: "Ada promo servis minggu ini",
    text: "Sorot penawaran terbatas, paket bundling, atau benefit khusus yang sedang aktif.",
  },
  subtle: {
    icon: "i",
    label: "Subtle",
    title: "Ingin tahu opsi terbaiknya?",
    text: "Gunakan CTA ini untuk ajakan yang lebih halus, misalnya membaca detail layanan atau menghubungi tim.",
  },
};

const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "block+",
  defining: true,

  addAttributes() {
    return {
      tone: {
        default: "note",
        parseHTML: (element) => element.getAttribute("data-tone") || "note",
        renderHTML: (attributes) => ({
          "data-tone": attributes.tone || "note",
        }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-callout="true"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-callout": "true",
        class: "editor-callout",
      }),
      0,
    ];
  },
});

const CtaBlock = Node.create({
  name: "ctaBlock",
  group: "block",
  content: "block+",
  defining: true,

  addAttributes() {
    return {
      variant: {
        default: "primary",
        parseHTML: (element) =>
          element.getAttribute("data-variant") || "primary",
        renderHTML: (attributes) => ({
          "data-variant": attributes.variant || "primary",
        }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-cta="true"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-cta": "true",
        class: "editor-cta-block",
      }),
      0,
    ];
  },
});

function SlashCommandMenu({ anchor, items, activeIndex, onSelect, onHover }) {
  if (!anchor || !items.length) return null;

  return (
    <div
      className="slash-command-menu"
      style={{ left: anchor.x, top: anchor.y }}
    >
      <div className="slash-command-menu-header">
        <span>Slash command</span>
        <small>↑↓ pilih, Enter jalankan, Esc tutup</small>
      </div>

      <div className="slash-command-menu-list">
        {items.map((item, index) => (
          <button
            key={`${item.section}-${item.label}`}
            type="button"
            className={`slash-command-item${index === activeIndex ? " is-active" : ""}`}
            onMouseDown={(event) => {
              event.preventDefault();
              onSelect?.(item);
            }}
            onMouseEnter={() => onHover?.(index)}
          >
            <span className="slash-command-item-section">{item.section}</span>
            <span className="slash-command-item-copy">
              <strong>{item.label}</strong>
              <small>{item.hint}</small>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function HeaderButton({ active = false, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
        active
          ? "border-primary bg-primary text-dark"
          : "border-gray-200 bg-white text-dark hover:border-primary"
      }`}
    >
      {children}
    </button>
  );
}

function prettifyHtml(html = "") {
  return String(html)
    .replace(/></g, ">\n<")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function getSlashMenuAnchor(coords) {
  const fitsBelow =
    coords.bottom + 10 + SLASH_MENU_MAX_HEIGHT <= window.innerHeight - SLASH_MENU_GUTTER;
  const x = Math.min(
    Math.max(coords.left, SLASH_MENU_GUTTER),
    window.innerWidth - SLASH_MENU_WIDTH - SLASH_MENU_GUTTER,
  );
  const y = fitsBelow
    ? coords.bottom + 10
    : Math.max(coords.top - SLASH_MENU_MAX_HEIGHT - 10, SLASH_MENU_GUTTER);

  return { x, y };
}

export default function RichContentEditor({
  label = "Konten HTML",
  value = "",
  onChange,
  minRows = 14,
}) {
  const [mode, setMode] = useState("visual");
  const [slashMenu, setSlashMenu] = useState(null);
  const [slashIndex, setSlashIndex] = useState(0);
  const slashStateRef = useRef({ range: null, query: "" });
  const slashMenuRef = useRef(null);
  const slashItemsRef = useRef([]);
  const slashIndexRef = useRef(0);
  const closeSlashMenuRef = useRef(() => {});
  const runSlashItemRef = useRef(() => {});
  const safeValue = value ?? "";
  const words = countWords(safeValue);
  const readingTime = estimateReadingTime(safeValue);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: "_blank",
          class: "text-blue-600 underline",
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "my-3 h-auto max-w-full rounded-2xl",
        },
      }),
      Placeholder.configure({
        placeholder:
          "Mulai menulis seperti di Notion. Gunakan heading, list, quote, checklist, atau gambar sesuai kebutuhan.",
      }),
      Callout,
      CtaBlock,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({ nested: true }),
    ],
    content: safeValue || "<p></p>",
    editorProps: {
      attributes: {
        class:
          "notion-like-editor min-h-[420px] px-4 py-5 text-[15px] leading-7 text-gray-800 outline-none md:px-8 md:py-6",
      },
    },
    onUpdate: ({ editor: instance }) => {
      onChange(instance.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;

    const current = editor.getHTML();
    const next = safeValue || "<p></p>";

    if (current !== next) {
      editor.commands.setContent(next, { emitUpdate: false });
    }
  }, [editor, safeValue]);

  function setLink() {
    if (!editor) return;

    const previousUrl = editor.getAttributes("link").href || "https://";
    const url = window.prompt("Masukkan URL tautan", previousUrl);

    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  function setImage() {
    if (!editor) return;

    const url = window.prompt(
      "Masukkan URL gambar",
      "/storage/posts/nama-gambar.jpg",
    );

    if (!url) return;
    editor.chain().focus().setImage({ src: url, alt: "gambar konten" }).run();
  }

  function insertCta(variant = "primary") {
    if (!editor) return;

    const preset = CTA_PRESETS[variant] ?? CTA_PRESETS.primary;

    editor
      .chain()
      .focus()
      .insertContent({
        type: "ctaBlock",
        attrs: { variant },
        content: [
          {
            type: "heading",
            attrs: { level: 3 },
            content: [
              {
                type: "text",
                text: preset.title,
              },
            ],
          },
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: preset.text,
              },
            ],
          },
        ],
      })
      .run();
  }

  function setCtaVariant(variant) {
    editor?.chain().focus().updateAttributes("ctaBlock", { variant }).run();
  }

  function insertCallout(tone = "note") {
    if (!editor) return;

    const preset = CALLOUT_PRESETS[tone] ?? CALLOUT_PRESETS.note;

    editor
      .chain()
      .focus()
      .insertContent({
        type: "callout",
        attrs: { tone },
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: preset.text,
              },
            ],
          },
        ],
      })
      .run();
  }

  function setCalloutTone(tone) {
    editor?.chain().focus().updateAttributes("callout", { tone }).run();
  }

  function setParagraph() {
    editor?.chain().focus().setParagraph().run();
  }

  function setHeading(level) {
    editor?.chain().focus().toggleHeading({ level }).run();
  }

  function toggleBulletList() {
    editor?.chain().focus().toggleBulletList().run();
  }

  function toggleOrderedList() {
    editor?.chain().focus().toggleOrderedList().run();
  }

  function toggleTaskList() {
    editor?.chain().focus().toggleTaskList().run();
  }

  function toggleBlockquote() {
    editor?.chain().focus().toggleBlockquote().run();
  }

  function toggleCodeBlock() {
    editor?.chain().focus().toggleCodeBlock().run();
  }

  function insertSeparator() {
    editor?.chain().focus().setHorizontalRule().run();
  }

  function insertTable() {
    editor
      ?.chain()
      .focus()
      .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
      .run();
  }

  function runTableCommand(method) {
    const chain = editor?.chain?.().focus?.();
    if (!chain || typeof chain[method] !== "function") return;
    chain[method]().run();
  }

  function canRunTableCommand(method) {
    const chain = editor?.can?.().chain?.().focus?.();
    if (!chain || typeof chain[method] !== "function") return false;
    return chain[method]().run();
  }

  const commandSections = buildEditorCommandSections({
    paragraph: setParagraph,
    heading2: () => setHeading(2),
    heading3: () => setHeading(3),
    blockquote: toggleBlockquote,
    calloutNote: () => insertCallout("note"),
    calloutWarning: () => insertCallout("warning"),
    calloutSuccess: () => insertCallout("success"),
    bulletList: toggleBulletList,
    orderedList: toggleOrderedList,
    taskList: toggleTaskList,
    codeBlock: toggleCodeBlock,
    separator: insertSeparator,
    cta: () => insertCta("primary"),
    table: insertTable,
    image: setImage,
  });
  const filteredSlashItems = flattenEditorCommandSections(
    filterEditorCommandSections(commandSections, slashMenu?.query ?? ""),
  );

  const closeSlashMenu = useCallback(() => {
    slashStateRef.current = { range: null, query: "" };
    setSlashMenu(null);
    setSlashIndex(0);
  }, []);

  const runSlashItem = useCallback(
    (item) => {
      if (!editor || !item) return;

      const range = slashStateRef.current.range;

      if (range) {
        editor.chain().focus().deleteRange(range).run();
      }

      item.run();
      closeSlashMenu();
    },
    [closeSlashMenu, editor],
  );

  useEffect(() => {
    slashMenuRef.current = slashMenu;
    slashItemsRef.current = filteredSlashItems;
    slashIndexRef.current = slashIndex;
    closeSlashMenuRef.current = closeSlashMenu;
    runSlashItemRef.current = runSlashItem;
  }, [
    closeSlashMenu,
    filteredSlashItems,
    runSlashItem,
    slashIndex,
    slashMenu,
  ]);

  const updateSlashMenu = useCallback(
    (currentEditor) => {
      if (!currentEditor || mode !== "visual") {
        closeSlashMenu();
        return;
      }

      const { state, view } = currentEditor;
      const { selection } = state;

      if (!selection.empty) {
        closeSlashMenu();
        return;
      }

      const { $from } = selection;
      if (!$from.parent.isTextblock) {
        closeSlashMenu();
        return;
      }

      const beforeText = $from.parent.textBetween(
        0,
        $from.parentOffset,
        "\0",
        "\0",
      );
      const match = beforeText.match(/(?:^|\s)\/([^\s/]*)$/);

      if (!match) {
        closeSlashMenu();
        return;
      }

      const query = match[1] ?? "";
      const start = selection.from - query.length - 1;
      const coords = view.coordsAtPos(selection.from);
      const anchor = getSlashMenuAnchor(coords);

      slashStateRef.current = {
        range: { from: start, to: selection.from },
        query,
      };

      setSlashMenu((current) => {
        if (
          current?.query === query &&
          current?.anchor?.x === anchor.x &&
          current?.anchor?.y === anchor.y
        ) {
          return current;
        }

        return { query, anchor };
      });
      setSlashIndex(0);
    },
    [closeSlashMenu, mode],
  );

  useEffect(() => {
    if (!editor) return;

    function handleUpdate() {
      updateSlashMenu(editor);
    }

    function handleKeyDown(view, event) {
      if (!slashMenuRef.current) return false;

      const currentItems = slashItemsRef.current;

      if (!currentItems.length) {
        if (event.key === "Escape") {
          event.preventDefault();
          closeSlashMenuRef.current();
          return true;
        }

        return false;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        setSlashIndex((current) => (current + 1) % currentItems.length);
        return true;
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        setSlashIndex((current) =>
          current === 0 ? currentItems.length - 1 : current - 1,
        );
        return true;
      }

      if (event.key === "Enter") {
        event.preventDefault();
        runSlashItemRef.current(currentItems[slashIndexRef.current]);
        return true;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        closeSlashMenuRef.current();
        return true;
      }

      return false;
    }

    editor.on("update", handleUpdate);
    editor.on("selectionUpdate", handleUpdate);
    const previousHandleKeyDown = editor.view.props.handleKeyDown;
    editor.setOptions({
      editorProps: {
        ...editor.options.editorProps,
        handleKeyDown(view, event) {
          return (
            handleKeyDown(view, event) ||
            previousHandleKeyDown?.(view, event) ||
            false
          );
        },
      },
    });

    handleUpdate();

    return () => {
      editor.off("update", handleUpdate);
      editor.off("selectionUpdate", handleUpdate);
    };
  }, [
    editor,
    updateSlashMenu,
  ]);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <label className="text-sm font-bold text-gray-600">{label}</label>
        <div className="flex flex-wrap gap-2 text-xs font-semibold text-gray-500">
          <span className="rounded-full bg-gray-100 px-2.5 py-1">
            {words} kata
          </span>
          <span className="rounded-full bg-gray-100 px-2.5 py-1">
            {readingTime} menit baca
          </span>
        </div>
      </div>

      <div className="overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-200 bg-stone-50/80 p-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-700">
              Editor blok ala Notion
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Pilih teks untuk format cepat, gunakan handle kiri untuk aksi
              blok.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <HeaderButton onClick={setImage}>Tambah gambar</HeaderButton>
            <HeaderButton onClick={insertCta}>Tambah CTA</HeaderButton>
            <HeaderButton onClick={() => editor?.chain().focus().undo().run()}>
              Undo
            </HeaderButton>
            <HeaderButton onClick={() => editor?.chain().focus().redo().run()}>
              Redo
            </HeaderButton>
            <HeaderButton
              active={mode === "visual"}
              onClick={() => setMode("visual")}
            >
              Notion-like
            </HeaderButton>
            <HeaderButton
              active={mode === "html"}
              onClick={() => setMode("html")}
            >
              HTML sumber
            </HeaderButton>
          </div>
        </div>

        {mode === "visual" ? (
          <div className="relative bg-white">
            {editor ? (
              <BubbleMenu
                editor={editor}
                className="notion-bubble-menu"
                shouldShow={({ editor: currentEditor, state }) => {
                  if (
                    currentEditor.isActive("table") ||
                    currentEditor.isActive("callout") ||
                    currentEditor.isActive("ctaBlock")
                  ) {
                    return false;
                  }

                  return !state.selection.empty;
                }}
              >
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleBold().run()}
                >
                  Bold
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleItalic().run()}
                >
                  Italic
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleUnderline().run()}
                >
                  Underline
                </button>
                <button type="button" onClick={setLink}>
                  Link
                </button>
                <button type="button" onClick={toggleBlockquote}>
                  Quote
                </button>
                <button
                  type="button"
                  onClick={() =>
                    editor.chain().focus().setTextAlign("center").run()
                  }
                >
                  Tengah
                </button>
              </BubbleMenu>
            ) : null}

            {editor ? (
              <BubbleMenu
                editor={editor}
                className="notion-bubble-menu notion-callout-menu"
                shouldShow={({ editor: currentEditor }) =>
                  currentEditor.isActive("callout")
                }
              >
                {Object.entries(CALLOUT_PRESETS).map(([tone, preset]) => (
                  <button
                    key={tone}
                    type="button"
                    data-active={editor.isActive("callout", { tone }) ? "true" : "false"}
                    onClick={() => setCalloutTone(tone)}
                  >
                    <span className="notion-variant-button-icon">{preset.icon}</span>
                    <span>{preset.label}</span>
                  </button>
                ))}
              </BubbleMenu>
            ) : null}

            {editor ? (
              <BubbleMenu
                editor={editor}
                className="notion-bubble-menu notion-cta-menu"
                shouldShow={({ editor: currentEditor }) =>
                  currentEditor.isActive("ctaBlock")
                }
              >
                {Object.entries(CTA_PRESETS).map(([variant, preset]) => (
                  <button
                    key={variant}
                    type="button"
                    data-active={editor.isActive("ctaBlock", { variant }) ? "true" : "false"}
                    onClick={() => setCtaVariant(variant)}
                  >
                    <span className="notion-variant-button-icon">{preset.icon}</span>
                    <span>{preset.label}</span>
                  </button>
                ))}
              </BubbleMenu>
            ) : null}

            {editor ? (
              <BubbleMenu
                editor={editor}
                className="notion-bubble-menu notion-table-menu"
                shouldShow={({ editor: currentEditor }) =>
                  currentEditor.isActive("table")
                }
              >
                <button
                  type="button"
                  disabled={!canRunTableCommand("addRowBefore")}
                  onClick={() => runTableCommand("addRowBefore")}
                >
                  Baris atas
                </button>
                <button
                  type="button"
                  disabled={!canRunTableCommand("addRowAfter")}
                  onClick={() => runTableCommand("addRowAfter")}
                >
                  Baris bawah
                </button>
                <button
                  type="button"
                  disabled={!canRunTableCommand("addColumnBefore")}
                  onClick={() => runTableCommand("addColumnBefore")}
                >
                  Kolom kiri
                </button>
                <button
                  type="button"
                  disabled={!canRunTableCommand("addColumnAfter")}
                  onClick={() => runTableCommand("addColumnAfter")}
                >
                  Kolom kanan
                </button>
                <button
                  type="button"
                  disabled={!canRunTableCommand("toggleHeaderRow")}
                  onClick={() => runTableCommand("toggleHeaderRow")}
                >
                  Header row
                </button>
                <button
                  type="button"
                  disabled={!canRunTableCommand("toggleHeaderColumn")}
                  onClick={() => runTableCommand("toggleHeaderColumn")}
                >
                  Header kolom
                </button>
                <button
                  type="button"
                  disabled={!canRunTableCommand("toggleHeaderCell")}
                  onClick={() => runTableCommand("toggleHeaderCell")}
                >
                  Header sel
                </button>
                <button
                  type="button"
                  disabled={!canRunTableCommand("deleteRow")}
                  onClick={() => runTableCommand("deleteRow")}
                >
                  Hapus baris
                </button>
                <button
                  type="button"
                  disabled={!canRunTableCommand("deleteColumn")}
                  onClick={() => runTableCommand("deleteColumn")}
                >
                  Hapus kolom
                </button>
                <button
                  type="button"
                  disabled={!canRunTableCommand("mergeCells")}
                  onClick={() => runTableCommand("mergeCells")}
                >
                  Merge
                </button>
                <button
                  type="button"
                  disabled={!canRunTableCommand("splitCell")}
                  onClick={() => runTableCommand("splitCell")}
                >
                  Split
                </button>
                <button
                  type="button"
                  disabled={!canRunTableCommand("deleteTable")}
                  onClick={() => runTableCommand("deleteTable")}
                >
                  Hapus tabel
                </button>
              </BubbleMenu>
            ) : null}

            <NodeDragHandle editor={editor} commandSections={commandSections} />
            <SlashCommandMenu
              anchor={slashMenu?.anchor}
              items={filteredSlashItems}
              activeIndex={slashIndex}
              onSelect={runSlashItem}
              onHover={setSlashIndex}
            />
            <EditorContent editor={editor} />
          </div>
        ) : (
          <textarea
            value={prettifyHtml(safeValue)}
            onChange={(event) => onChange(event.target.value)}
            rows={minRows}
            className="min-h-[420px] w-full resize-y border-0 px-4 py-3 font-mono text-sm outline-none"
          />
        )}
      </div>

      <p className="text-xs text-gray-500">
        Pilih teks untuk format cepat. Di kiri blok sekarang ada tombol tambah
        dan tombol menu/drag yang tampil berdampingan. Anda juga bisa mengetik
        `/` untuk membuka command menu, termasuk tabel dasar.
      </p>
    </div>
  );
}
