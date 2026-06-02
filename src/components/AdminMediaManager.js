"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "@/components/Toast";

function toProxiedUrl(url = "") {
  if (!url) return url;
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
}

export default function AdminMediaManager() {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [viewMode, setViewMode] = useState("grid");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [collectionFilter, setCollectionFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState('created_at');
  const [sortDir, setSortDir] = useState('desc');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const uploadInputRef = useRef(null);
  const replaceInputRef = useRef(null);

  const loadMedia = useCallback(
    async (opts = {}) => {
      const {
        append = false,
        page: p = 1,
        perPage = 24,
        collection = collectionFilter,
        date_from = dateFrom,
        date_to = dateTo,
        q = search,
        sort_by = sortBy,
        sort_dir = sortDir,
      } = opts;
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('page', p);
        params.set('per_page', perPage ?? 24);
        if (collection) params.set('collection', collection);
        if (date_from) params.set('date_from', date_from);
        if (date_to) params.set('date_to', date_to);
        if (q) params.set('q', q);
        if (sort_by) params.set('sort_by', sort_by);
        if (sort_dir) params.set('sort_dir', sort_dir);

        const res = await fetch(`/api/admin/media?${params.toString()}`, { cache: "no-store" });
        if (res.ok) {
          const payload = await res.json();
          const items = Array.isArray(payload) ? payload : payload.data ?? [];
          if (append) setMedia((prev) => [...prev, ...items]);
          else setMedia(items);

          setPage(payload.meta?.current_page ?? p);
          setLastPage(payload.meta?.last_page ?? 1);
        }
      } finally {
        setLoading(false);
      }
    },
    [collectionFilter, dateFrom, dateTo, search, sortBy, sortDir],
  );

  useEffect(() => {
    loadMedia({ append: false, page: 1 });
  }, [loadMedia]);

  async function handleUpload(files) {
    if (!files?.length) return;
    setUploading(true);
    let uploaded = 0;
    const progresses = {};

    for (const file of Array.from(files)) {
      try {
        await new Promise((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          const fd = new FormData();
          fd.append("file", file);
          xhr.open("POST", "/api/admin/upload", true);
          xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) {
              progresses[file.name] = Math.round((e.loaded / e.total) * 100);
              setUploadProgress({ ...progresses });
            }
          };
          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              uploaded++;
              resolve(true);
            } else {
              const payload = (() => {
                try {
                  return JSON.parse(xhr.responseText);
                } catch {
                  return {};
                }
              })();
              reject(new Error(payload?.message || "Upload gagal."));
            }
          };
          xhr.onerror = () => reject(new Error("Upload gagal."));
          xhr.send(fd);
        });
      } catch (err) {
        toast(err.message || "Upload gagal.");
      }
    }

    await loadMedia({ append: false, page: 1 });
    if (uploaded > 0) toast(`${uploaded} gambar berhasil diupload.`);
    setUploading(false);
    setUploadProgress({});
    if (uploadInputRef.current) uploadInputRef.current.value = "";
  }

  async function handleReplace(file, mediaId) {
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`/api/admin/media/${mediaId}/replace`, { method: "POST", body: fd });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload?.message || "Replace gagal.");
      }
      const payload = await res.json();
      // update media list
      setMedia((prev) => prev.map((m) => (m.id === payload.id ? payload : m)));
      setSelected(payload);
      toast("File berhasil diganti.");
    } catch (err) {
      toast(err.message || "Replace gagal.");
    } finally {
      if (replaceInputRef.current) replaceInputRef.current.value = "";
    }
  }

  async function handleDelete(item) {
    try {
      const name = encodeURIComponent(item.name);
      const res = await fetch(`/api/admin/media/${name}`, { method: "DELETE" });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload?.message || "Hapus gagal.");
      }
      setMedia((prev) => prev.filter((m) => m.name !== item.name));
      setSelectedIds((prev) => prev.filter((id) => id !== item.id));
      if (selected?.path === item.path) setSelected(null);
      toast("Gambar dihapus.");
    } catch (err) {
      toast(err.message || "Hapus gagal.");
    } finally {
      setConfirmDelete(null);
    }
  }

  async function handleBulkDelete() {
    if (!selectedIds.length) return;
    try {
      const res = await fetch(`/api/admin/media/bulk-delete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedIds }),
      });
      if (!res.ok) throw new Error("Hapus bulk gagal.");
      const payload = await res.json();
      setMedia((prev) => prev.filter((m) => !selectedIds.includes(m.id)));
      setSelectedIds([]);
      setSelectionMode(false);
      toast(`${payload.deleted} file dihapus.`);
    } catch (err) {
      toast(err.message || "Hapus bulk gagal.");
    }
  }

  async function saveMetadata(mediaId, meta) {
    try {
      const res = await fetch(`/api/admin/media/${mediaId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(meta),
      });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload?.message || "Simpan metadata gagal.");
      }
      const payload = await res.json();
      setMedia((prev) => prev.map((m) => (m.id === payload.id ? payload : m)));
      setSelected(payload);
      toast("Metadata tersimpan.");
    } catch (err) {
      toast(err.message || "Simpan metadata gagal.");
    }
  }

  function copyUrl(url) {
    const proxied = toProxiedUrl(url);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(proxied).then(() => toast("URL disalin."));
    } else {
      const el = document.createElement("textarea");
      el.value = proxied;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      toast("URL disalin.");
    }
  }

  // Drag & drop
  function onDrop(e) {
    e.preventDefault();
    handleUpload(e.dataTransfer.files);
  }

  const filtered = search
    ? media.filter((m) => (m.path ?? m.name ?? "").toLowerCase().includes(search.toLowerCase()))
    : media;

  return (
    <div className="space-y-4">
      {/* Upload zone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        onClick={() => uploadInputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gray-200 bg-white p-8 text-center transition hover:border-primary"
      >
        <input
          ref={uploadInputRef}
          type="file"
          accept="image/jpeg,image/png,image/jpg,image/gif,image/webp"
          multiple
          className="hidden"
          onChange={(e) => handleUpload(e.target.files)}
        />
        <span className="text-3xl">🖼️</span>
        <p className="font-bold text-gray-700">
          {uploading ? "Mengupload..." : "Klik atau drag gambar ke sini untuk upload"}
        </p>
        <p className="text-xs text-gray-400">JPG, PNG, GIF, WEBP — maks 2MB per file, bisa multiple</p>
      </div>

      {/* Search & count */}
      <div className="flex items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama file..."
          className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-primary"
        />
        <span className="shrink-0 text-sm text-gray-400">{filtered.length} file</span>
        <div className="ml-2 flex items-center gap-2">
          <button type="button" onClick={() => setSelectionMode((s) => !s)} className={`rounded-xl px-3 py-1 text-sm font-bold ${selectionMode ? 'bg-primary text-dark' : 'border border-gray-200 text-gray-600'}`}>
            {selectionMode ? 'Batal Pilih' : 'Pilih'}
          </button>
          {selectionMode && (
            <button type="button" onClick={handleBulkDelete} className="rounded-xl bg-red-500 px-3 py-1 text-sm font-bold text-white">
              Hapus terpilih ({selectedIds.length})
            </button>
          )}
          <button type="button" onClick={() => setViewMode((v) => v === 'grid' ? 'list' : 'grid')} className="rounded-xl border border-gray-200 px-3 py-1 text-sm font-bold">
            {viewMode === 'grid' ? 'List' : 'Grid'}
          </button>
          <div className="ml-2 flex items-center gap-2">
            <select value={collectionFilter} onChange={(e) => { const value = e.target.value; setCollectionFilter(value); loadMedia({ append: false, page: 1, collection: value }); }} className="rounded-xl border border-gray-200 px-3 py-1 text-sm">
              <option value="">Semua koleksi</option>
              {[...new Set(media.map(m => m.collection).filter(Boolean))].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); }} className="rounded-xl border border-gray-200 px-3 py-1 text-sm" />
            <input type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); }} className="rounded-xl border border-gray-200 px-3 py-1 text-sm" />
            <select value={sortBy} onChange={(e) => { const value = e.target.value; setSortBy(value); loadMedia({ append: false, page: 1, sort_by: value }); }} className="rounded-xl border border-gray-200 px-3 py-1 text-sm">
              <option value="created_at">Terbaru</option>
              <option value="file_name">Nama</option>
              <option value="size">Ukuran</option>
            </select>
            <select value={sortDir} onChange={(e) => { const value = e.target.value; setSortDir(value); loadMedia({ append: false, page: 1, sort_dir: value }); }} className="rounded-xl border border-gray-200 px-3 py-1 text-sm">
              <option value="desc">Desc</option>
              <option value="asc">Asc</option>
            </select>
            <button type="button" onClick={() => loadMedia({ append: false, page: 1 })} className="rounded-xl border border-gray-200 px-3 py-1 text-sm">Apply</button>
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <p className="py-12 text-center text-sm text-gray-400">Memuat...</p>
      ) : filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-gray-400">Tidak ada gambar.</p>
      ) : (
        <div>
          <div className={viewMode === "grid" ? "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6" : "flex flex-col gap-2"}>
            {filtered.map((item) => (
              <div key={item.id} className="relative">
                <button
                  type="button"
                  onClick={() => (selectionMode ? (
                    setSelectedIds((prev) => prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id])
                  ) : setSelected(item))}
                  className={`group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:border-primary w-full ${
                    selected?.id === item.id ? "border-primary ring-2 ring-primary/20" : "border-gray-200"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={toProxiedUrl(item.thumb_url ?? item.url)}
                    alt={item.name}
                    className="h-32 w-full object-contain p-2"
                    onError={(e) => {
                      e.currentTarget.src =
                        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Crect width='80' height='80' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%239ca3af' font-size='10'%3Eerror%3C/text%3E%3C/svg%3E";
                    }}
                  />
                  <p className="truncate border-t border-gray-100 px-2 py-1 text-left text-xs text-gray-500 group-hover:text-primary">
                    {item.name}
                  </p>
                </button>

                {selectionMode && (
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(item.id)}
                    onChange={() => setSelectedIds((prev) => prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id])}
                    className="absolute left-2 top-2 z-10 h-4 w-4 rounded border bg-white"
                  />
                )}

                {uploadProgress[item.name] != null && (
                  <div className="absolute left-0 bottom-0 w-full">
                    <div className="h-1 bg-gray-200">
                      <div className="h-1 bg-primary" style={{ width: `${uploadProgress[item.name]}%` }} />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {page < lastPage && (
            <div className="mt-3 text-center">
              <button
                type="button"
                onClick={() => loadMedia({ append: true, page: page + 1 })}
                className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-bold"
              >
                Muat lebih
              </button>
            </div>
          )}
        </div>
      )}

      {/* Detail modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col gap-4 border-b border-gray-200 p-5 md:flex-row md:items-start">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={toProxiedUrl(selected.url)}
                alt={selected.name}
                className="max-h-48 w-full rounded-xl object-contain md:w-48"
              />
              <div className="flex flex-1 flex-col gap-3">
                <p className="break-all text-xl font-bold text-dark">{selected.name}</p>
                <p className="text-sm text-gray-500">
                  {(selected.size / 1024).toFixed(1)} KB
                  {selected.mime_type ? ` · ${selected.mime_type}` : ""}
                  {selected.collection ? ` · ${selected.collection}` : ""}
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-500">Title</label>
                    <input
                      defaultValue={selected?.custom?.title ?? ''}
                      onBlur={(e) => saveMetadata(selected.id, { title: e.target.value })}
                      className="w-full rounded border px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Alt text</label>
                    <input
                      defaultValue={selected?.custom?.alt ?? ''}
                      onBlur={(e) => saveMetadata(selected.id, { alt: e.target.value })}
                      className="w-full rounded border px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Caption</label>
                    <textarea
                      defaultValue={selected?.custom?.caption ?? ''}
                      onBlur={(e) => saveMetadata(selected.id, { caption: e.target.value })}
                      className="w-full rounded border px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2">
                  <code className="flex-1 truncate text-xs text-gray-600">
                    {toProxiedUrl(selected.url)}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyUrl(selected.url)}
                    className="shrink-0 rounded-lg bg-primary px-3 py-1 text-xs font-bold text-dark hover:opacity-80"
                  >
                    Salin
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-bold text-gray-600 hover:border-gray-400"
                  >
                    Tutup
                  </button>
                  <label className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-bold text-gray-600 hover:border-gray-400 cursor-pointer">
                    Ganti file
                    <input
                      ref={replaceInputRef}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => handleReplace(e.target.files?.[0], selected.id)}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(selected)}
                    className="rounded-xl border border-red-200 px-4 py-2 text-sm font-bold text-red-500 hover:bg-red-50"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm delete dialog */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-bold text-dark">Hapus gambar?</p>
            <p className="mt-2 break-all text-sm text-gray-500">{confirmDelete.name}</p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-bold text-gray-600"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleDelete(confirmDelete)}
                className="rounded-xl bg-red-500 px-4 py-2 text-sm font-bold text-white hover:bg-red-600"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
