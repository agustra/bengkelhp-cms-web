const EDITOR_COMMAND_DEFINITIONS = [
  {
    actionKey: "paragraph",
    section: "Style",
    label: "Text",
    hint: "Paragraf biasa",
    icon: "text",
  },
  {
    actionKey: "heading2",
    section: "Style",
    label: "Heading 2",
    hint: "Judul bagian",
    icon: "heading2",
  },
  {
    actionKey: "heading3",
    section: "Style",
    label: "Heading 3",
    hint: "Subjudul",
    icon: "heading3",
  },
  {
    actionKey: "blockquote",
    section: "Style",
    label: "Blockquote",
    hint: "Kutipan menonjol",
    icon: "quote",
  },
  {
    actionKey: "calloutNote",
    section: "Style",
    label: "Callout note",
    hint: "Catatan atau perhatian penting",
    icon: "callout",
  },
  {
    actionKey: "calloutWarning",
    section: "Style",
    label: "Callout warning",
    hint: "Peringatan atau risiko penting",
    icon: "callout",
  },
  {
    actionKey: "calloutSuccess",
    section: "Style",
    label: "Callout success",
    hint: "Hasil baik atau sorotan positif",
    icon: "callout",
  },
  {
    actionKey: "bulletList",
    section: "Insert",
    label: "Bullet list",
    hint: "Daftar poin",
    icon: "bullet",
  },
  {
    actionKey: "orderedList",
    section: "Insert",
    label: "Numbered list",
    hint: "Daftar bernomor",
    icon: "ordered",
  },
  {
    actionKey: "taskList",
    section: "Insert",
    label: "To-do list",
    hint: "Checklist tugas",
    icon: "todo",
  },
  {
    actionKey: "codeBlock",
    section: "Insert",
    label: "Code block",
    hint: "Snippet kode",
    icon: "code",
  },
  {
    actionKey: "separator",
    section: "Insert",
    label: "Separator",
    hint: "Garis pembatas",
    icon: "separator",
  },
  {
    actionKey: "cta",
    section: "Insert",
    label: "CTA",
    hint: "Blok ajakan aksi",
    icon: "cta",
  },
  {
    actionKey: "table",
    section: "Insert",
    label: "Table",
    hint: "Tabel 3 kolom",
    icon: "table",
  },
  {
    actionKey: "image",
    section: "Upload",
    label: "Image",
    hint: "Tambahkan gambar",
    icon: "image",
  },
];

export function buildEditorCommandSections(actions) {
  const sections = [];

  for (const definition of EDITOR_COMMAND_DEFINITIONS) {
    const run = actions?.[definition.actionKey];
    if (typeof run !== "function") continue;

    let section = sections.find((item) => item.title === definition.section);
    if (!section) {
      section = { title: definition.section, items: [] };
      sections.push(section);
    }

    section.items.push({
      actionKey: definition.actionKey,
      label: definition.label,
      hint: definition.hint,
      icon: definition.icon,
      run,
    });
  }

  return sections;
}

export function filterEditorCommandSections(sections, query = "") {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return sections;

  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) =>
        [section.title, item.label, item.hint]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery),
      ),
    }))
    .filter((section) => section.items.length > 0);
}

export function flattenEditorCommandSections(sections) {
  return sections.flatMap((section) =>
    section.items.map((item) => ({
      ...item,
      section: section.title,
    })),
  );
}
