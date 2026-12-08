import { useEffect } from 'react';
import { AttributionControl, GeoJSON, MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import world from 'world-atlas/countries-110m.json';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Offline country outlines: the map stays usable even if tile servers are unreachable.
const topo = world as unknown as Topology<{ countries: GeometryCollection }>;
const countries = feature(topo, topo.objects.countries);

const pinIcon = L.divIcon({
  className: 'map-pin',
  html: `<svg width="40" height="48" viewBox="0 0 40 48" aria-hidden="true"><path d="M20 47c-1.2 0-15-17.2-15-27a15 15 0 1 1 30 0c0 9.8-13.8 27-15 27z" fill="#0E1B33"/><circle cx="20" cy="20" r="6.5" fill="#2BB3A8"/></svg>`,
  iconSize: [40, 48],
  iconAnchor: [20, 46],
});

function ClickCatcher({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function FlyTo({ lat, lng, zoom }: { lat: number | null; lng: number | null; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    if (lat != null && lng != null) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const z = Math.max(map.getZoom(), zoom);
      if (reduce) map.setView([lat, lng], z);
      else map.flyTo([lat, lng], z, { duration: 0.8 });
    }
  }, [lat, lng, zoom, map]);
  return null;
}

export default function MapPicker({
  lat,
  lng,
  onPick,
}: {
  lat: number | null;
  lng: number | null;
  onPick: (lat: number, lng: number) => void;
}) {
  return (
    <MapContainer
      center={lat != null && lng != null ? [lat, lng] : [8, 20]}
      zoom={lat != null ? 9 : 1}
      minZoom={1}
      worldCopyJump
      className="map"
      attributionControl={false}
      zoomControl
    >
      <GeoJSON
        data={countries}
        interactive={false}
        style={{ color: '#9fb0cc', weight: 0.8, fillColor: '#e7ecf2', fillOpacity: 1 }}
      />
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        subdomains="abcd"
      />
      <AttributionControl prefix='<a href="https://leafletjs.com">Leaflet</a>' />
      <ClickCatcher onPick={onPick} />
      <FlyTo lat={lat} lng={lng} zoom={9} />
      {lat != null && lng != null && (
        <Marker
          position={[lat, lng]}
          icon={pinIcon}
          draggable
          eventHandlers={{
            dragend: (e) => {
              const p = (e.target as L.Marker).getLatLng();
              onPick(p.lat, p.lng);
            },
          }}
          keyboard
          title="Selected location"
        />
      )}
    </MapContainer>
  );
}
