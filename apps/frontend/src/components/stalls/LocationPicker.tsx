"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { Search, Navigation, MapPin, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

// Dynamic import of Leaflet map to ensure 100% SSR compatibility in Next.js
const LocationMap = dynamic(() => import("./LocationMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-64 bg-paper-dark/30 border border-paper-line rounded flex flex-col items-center justify-center gap-2 font-mono text-xs text-ink-muted">
      <Loader2 className="w-5 h-5 animate-spin text-oxblood" />
      <span>Loading interactive map...</span>
    </div>
  ),
});

export interface LocationData {
  address: string;
  city: string;
  country: string;
  coordinates: [number, number]; // [longitude, latitude]
}

interface LocationPickerProps {
  initialData?: Partial<LocationData>;
  onChange: (data: LocationData) => void;
}

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  address?: {
    road?: string;
    house_number?: string;
    suburb?: string;
    neighbourhood?: string;
    city?: string;
    town?: string;
    village?: string;
    county?: string;
    state?: string;
    country?: string;
  };
}

export function LocationPicker({ initialData, onChange }: LocationPickerProps) {
  const [address, setAddress] = useState(initialData?.address || "");
  const [city, setCity] = useState(initialData?.city || "");
  const [country, setCountry] = useState(initialData?.country || "");
  
  // Coordinates are [lng, lat]
  const [lng, setLng] = useState<number>(initialData?.coordinates?.[0] || 0);
  const [lat, setLat] = useState<number>(initialData?.coordinates?.[1] || 0);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<NominatimResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocatingUser, setIsLocatingUser] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Sync to parent whenever values change
  const notifyChange = (newLat: number, newLng: number, newAddr: string, newCity: string, newCountry: string) => {
    onChange({
      address: newAddr,
      city: newCity,
      country: newCountry,
      coordinates: [newLng, newLat],
    });
  };

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle Search Input with debounce
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (!val.trim() || val.trim().length < 3) {
      setSearchResults([]);
      setShowDropdown(false);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          val.trim()
        )}&limit=5&addressdetails=1`;
        const res = await fetch(url, {
          headers: {
            "Accept-Language": "en",
          },
        });
        if (res.ok) {
          const data: NominatimResult[] = await res.json();
          setSearchResults(data);
          setShowDropdown(true);
        }
      } catch (err) {
        console.error("Nominatim search error:", err);
      } finally {
        setIsSearching(false);
      }
    }, 400);
  };

  // Helper to extract city/country/street cleanly from Nominatim address object
  const extractAddressDetails = (result: NominatimResult) => {
    const addr = result.address || {};
    const street = [addr.house_number, addr.road || addr.suburb || addr.neighbourhood]
      .filter(Boolean)
      .join(" ");
    const foundCity = addr.city || addr.town || addr.village || addr.county || "";
    const foundCountry = addr.country || "";

    return {
      streetAddress: street || result.display_name.split(",")[0] || "",
      city: foundCity,
      country: foundCountry,
    };
  };

  // Select a search result
  const handleSelectResult = (result: NominatimResult) => {
    const newLat = parseFloat(result.lat);
    const newLng = parseFloat(result.lon);
    const { streetAddress, city: resolvedCity, country: resolvedCountry } = extractAddressDetails(result);

    setLat(newLat);
    setLng(newLng);
    setAddress(streetAddress);
    setCity(resolvedCity);
    setCountry(resolvedCountry);
    setSearchQuery("");
    setShowDropdown(false);
    setStatusMessage(`Selected: ${streetAddress || resolvedCity || "Location pinned"}`);

    notifyChange(newLat, newLng, streetAddress, resolvedCity, resolvedCountry);
  };

  // Reverse geocode when pin is placed directly on map
  const reverseGeocode = async (newLat: number, newLng: number) => {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${newLat}&lon=${newLng}&addressdetails=1`;
      const res = await fetch(url, {
        headers: { "Accept-Language": "en" },
      });
      if (res.ok) {
        const data: NominatimResult = await res.json();
        const { streetAddress, city: resolvedCity, country: resolvedCountry } = extractAddressDetails(data);
        
        const finalAddr = streetAddress || address;
        const finalCity = resolvedCity || city;
        const finalCountry = resolvedCountry || country;

        setAddress(finalAddr);
        setCity(finalCity);
        setCountry(finalCountry);
        setStatusMessage(`Pinned: ${finalAddr || finalCity || "Location set"}`);

        notifyChange(newLat, newLng, finalAddr, finalCity, finalCountry);
      } else {
        notifyChange(newLat, newLng, address, city, country);
      }
    } catch {
      notifyChange(newLat, newLng, address, city, country);
    }
  };

  // Map click handler
  const handleMapLocationSelect = (newLat: number, newLng: number) => {
    setLat(newLat);
    setLng(newLng);
    reverseGeocode(newLat, newLng);
  };

  // GPS Locate Me button
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocatingUser(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;
        setLat(userLat);
        setLng(userLng);
        reverseGeocode(userLat, userLng);
        setIsLocatingUser(false);
      },
      (error) => {
        console.warn("Geolocation failed:", error.message);
        toast.error("Unable to retrieve your location. Please type your street or click on the map.");
        setIsLocatingUser(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const hasCoordinates = lat !== 0 && lng !== 0;

  return (
    <div className="space-y-4">
      {/* Search & GPS Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        
        {/* Autocomplete Search Input */}
        <div className="relative flex-1" ref={dropdownRef}>
          <div className="relative">
            <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search by street name, landmark, or district..."
              className="w-full bg-paper border border-paper-line rounded pl-9 pr-8 py-2 text-sm font-body text-ink placeholder:text-ink-muted focus:outline-none focus:border-oxblood/60 transition-colors"
            />
            {isSearching && (
              <Loader2 className="w-4 h-4 text-oxblood animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {showDropdown && searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-paper-card border border-paper-line rounded-md shadow-lg z-[500] max-h-56 overflow-y-auto">
              {searchResults.map((item) => (
                <button
                  key={item.place_id}
                  type="button"
                  onClick={() => handleSelectResult(item)}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-paper-dark/30 border-b border-paper-line/40 last:border-0 transition-colors flex items-start gap-2.5 text-xs font-body text-ink"
                >
                  <MapPin className="w-3.5 h-3.5 text-oxblood shrink-0 mt-0.5" />
                  <span className="line-clamp-2">{item.display_name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* GPS Locate Me Button */}
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={isLocatingUser}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded bg-paper hover:bg-paper-dark border border-paper-line text-ink font-mono text-xs uppercase tracking-wider font-bold transition-colors shrink-0 disabled:opacity-60"
          title="Use GPS to pinpoint exact current location"
        >
          {isLocatingUser ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-oxblood" />
          ) : (
            <Navigation className="w-3.5 h-3.5 text-oxblood" />
          )}
          <span>{isLocatingUser ? "Locating..." : "Use My Location"}</span>
        </button>
      </div>

      {/* Interactive Map Canvas (260px tall) */}
      <div className="h-64 w-full">
        <LocationMap
          lat={lat}
          lng={lng}
          onLocationSelect={handleMapLocationSelect}
        />
      </div>

      {/* Auto-detected Status Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-1.5">
          {hasCoordinates ? (
            <span className="inline-flex items-center gap-1 text-moss-dark bg-moss/10 px-2 py-0.5 rounded border border-moss/20">
              <CheckCircle2 className="w-3 h-3 text-moss" />
              <span>Exact Coordinates Verified: [{lat.toFixed(4)}, {lng.toFixed(4)}]</span>
            </span>
          ) : (
            <span className="text-oxblood bg-oxblood/10 px-2 py-0.5 rounded border border-oxblood/20">
              ⚠️ Please pick a location on map or search above
            </span>
          )}
        </div>

        {statusMessage && (
          <span className="text-ink-muted text-[11px] truncate max-w-xs italic">
            {statusMessage}
          </span>
        )}
      </div>

      {/* Editable Address Details Form Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1">
            Street Address / Specific Location *
          </label>
          <input
            type="text"
            value={address}
            required
            onChange={(e) => {
              setAddress(e.target.value);
              notifyChange(lat, lng, e.target.value, city, country);
            }}
            placeholder="e.g. 42 Main Street, near Central Library entrance"
            className="w-full bg-paper border border-paper-line rounded px-3 py-2 text-sm font-body text-ink focus:outline-none focus:border-oxblood/50"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1">
            City *
          </label>
          <input
            type="text"
            value={city}
            required
            onChange={(e) => {
              setCity(e.target.value);
              notifyChange(lat, lng, address, e.target.value, country);
            }}
            placeholder="e.g. New York"
            className="w-full bg-paper border border-paper-line rounded px-3 py-2 text-sm font-body text-ink focus:outline-none focus:border-oxblood/50"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1">
            Country *
          </label>
          <input
            type="text"
            value={country}
            required
            onChange={(e) => {
              setCountry(e.target.value);
              notifyChange(lat, lng, address, city, e.target.value);
            }}
            placeholder="e.g. United States"
            className="w-full bg-paper border border-paper-line rounded px-3 py-2 text-sm font-body text-ink focus:outline-none focus:border-oxblood/50"
          />
        </div>
      </div>
    </div>
  );
}
