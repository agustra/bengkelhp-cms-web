function walk(object, path) {
  return String(path || "")
    .split(".")
    .filter(Boolean)
    .reduce((current, key) => {
      if (current && typeof current === "object" && key in current) {
        return current[key];
      }

      return undefined;
    }, object);
}

export function getContentValue(contentBlocks = {}, path, fallback = "") {
  const value = walk(contentBlocks, path);

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "number") {
    return String(value);
  }

  return fallback;
}

export function getContentList(contentBlocks = {}, path, fallback = []) {
  const value = walk(contentBlocks, path);
  return Array.isArray(value) ? value : fallback;
}

export function getContentObject(contentBlocks = {}, path, fallback = {}) {
  const value = walk(contentBlocks, path);
  return value && typeof value === "object" && !Array.isArray(value)
    ? value
    : fallback;
}

export function getContentLinkList(contentBlocks = {}, path, fallback = []) {
  const value = getContentList(contentBlocks, path, fallback);

  return value.filter(
    (item) =>
      item &&
      typeof item === "object" &&
      typeof item.href === "string" &&
      item.href.trim() &&
      typeof item.label === "string" &&
      item.label.trim(),
  );
}
