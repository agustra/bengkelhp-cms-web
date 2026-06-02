"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export default function LeafletMap({ lat, lng, popupText, mapsUrl, height = 300 }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (!lat || !lng || !containerRef.current || mapRef.current) return;

    import("leaflet").then((L) => {
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(containerRef.current).setView([lat, lng], 14);

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a target="_blank" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      const marker = L.marker([lat, lng]).addTo(map);
      if (popupText) {
        marker.bindPopup(`<div style="text-align:center">${popupText}</div>`).openPopup();
      }
      if (mapsUrl) {
        marker.on("click", () => window.open(mapsUrl, "_blank"));
      }

      mapRef.current = map;
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [lat, lng, popupText, mapsUrl]);

  return <div ref={containerRef} style={{ height, width: "100%" }} />;
}
