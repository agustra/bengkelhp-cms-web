"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DragHandle } from "@tiptap/extension-drag-handle-react";
import { filterEditorCommandSections } from "@/lib/editorCommands";

const MENU_SIZES = {
  add: { width: 280, height: 520 },
  context: { width: 280, height: 420 },
};

function getSafeAnchor(rect, direction = "bottom", menuKey = "context") {
  const size = MENU_SIZES[menuKey] ?? MENU_SIZES.context;
  const menuWidth = size.width;
  const menuHeight = size.height;
  const gutter = 12;

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  let x = rect.left;
  let y = direction === "right" ? rect.top : rect.bottom + 8;

  if (direction === "right") {
    x = rect.right + 8;
  }

  x = Math.min(x, viewportWidth - menuWidth - gutter);
  x = Math.max(gutter, x);

  y = Math.min(y, viewportHeight - menuHeight - gutter);
  y = Math.max(gutter, y);

  return { x, y };
}

function MenuIcon({ name }) {
  const props = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  };

  switch (name) {
    case "text":
      return (
        <svg {...props}>
          <path d="M5 7h14" />
          <path d="M12 7v10" />
          <path d="M8 17h8" />
        </svg>
      );
    case "heading2":
      return (
        <svg {...props}>
          <path d="M6 7v10" />
          <path d="M12 7v10" />
          <path d="M6 12h6" />
          <path d="M16 9.5c0-1.1.9-2 2-2s2 .9 2 2c0 .8-.4 1.4-1 1.8L16 17h4" />
        </svg>
      );
    case "heading3":
      return (
        <svg {...props}>
          <path d="M6 7v10" />
          <path d="M12 7v10" />
          <path d="M6 12h6" />
          <path d="M17 8h1.5a1.5 1.5 0 0 1 0 3H17" />
          <path d="M17 14h1.5a1.5 1.5 0 0 1 0 3H17" />
        </svg>
      );
    case "quote":
      return (
        <svg {...props}>
          <path d="M9 9H6v4h3v4H5v-4a4 4 0 0 1 4-4Z" />
          <path d="M19 9h-3v4h3v4h-4v-4a4 4 0 0 1 4-4Z" />
        </svg>
      );
    case "callout":
      return (
        <svg {...props}>
          <path d="M12 4v9" />
          <path d="M12 17h.01" />
          <path d="M10.3 5.6 4.8 15a1 1 0 0 0 .87 1.5h12.66A1 1 0 0 0 19.2 15l-5.5-9.4a1 1 0 0 0-1.73 0Z" />
        </svg>
      );
    case "bullet":
      return (
        <svg {...props}>
          <circle cx="6" cy="7" r="1.25" fill="currentColor" stroke="none" />
          <circle cx="6" cy="12" r="1.25" fill="currentColor" stroke="none" />
          <circle cx="6" cy="17" r="1.25" fill="currentColor" stroke="none" />
          <path d="M10 7h8" />
          <path d="M10 12h8" />
          <path d="M10 17h8" />
        </svg>
      );
    case "ordered":
      return (
        <svg {...props}>
          <path d="M5 7h1v4" />
          <path d="M5 17h2l-2 2h2" />
          <path d="M5 12h2" />
          <path d="M10 7h8" />
          <path d="M10 12h8" />
          <path d="M10 17h8" />
        </svg>
      );
    case "todo":
      return (
        <svg {...props}>
          <rect x="4.5" y="5.5" width="4" height="4" rx="1" />
          <path d="M6 7.5l.7.7 1.6-1.6" />
          <rect x="4.5" y="14.5" width="4" height="4" rx="1" />
          <path d="M11 7.5h9" />
          <path d="M11 16.5h9" />
        </svg>
      );
    case "code":
      return (
        <svg {...props}>
          <path d="M9 8 5 12l4 4" />
          <path d="M15 8l4 4-4 4" />
          <path d="m13 6-2 12" />
        </svg>
      );
    case "separator":
      return (
        <svg {...props}>
          <path d="M5 12h14" />
          <path d="M5 8h3" />
          <path d="M16 8h3" />
          <path d="M5 16h3" />
          <path d="M16 16h3" />
        </svg>
      );
    case "cta":
      return (
        <svg {...props}>
          <rect x="4" y="6" width="16" height="12" rx="3" />
          <path d="M10 12h4" />
          <path d="m12 10 2 2-2 2" />
        </svg>
      );
    case "table":
      return (
        <svg {...props}>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="M4 10h16" />
          <path d="M4 15h16" />
          <path d="M10 5v14" />
          <path d="M15 5v14" />
        </svg>
      );
    case "rowBefore":
      return (
        <svg {...props}>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="M4 10h16" />
          <path d="M4 15h16" />
          <path d="M10 5v14" />
          <path d="M15 5v14" />
          <path d="M8 3h8" />
        </svg>
      );
    case "rowAfter":
      return (
        <svg {...props}>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="M4 10h16" />
          <path d="M4 15h16" />
          <path d="M10 5v14" />
          <path d="M15 5v14" />
          <path d="M8 21h8" />
        </svg>
      );
    case "columnBefore":
      return (
        <svg {...props}>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="M4 10h16" />
          <path d="M4 15h16" />
          <path d="M10 5v14" />
          <path d="M15 5v14" />
          <path d="M2 8v8" />
        </svg>
      );
    case "columnAfter":
      return (
        <svg {...props}>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="M4 10h16" />
          <path d="M4 15h16" />
          <path d="M10 5v14" />
          <path d="M15 5v14" />
          <path d="M22 8v8" />
        </svg>
      );
    case "deleteRow":
      return (
        <svg {...props}>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="M4 10h16" />
          <path d="M4 15h16" />
          <path d="M10 5v14" />
          <path d="M15 5v14" />
          <path d="M7 21h10" />
        </svg>
      );
    case "deleteColumn":
      return (
        <svg {...props}>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="M4 10h16" />
          <path d="M4 15h16" />
          <path d="M10 5v14" />
          <path d="M15 5v14" />
          <path d="M22 7v10" />
        </svg>
      );
    case "headerRow":
      return (
        <svg {...props}>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="M4 10h16" />
          <path d="M4 15h16" />
          <path d="M10 5v14" />
          <path d="M15 5v14" />
          <path d="M4 5h16" strokeWidth="3" />
        </svg>
      );
    case "headerColumn":
      return (
        <svg {...props}>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="M4 10h16" />
          <path d="M4 15h16" />
          <path d="M10 5v14" />
          <path d="M15 5v14" />
          <path d="M4 5v14" strokeWidth="3" />
        </svg>
      );
    case "headerCell":
      return (
        <svg {...props}>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="M4 10h16" />
          <path d="M10 5v14" />
          <rect x="4" y="5" width="6" height="5" rx="1" strokeWidth="2.4" />
        </svg>
      );
    case "mergeCells":
      return (
        <svg {...props}>
          <rect x="4" y="6" width="7" height="12" rx="1.5" />
          <rect x="13" y="6" width="7" height="12" rx="1.5" />
          <path d="m10 12 4 0" />
          <path d="m12 10 2 2-2 2" />
        </svg>
      );
    case "splitCell":
      return (
        <svg {...props}>
          <rect x="4" y="6" width="16" height="12" rx="1.5" />
          <path d="M12 6v12" />
          <path d="m10 12 4 0" />
        </svg>
      );
    case "image":
      return (
        <svg {...props}>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <circle cx="9" cy="10" r="1.4" />
          <path d="m7 17 4-4 3 3 3-4 2 2" />
        </svg>
      );
    case "duplicate":
      return (
        <svg {...props}>
          <rect x="8" y="8" width="10" height="10" rx="2" />
          <path d="M6 14H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v1" />
        </svg>
      );
    case "copy":
      return (
        <svg {...props}>
          <rect x="9" y="9" width="10" height="10" rx="2" />
          <path d="M6 15H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v1" />
        </svg>
      );
    case "link":
      return (
        <svg {...props}>
          <path d="M10 13a4 4 0 0 0 5.7 0l2.3-2.3a4 4 0 0 0-5.7-5.7L10 7" />
          <path d="M14 11a4 4 0 0 0-5.7 0L6 13.3a4 4 0 0 0 5.7 5.7L14 17" />
        </svg>
      );
    case "delete":
      return (
        <svg {...props}>
          <path d="M4 7h16" />
          <path d="M9 7V5h6v2" />
          <path d="m7 7 1 12h8l1-12" />
          <path d="M10 11v5" />
          <path d="M14 11v5" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="4" />
        </svg>
      );
  }
}

