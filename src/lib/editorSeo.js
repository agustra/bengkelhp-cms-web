export function stripHtml(html = "") {
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function countWords(text = "") {
  const clean = stripHtml(text);
  return clean ? clean.split(/\s+/).length : 0;
}

export function estimateReadingTime(text = "") {
  return Math.max(1, Math.ceil(countWords(text) / 180));
}

export function slugify(text = "") {
  return stripHtml(text)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[-\s]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function clampText(text = "", maxLength = 160) {
  const clean = stripHtml(text);
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 3).trim()}...`;
}

export function buildSeoDraft(
  {
    title = "",
    content = "",
    excerpt = "",
    focusKeyword = "",
    slug = "",
    metaTitle = "",
    metaDescription = "",
  },
  { brand = "BENGKEL HP" } = {},
) {
  const keyword = (focusKeyword || title).trim();
  const cleanContent = stripHtml(content);
  const summary = excerpt || clampText(cleanContent, 180);

  let suggestedMetaTitle = (metaTitle || title || keyword).trim();
  if (suggestedMetaTitle && !suggestedMetaTitle.includes(brand)) {
    suggestedMetaTitle = `${suggestedMetaTitle} | ${brand}`;
  }
  suggestedMetaTitle = clampText(suggestedMetaTitle, 60);

  let suggestedMetaDescription = (metaDescription || summary).trim();
  if (
    keyword &&
    !suggestedMetaDescription.toLowerCase().includes(keyword.toLowerCase())
  ) {
    suggestedMetaDescription = `${keyword} - ${suggestedMetaDescription}`;
  }
  if (suggestedMetaDescription.length < 120 && cleanContent) {
    suggestedMetaDescription =
      `${suggestedMetaDescription} ${clampText(cleanContent, 155)}`.trim();
  }
  suggestedMetaDescription = clampText(suggestedMetaDescription, 160);

  return {
    focus_keyword: keyword,
    slug: slug || slugify(keyword || title),
    meta_title: suggestedMetaTitle,
    meta_description: suggestedMetaDescription,
    excerpt: summary,
  };
}

export function analyzeSeo({
  title = "",
  content = "",
  slug = "",
  metaTitle = "",
  metaDescription = "",
  focusKeyword = "",
  featuredImage = "",
}) {
  const keyword = focusKeyword.trim().toLowerCase();
  const plainText = stripHtml(content);
  const titleText = title.trim().toLowerCase();
  const metaText = metaDescription.trim().toLowerCase();

  const checks = [
    {
      label: "Judul jelas dan terisi",
      passed: title.trim().length >= 8,
    },
    {
      label: "Slug SEO sudah ada",
      passed: slug.trim().length >= 3,
    },
    {
      label: "Meta title ideal 30-60 karakter",
      passed: metaTitle.trim().length >= 30 && metaTitle.trim().length <= 60,
    },
    {
      label: "Meta description ideal 120-160 karakter",
      passed:
        metaDescription.trim().length >= 120 &&
        metaDescription.trim().length <= 160,
    },
    {
      label: "Focus keyword sudah diisi",
      passed: keyword.length >= 3,
    },
    {
      label: "Keyword muncul di judul",
      passed: !keyword || titleText.includes(keyword),
    },
    {
      label: "Keyword muncul di meta description",
      passed: !keyword || metaText.includes(keyword),
    },
    {
      label: "Konten cukup panjang",
      passed: countWords(plainText) >= 120,
    },
    {
      label: "Gambar unggulan tersedia",
      passed: featuredImage.trim().length > 0,
    },
  ];

  const passedCount = checks.filter((item) => item.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);

  return {
    score,
    checks,
    words: countWords(plainText),
    readingTime: estimateReadingTime(plainText),
  };
}
