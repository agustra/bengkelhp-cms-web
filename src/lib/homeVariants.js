export const HOME_VARIANT_OPTIONS = [
  {
    value: "home-1",
    label: "Home 1",
    description: "Hero klasik dengan alur layanan, artikel, dan cabang.",
  },
  {
    value: "home-2",
    label: "Home 2",
    description: "Lebih menonjolkan proses kerja, alasan memilih, dan trust.",
  },
  {
    value: "home-3",
    label: "Home 3",
    description: "Lebih editorial, fokus pada layanan cepat dan info cabang.",
  },
];

export const HOME_VARIANT_DEFAULT_CONTENT = {
  "home-1": {
    hero_badge: "",
    hero_title: "",
    hero_description: "",
  },
  "home-2": {
    hero_badge: "",
    hero_title: "",
    hero_description: "",
  },
  "home-3": {
    hero_badge: "",
    hero_title: "",
    hero_description: "",
  },
};

const HOME_VARIANT_SET = new Set(
  HOME_VARIANT_OPTIONS.map((option) => option.value),
);

export function normalizeHomeVariant(value) {
  const normalized = String(value || "")
    .trim()
    .toLowerCase();
  return HOME_VARIANT_SET.has(normalized) ? normalized : "home-1";
}

export function getHomeVariantMeta(value) {
  return (
    HOME_VARIANT_OPTIONS.find((option) => option.value === value) ||
    HOME_VARIANT_OPTIONS[0]
  );
}

export function normalizeHomeVariantContent(value = {}, fallbackHero = {}) {
  const sharedFallback = {
    hero_badge: String(fallbackHero.hero_badge || "").trim(),
    hero_title: String(fallbackHero.hero_title || "").trim(),
    hero_description: String(fallbackHero.hero_description || "").trim(),
  };

  return Object.fromEntries(
    HOME_VARIANT_OPTIONS.map((option) => {
      const item = value?.[option.value] || {};
      const defaults = HOME_VARIANT_DEFAULT_CONTENT[option.value];

      return [
        option.value,
        {
          hero_badge:
            String(item.hero_badge || item.badge || "").trim() ||
            sharedFallback.hero_badge ||
            defaults.hero_badge,
          hero_title:
            String(item.hero_title || item.title || "").trim() ||
            sharedFallback.hero_title ||
            defaults.hero_title,
          hero_description:
            String(item.hero_description || item.description || "").trim() ||
            sharedFallback.hero_description ||
            defaults.hero_description,
        },
      ];
    }),
  );
}

export function resolveHomeHeroContent(siteSettings = {}, variant = "home-1") {
  const normalizedVariant = normalizeHomeVariant(variant);
  const fallbackHero = {
    hero_badge: siteSettings.hero_badge,
    hero_title: siteSettings.hero_title,
    hero_description: siteSettings.hero_description,
  };
  const content = normalizeHomeVariantContent(
    siteSettings.home_variant_content,
    fallbackHero,
  );

  return content[normalizedVariant] || content["home-1"];
}
