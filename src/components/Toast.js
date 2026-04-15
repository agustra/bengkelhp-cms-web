"use client";

import { useState, useCallback, useEffect } from "react";

let toastFn = null;

export function toast(message, type = "success") {
  if (!message) return;
  if (toastFn) toastFn(message, type);
}

export default function ToastProvider() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      3500,
    );
  }, []);

  useEffect(() => {
    toastFn = addToast;
    return () => {
      toastFn = null;
    };
  }, [addToast]);

  return (
    <div className="fixed bottom-6 right-6 z-[99999] flex flex-col gap-3">
      {toasts.map(({ id, message, type }) => (
        <div
          key={id}
          className={`px-5 py-3 rounded-xl shadow-xl font-semibold text-sm flex items-center gap-3 animate-fade-in border ${
            type === "success"
              ? "bg-green-50 text-green-800 border-green-200"
              : type === "error"
                ? "bg-red-50 text-red-800 border-red-200"
                : "bg-yellow-50 text-yellow-800 border-yellow-200"
          }`}
        >
          <span>{type === "success" ? "✓" : type === "error" ? "✕" : "⚠"}</span>
          {message}
        </div>
      ))}
    </div>
  );
}
