import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin } from "lucide-react";

// Fix default Leaflet marker icon paths in Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

export default function LocationPickerMap({ latitude, longitude, onChange }) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const [resolvedAddress, setResolvedAddress] = useState("");

  const reverseGeocode = async (lat, lng) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data?.display_name) {
        setResolvedAddress(data.display_name);
      }
    } catch {
      // Optional reverse geocoding; fail silently
    }
  };

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const lat = Number(latitude) || 12.9716;
    const lng = Number(longitude) || 77.5946;

    const map = L.map(mapContainerRef.current).setView([lat, lng], 14);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    const marker = L.marker([lat, lng], { draggable: true }).addTo(map);

    marker.on("dragend", () => {
      const pos = marker.getLatLng();
      onChange({
        latitude: pos.lat.toFixed(6),
        longitude: pos.lng.toFixed(6),
      });
      reverseGeocode(pos.lat, pos.lng);
    });

    map.on("click", (e) => {
      marker.setLatLng(e.latlng);
      onChange({
        latitude: e.latlng.lat.toFixed(6),
        longitude: e.latlng.lng.toFixed(6),
      });
      reverseGeocode(e.latlng.lat, e.latlng.lng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Sync marker when lat/lng inputs change externally (e.g. Edit mode load)
  useEffect(() => {
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (
      mapRef.current &&
      markerRef.current &&
      !Number.isNaN(lat) &&
      !Number.isNaN(lng)
    ) {
      markerRef.current.setLatLng([lat, lng]);
      mapRef.current.setView([lat, lng]);
    }
  }, [latitude, longitude]);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      const lat = pos.coords.latitude.toFixed(6);
      const lng = pos.coords.longitude.toFixed(6);
      onChange({ latitude: lat, longitude: lng });
      reverseGeocode(lat, lng);
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-(--muted-text)">
          Click on the map or drag the marker to set exact location
        </span>
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          className="inline-flex items-center gap-1 text-xs font-medium text-(--primary-color) hover:underline"
        >
          <MapPin size={12} />
          Use my location
        </button>
      </div>

      <div
        ref={mapContainerRef}
        className="h-64 w-full rounded-lg border border-(--border-color) z-0"
      />

      {resolvedAddress && (
        <p className="text-xs text-(--muted-text) truncate">
          Selected: {resolvedAddress}
        </p>
      )}
    </div>
  );
}
