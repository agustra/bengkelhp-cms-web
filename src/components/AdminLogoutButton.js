"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);

    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
      });
    } finally {
      router.push("/login");
      router.refresh();
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="rounded-full border border-gray-300 px-4 py-2 text-sm font-bold text-dark transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? "Keluar..." : "Logout"}
    </button>
  );
}