function MenuItem({
  icon,
  label,
  hint,
  onClick,
  danger = false,
  shortcut,
  active = false,
  disabled = false,
  onPointerEnter,
  dataActive = false,
}) {
  return (
    <button
      type="button"
      className={`node-menu-item${danger ? " node-menu-item--danger" : ""}${active ? " is-active" : ""}${disabled ? " is-disabled" : ""}`}
      onClick={disabled ? undefined : onClick}
      onPointerEnter={onPointerEnter}
      aria-disabled={disabled}
      data-active={dataActive ? "true" : "false"}
    >
      <span className="node-menu-item-icon">
        <MenuIcon name={icon} />
      </span>
      <span className="node-menu-item-copy">
        <strong>{label}</strong>
        {hint ? <small>{hint}</small> : null}
      </span>
      {shortcut ? <kbd>{shortcut}</kbd> : null}
    </button>
  );
}

function AddBlockMenu({ anchor, onClose, commandSections }) {
  const ref = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const filteredSections = filterEditorCommandSections(commandSections, query);
  const navigableItems = filteredSections.flatMap((section) => section.items);

  function runItem(item) {
    item?.run?.();
    onClose();
  }

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const activeItem = list.querySelector('[data-active="true"]');
    if (!activeItem) return;

    activeItem.scrollIntoView({ block: "nearest" });
  }, [activeIndex, query]);

  if (!anchor) return null;

  return createPortal(
    <div
      ref={ref}
      className="node-add-block-menu"
      style={{ left: anchor.x, top: anchor.y }}
    >
      <div className="node-add-block-search">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={(event) => {
            if (!navigableItems.length) {
              if (event.key === "Escape") onClose();
              return;
            }

            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActiveIndex(
                (current) => (current + 1) % navigableItems.length,
              );
            }

            if (event.key === "ArrowUp") {
              event.preventDefault();
              setActiveIndex((current) =>
                current === 0 ? navigableItems.length - 1 : current - 1,
              );
            }

            if (event.key === "Enter") {
              event.preventDefault();
              runItem(navigableItems[activeIndex]);
            }

            if (event.key === "Escape") {
              event.preventDefault();
              onClose();
            }
          }}
          placeholder="Filter..."
          aria-label="Filter menu block"
        />
        <div className="node-add-block-hint">
          <span>↑↓ pilih</span>
          <span>Enter jalankan</span>
          <span>Esc tutup</span>
        </div>
      </div>

      <div ref={listRef} className="node-add-block-list">
        {filteredSections.length ? (
          (() => {
            let runningIndex = -1;

            return filteredSections.map((section) => (
              <div key={section.title} className="node-add-block-section">
                <div className="node-add-block-section-title">
                  {section.title}
                </div>
                {section.items.map((item) => {
                  runningIndex += 1;
                  const currentIndex = runningIndex;

                  return (
                    <MenuItem
                      key={item.label}
                      icon={item.icon}
                      label={item.label}
                      hint={item.hint}
                      active={currentIndex === activeIndex}
                      dataActive={currentIndex === activeIndex}
                      onPointerEnter={() => setActiveIndex(currentIndex)}
                      onClick={() => runItem(item)}
                    />
                  );
                })}
              </div>
            ));
          })()
        ) : (
          <div className="node-add-block-empty">
            Tidak ada hasil yang cocok.
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

function ContextMenu({ editor, node, pos, anchor, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  function getNodeType() {
    return node?.type?.name ?? "node";
  }

  function getTargetNodeRange() {
    if (!editor || pos == null) return null;

    const { state } = editor.view;
    if (!Number.isInteger(pos) || pos < 0 || pos > state.doc.content.size) {
      return null;
    }

    const resolvedPos = state.doc.resolve(pos);

    if (node) {
      for (let depth = resolvedPos.depth; depth > 0; depth -= 1) {
        const ancestorNode = resolvedPos.node(depth);

        if (!ancestorNode?.eq(node)) continue;

        return {
          from: resolvedPos.before(depth),
          to: resolvedPos.after(depth),
          node: ancestorNode,
        };
      }
    }

    const candidates = [
      {
        start: pos,
        node: state.doc.nodeAt(pos),
      },
      {
        start: pos,
        node: resolvedPos.nodeAfter,
      },
      resolvedPos.nodeBefore
        ? {
            start: pos - resolvedPos.nodeBefore.nodeSize,
            node: resolvedPos.nodeBefore,
          }
        : null,
    ].filter(Boolean);

    const matchingCandidate = candidates.find((candidate) => {
      if (!candidate?.node || candidate.start < 0) return false;
      if (!node) return true;
      return candidate.node.eq(node);
    });

    const target =
      matchingCandidate ?? candidates.find((candidate) => candidate?.node);
    if (!target?.node || target.start < 0) return null;

    return {
      from: target.start,
      to: target.start + target.node.nodeSize,
      node: target.node,
    };
  }

  function duplicate() {
    if (!editor || pos == null) return;
    const { state, dispatch } = editor.view;
    const target = getTargetNodeRange();
    if (!target) return;
    const insertPos = target.to;
    const tr = state.tr.insert(
      insertPos,
      target.node.copy(target.node.content),
    );
    dispatch(tr);
    onClose();
  }

  function copyToClipboard() {
    const target = getTargetNodeRange();
    if (!target) return;
    const text = target.node.textContent;
    navigator.clipboard.writeText(text).catch(() => {});
    onClose();
  }

  function deleteNode() {
    if (!editor || pos == null) return;
    const { state, dispatch } = editor.view;
    const target = getTargetNodeRange();
    if (!target) return;
    const tr = state.tr.delete(target.from, target.to);
    dispatch(tr);
    onClose();
  }

  function runTableCommand(method) {
    const chain = editor?.chain?.().focus?.();
    if (!chain || typeof chain[method] !== "function") return;
    chain[method]().run();
    onClose();
  }

  function canRunTableCommand(method) {
    const chain = editor?.can?.().chain?.().focus?.();
    if (!chain || typeof chain[method] !== "function") return false;
    return chain[method]().run();
  }

  const nodeType = getNodeType();
  const isImage = nodeType === "image";
  const isTableNode = [
    "table",
    "tableRow",
    "tableCell",
    "tableHeader",
  ].includes(nodeType);
  const sections = [
    isImage
      ? {
          title: "Upload",
          items: [
            {
              label: "Download image",
              hint: "Simpan gambar dari block ini",
              icon: "image",
              run: () => {
                const src = node?.attrs?.src;
                if (src) {
                  const a = document.createElement("a");
                  a.href = src;
                  a.download = src.split("/").pop() || "image";
                  a.click();
                }
                onClose();
              },
            },
          ],
        }
      : null,
    isTableNode
      ? {
          title: "Table",
          items: [
            {
              label: "Add row above",
              hint: "Tambah baris di atas",
              icon: "rowBefore",
              run: () => runTableCommand("addRowBefore"),
              disabled: !canRunTableCommand("addRowBefore"),
            },
            {
              label: "Add row below",
              hint: "Tambah baris di bawah",
              icon: "rowAfter",
              run: () => runTableCommand("addRowAfter"),
              disabled: !canRunTableCommand("addRowAfter"),
            },
            {
              label: "Add column left",
              hint: "Tambah kolom di kiri",
              icon: "columnBefore",
              run: () => runTableCommand("addColumnBefore"),
              disabled: !canRunTableCommand("addColumnBefore"),
            },
            {
              label: "Add column right",
              hint: "Tambah kolom di kanan",
              icon: "columnAfter",
              run: () => runTableCommand("addColumnAfter"),
              disabled: !canRunTableCommand("addColumnAfter"),
            },
            {
              label: "Delete row",
              hint: "Hapus baris aktif",
              icon: "deleteRow",
              run: () => runTableCommand("deleteRow"),
              disabled: !canRunTableCommand("deleteRow"),
            },
            {
              label: "Delete column",
              hint: "Hapus kolom aktif",
              icon: "deleteColumn",
              run: () => runTableCommand("deleteColumn"),
              disabled: !canRunTableCommand("deleteColumn"),
            },
            {
              label: "Toggle header row",
              hint: "Aktif/nonaktif header baris",
              icon: "headerRow",
              run: () => runTableCommand("toggleHeaderRow"),
              disabled: !canRunTableCommand("toggleHeaderRow"),
            },
            {
              label: "Toggle header column",
              hint: "Aktif/nonaktif header kolom",
              icon: "headerColumn",
              run: () => runTableCommand("toggleHeaderColumn"),
              disabled: !canRunTableCommand("toggleHeaderColumn"),
            },
            {
              label: "Toggle header cell",
              hint: "Aktif/nonaktif header sel",
              icon: "headerCell",
              run: () => runTableCommand("toggleHeaderCell"),
              disabled: !canRunTableCommand("toggleHeaderCell"),
            },
            {
              label: "Merge cells",
              hint: "Gabungkan cell yang dipilih",
              icon: "mergeCells",
              run: () => runTableCommand("mergeCells"),
              disabled: !canRunTableCommand("mergeCells"),
            },
            {
              label: "Split cell",
              hint: "Pisahkan cell gabungan",
              icon: "splitCell",
              run: () => runTableCommand("splitCell"),
              disabled: !canRunTableCommand("splitCell"),
            },
          ],
        }
      : {
          title: "Insert",
          items: [
            {
              label: "Duplicate node",
              hint: "Buat salinan block ini",
              icon: "duplicate",
              run: duplicate,
              shortcut: "Cmd+D",
            },
          ],
        },
    {
      title: "Style",
      items: [
        {
          label: "Copy to clipboard",
          hint: "Salin isi block",
          icon: "copy",
          run: copyToClipboard,
          shortcut: "Cmd+C",
        },
        {
          label: "Copy anchor link",
          hint: "Segera tersedia",
          icon: "link",
          run: onClose,
          shortcut: "Cmd+Ctrl+L",
          disabled: true,
        },
      ],
    },
    {
      title: "Danger",
      items: [
        {
          label: isTableNode ? "Delete table" : "Delete",
          hint: isTableNode ? "Hapus seluruh tabel" : "Hapus block ini",
          icon: "delete",
          run: isTableNode ? () => runTableCommand("deleteTable") : deleteNode,
          shortcut: "Del",
          danger: true,
          disabled: isTableNode ? !canRunTableCommand("deleteTable") : false,
        },
      ],
    },
  ].filter(Boolean);

  if (!anchor) return null;

  return createPortal(
    <div
      ref={ref}
      className="node-context-menu"
      style={{ left: anchor.x, top: anchor.y }}
    >
      <div className="node-context-menu-header">{getNodeType()}</div>

      <div className="node-context-menu-sections">
        {sections.map((section) => (
          <div key={section.title} className="node-context-menu-section">
            <div className="node-context-menu-section-title">
              {section.title}
            </div>
            {section.items.map((item) => (
              <MenuItem
                key={item.label}
                icon={item.icon}
                label={item.label}
                hint={item.hint}
                shortcut={item.shortcut}
                danger={item.danger}
                disabled={item.disabled}
                onClick={item.run}
              />
            ))}
          </div>
        ))}
      </div>
    </div>,
    document.body,
  );
}

export default function NodeDragHandle({ editor, commandSections = [] }) {
  const [currentNode, setCurrentNode] = useState(null);
  const [menu, setMenu] = useState(null);
  const [addMenu, setAddMenu] = useState(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key !== "Escape") return;
      setMenu(null);
      setAddMenu(null);
    }

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  if (!editor) return null;

  return (
    <DragHandle
      editor={editor}
      nested
      onNodeChange={({ node, pos }) => {
        setCurrentNode({ node, pos });
        setMenu((prev) => (prev ? { ...prev, node, pos } : null));
        setIsVisible(Boolean(node));
      }}
    >
      <div
        className={`node-drag-handle-wrapper${isVisible ? " is-visible" : ""}`}
      >
        <button
          type="button"
          className="node-add-handle-btn"
          aria-label="Tambah block"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();

            const rect = e.currentTarget.getBoundingClientRect();
            setMenu(null);
            setAddMenu((prev) =>
              prev ? null : getSafeAnchor(rect, "bottom", "add"),
            );
          }}
        >
          +
        </button>

        <button
          type="button"
          className="node-drag-handle-btn"
          aria-label="Menu block"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!currentNode?.node) return;

            const rect = e.currentTarget.getBoundingClientRect();
            setAddMenu(null);
            setMenu((prev) =>
              prev
                ? null
                : {
                    ...currentNode,
                    anchor: getSafeAnchor(rect, "right", "context"),
                  },
            );
          }}
        >
          ⠿
        </button>

        {menu && (
          <ContextMenu
            editor={editor}
            node={menu.node}
            pos={menu.pos}
            anchor={menu.anchor}
            onClose={() => setMenu(null)}
          />
        )}

        {addMenu && (
          <AddBlockMenu
            anchor={addMenu}
            onClose={() => setAddMenu(null)}
            commandSections={commandSections.map((section) => ({
              ...section,
              items: section.items.map((item) => ({
                ...item,
                run: () => {
                  item.run?.();
                  setAddMenu(null);
                },
              })),
            }))}
          />
        )}
      </div>
    </DragHandle>
  );
}
