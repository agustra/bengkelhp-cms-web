"use client";

import { analyzeSeo, buildSeoDraft } from "@/lib/editorSeo";

function scoreTone(score) {
  if (score >= 85) return "Siap publish";
  if (score >= 65) return "Cukup bagus";
  return "Perlu optimasi";
}

export default function SeoAssistant({
  title,
  content,
  excerpt,
  slug,
  metaTitle,
  metaDescription,
  focusKeyword,
  featuredImage,
  onApply,
}) {
  const result = analyzeSeo({
    title,
    content,
    slug,
    metaTitle,
    metaDescription,
    focusKeyword,
    featuredImage,
  });

  const draft = buildSeoDraft({
    title,
    content,
    excerpt,
    slug,
    metaTitle,
    metaDescription,
    focusKeyword,
  });

  return (
    <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-semibold text-emerald-700">SEO Asisten</p>
          <h3 className="mt-1 text-xl font-black text-dark">
            Skor {result.score}/100
          </h3>
          <p className="mt-1 text-sm text-gray-600">
            {scoreTone(result.score)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold text-gray-600">
          <span className="rounded-full bg-white px-2.5 py-1">
            {result.words} kata
          </span>
          <span className="rounded-full bg-white px-2.5 py-1">
            {result.readingTime} menit baca
          </span>
        </div>
      </div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
        <div
          className="h-full rounded-full bg-emerald-500"
          style={{ width: `${result.score}%` }}
        />
      </div>

      <div className="mt-4 grid gap-2">
        {result.checks.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-2xl bg-white px-3 py-2 text-sm"
          >
            <span className="text-gray-700">{item.label}</span>
            <span
              className={`font-bold ${item.passed ? "text-emerald-600" : "text-amber-600"}`}
            >
              {item.passed ? "OK" : "Cek"}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-2xl bg-white p-4 text-sm text-gray-700">
        <p className="font-bold text-dark">Saran cepat</p>
        <ul className="mt-2 space-y-2">
          <li>
            <span className="font-semibold">Slug:</span> {draft.slug || "-"}
          </li>
          <li>
            <span className="font-semibold">Meta title:</span>{" "}
            {draft.meta_title || "-"}
          </li>
          <li>
            <span className="font-semibold">Meta description:</span>{" "}
            {draft.meta_description || "-"}
          </li>
        </ul>

        {onApply ? (
          <button
            type="button"
            onClick={() => onApply(draft)}
            className="mt-4 rounded-full bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
          >
            Terapkan saran SEO
          </button>
        ) : null}
      </div>
    </div>
  );
}
