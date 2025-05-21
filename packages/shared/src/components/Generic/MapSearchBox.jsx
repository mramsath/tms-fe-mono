import React, { useState, useRef, useEffect } from "react";
import { useMap } from "react-leaflet";

const MapSearchBox = ({ handleLocationSelect, query, setQuery }) => {
  // const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef();
  const map = useMap();

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (query.length > 2) {
        fetchSuggestions(query);
      } else {
        setSuggestions([]);
      }
    }, 300); // debounce

    return () => clearTimeout(timeout);
  }, [query]);

  const fetchSuggestions = async (searchTerm) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchTerm)}`);
      const data = await res.json();
      setSuggestions(data);
      setShowSuggestions(true);
    } catch (err) {
      console.error("Error fetching suggestions:", err);
    }
  };

  const handleSuggestionClick = (place) => {
    const lat = parseFloat(place.lat);
    const lon = parseFloat(place.lon);
    setQuery(place.display_name);
    setSuggestions([]);
    setShowSuggestions(false);
    map.setView([lat, lon], 14);
    handleLocationSelect({ lat, lng: lon });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (suggestions.length > 0) {
      handleSuggestionClick(suggestions[0]);
    }
  };

  return (
    <div
      className="search-box"
      style={{
        position: "absolute",
        top: 10,
        left: 50,
        zIndex: 1000,
        background: "#fff",
        padding: "6px",
        borderRadius: "6px",
        boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
        width: "320px",
      }}
    >
      <form onSubmit={handleSearch}>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search location"
          style={{
            padding: "6px 10px",
            borderRadius: "4px",
            border: "1px solid #ccc",
            width: "100%",
            boxSizing: "border-box",
          }}
          onFocus={() => setShowSuggestions(true)}
        />
      </form>

      {showSuggestions && suggestions.length > 0 && (
        <ul
          style={{
            listStyle: "none",
            margin: 0,
            padding: "4px 0",
            maxHeight: "150px",
            overflowY: "auto",
            border: "1px solid #ccc",
            borderTop: "none",
            borderRadius: "0 0 4px 4px",
            background: "#fff",
          }}
        >
          {suggestions.map((place, index) => (
            <li
              key={index}
              onClick={() => handleSuggestionClick(place)}
              style={{
                padding: "6px 10px",
                cursor: "pointer",
                borderBottom: "1px solid #eee",
              }}
              onMouseDown={(e) => e.preventDefault()} // to avoid input blur
            >
              {place.display_name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default MapSearchBox;
