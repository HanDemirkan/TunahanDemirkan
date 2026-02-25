import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Custom marker icons
const createCustomIcon = (color) => {
  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="
        width: 24px;
        height: 24px;
        background-color: ${color};
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
      "></div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  });
};

const startIcon = createCustomIcon("#22C55E"); // Green
const endIcon = createCustomIcon("#EF4444"); // Red
const stopIcon = createCustomIcon("#0EA5E9"); // Blue

// Component to fit bounds
function FitBounds({ bounds }) {
  const map = useMap();

  useEffect(() => {
    if (bounds && bounds.length > 0) {
      map.fitBounds(bounds, { padding: [30, 30] });
    }
  }, [map, bounds]);

  return null;
}

export default function LeafletMap({
  polylineGo,
  polylineReturn,
  stopsGo,
  stopsReturn,
  routeCode,
}) {
  // Calculate bounds from all points
  const bounds = useMemo(() => {
    const allPoints = [
      ...(polylineGo || []),
      ...(polylineReturn || []),
    ];
    
    if (allPoints.length === 0) return null;
    
    return allPoints;
  }, [polylineGo, polylineReturn]);

  // Default center (Balıkesir)
  const defaultCenter = [39.65, 27.89];

  return (
    <div className="btt-map-container h-[500px]" data-testid="leaflet-map">
      <MapContainer
        center={defaultCenter}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={true}
      >
        {/* CartoDB Voyager Tiles - Clean, muted style */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        {/* Fit to bounds */}
        {bounds && <FitBounds bounds={bounds} />}

        {/* Go Route Polyline - Blue */}
        {polylineGo && polylineGo.length > 0 && (
          <Polyline
            positions={polylineGo}
            pathOptions={{
              color: "#0EA5E9",
              weight: 5,
              opacity: 0.8,
              lineCap: "round",
              lineJoin: "round",
            }}
          />
        )}

        {/* Return Route Polyline - Red */}
        {polylineReturn && polylineReturn.length > 0 && (
          <Polyline
            positions={polylineReturn}
            pathOptions={{
              color: "#EF4444",
              weight: 5,
              opacity: 0.8,
              lineCap: "round",
              lineJoin: "round",
              dashArray: "10, 10",
            }}
          />
        )}

        {/* Go Route Stops */}
        {stopsGo && stopsGo.map((stop, index) => {
          const isFirst = index === 0;
          const isLast = index === stopsGo.length - 1;
          
          // Only show first, last, and key stops to avoid clutter
          if (!isFirst && !isLast && index % 2 !== 0) return null;

          return (
            <Marker
              key={`go-${stop.id}-${index}`}
              position={[stop.lat, stop.lon]}
              icon={isFirst ? startIcon : isLast ? endIcon : stopIcon}
            >
              <Popup>
                <div className="text-sm">
                  <div className="font-semibold text-slate-800">{stop.name}</div>
                  <div className="text-xs text-slate-500 mt-1">
                    {isFirst ? "Başlangıç" : isLast ? "Son Durak" : `Durak ${index + 1}`}
                  </div>
                  <div className="text-xs text-blue-600 mt-1">
                    Gidiş Yönü
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Return Route - Only show first and last to differentiate */}
        {stopsReturn && stopsReturn.length > 0 && (
          <>
            <Marker
              key="return-first"
              position={[stopsReturn[0].lat, stopsReturn[0].lon]}
              icon={startIcon}
            >
              <Popup>
                <div className="text-sm">
                  <div className="font-semibold text-slate-800">{stopsReturn[0].name}</div>
                  <div className="text-xs text-red-600 mt-1">Dönüş Başlangıç</div>
                </div>
              </Popup>
            </Marker>
          </>
        )}
      </MapContainer>
    </div>
  );
}
