import { MapContainer, TileLayer, Marker, Popup, CircleMarker} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import Papa from "papaparse";
import { useEffect, useState } from "react";

function formatDate(dateString) {
  const date = new Date(dateString);

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function getMarkerPosition(event, index, events) {
  const latitude = Number(event.Latitude);
  const longitude = Number(event.Longitude);

  const sameLocation = events.filter(
    (otherEvent) =>
      Number(otherEvent.Latitude) === latitude &&
      Number(otherEvent.Longitude) === longitude
  );

  if (sameLocation.length === 1) {
    return [latitude, longitude];
  }

  const positionInGroup = sameLocation.findIndex(
    (otherEvent) => otherEvent === event
  );

  const angle =
    (positionInGroup / sameLocation.length) * 2 * Math.PI;

  const offset = 0.3;

  return [
    latitude + Math.sin(angle) * offset,
    longitude + Math.cos(angle) * offset,
  ];
}

const CHAPTER_COLORS = [
  "#E63946", // Red
  "#457B9D", // Blue
  "#2A9D8F", // Teal
  "#F4A261", // Orange
  "#8E6CBB", // Purple
  "#588157", // Green
  "#E76F51", // Coral
  "#D4A017", // Gold
  "#6D597A", // Mauve
  "#277DA1", // Deep blue
];

const CHAPTERS = [
  { name: "The Green Cause Team", color: "#38761d", url: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQqm2DHvvIdm6G7CkPTPa7pTVe-AD4TSzzbaSg7R_GYewAtNPFf1j4Hz3KJqehhytUouDu3_3RidPJ9/pub?gid=1780869706&single=true&output=csv"},
  { name: "Uganda Team", color: "#cfe2f3", url: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQqm2DHvvIdm6G7CkPTPa7pTVe-AD4TSzzbaSg7R_GYewAtNPFf1j4Hz3KJqehhytUouDu3_3RidPJ9/pub?gid=211544386&single=true&output=csv"}
  
];

function getPinIcon(color) {
  return L.divIcon({
    className: "",
    html: `<svg width="28" height="40" viewBox="0 0 28 40">
      <path d="M14 1C6.8 1 1 6.8 1 14c0 9.5 13 25 13 25s13-15.5 13-25C27 6.8 21.2 1 14 1z"
        fill="${color}" stroke="white" stroke-width="2"/>
      <circle cx="14" cy="14" r="5" fill="white"/>
    </svg>`,
    iconSize: [28, 40],
    iconAnchor: [14, 39],
    popupAnchor: [0, -36],
  });
}

export default function Map() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    Promise.all(
      CHAPTERS.map(async (chapter, i) => {
        const response = await fetch(chapter.url);
        if (!response.ok) throw new Error(`Could not load ${chapter.name}`);
        const { data } = Papa.parse(await response.text(), {
          header: true,
          skipEmptyLines: true,
        });
        return data.map((event) => ({
          ...event,
          Chapter: chapter.name,
          color: chapter.color,
        }));
      })
    )
    .then((results) => setEvents(results.flat()))
    .catch((error) => console.error("Error loading events:", error));
  }, []);

  return (
    <MapContainer
      center={[40, -75]}
      zoom={4}
      style={{ height: "500px", width: "100%" }}
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {events.map((event, index) => {
        const latitude = Number(event.Latitude);
        const longitude = Number(event.Longitude);

        if (!event.Latitude || !event.Longitude) {
          return null;
        }

        return (
          <Marker
            key={`${event["Event Name"]}-${index}`}
            position={getMarkerPosition(event, index, events)}
            icon={getPinIcon(event.color)}

          >
            <Popup>
              <div style={{ width: "300px" }}>
                <h3 style={{fontSize: "20px", fontWeight: "bold", marginBottom: "10px",}} >
                  {event["Event Name"]}
                </h3>

                <p>
                  <strong>Date:</strong> {formatDate(event.Date)}
                </p>

                <p>
                  <strong>Location:</strong> {event["Event Location"]}
                </p>

                <p>
                  <strong>Attendees:</strong> {event["# of Attendees"]}
                </p>

                <p style={{marginTop: "12px", marginBottom: "6px", fontWeight: "bold"}}>
                  Summary
                </p>

                <p style={{ textAlign: "justify" }}>
                  {event.Activities}
                </p>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}