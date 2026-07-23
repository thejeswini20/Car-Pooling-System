import React, { useEffect, useRef } from 'react';

export default function MapContainer({ rides }) {
  const mapRef = useRef(null);
  const userMarkerRef = useRef(null);
  const routingControlsRef = useRef([]);

  useEffect(() => {
    // Access global L loaded from CDN
    const L = window.L;
    if (!L) {
      console.error('Leaflet library not found on window object.');
      return;
    }

    // Custom marker icon for User current location
    const defaultIcon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;

          // Initialize Map
          if (!mapRef.current) {
            mapRef.current = L.map('map').setView([lat, lon], 13);

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
              attribution: '&copy; OpenStreetMap contributors'
            }).addTo(mapRef.current);

            // Add user location marker
            userMarkerRef.current = L.marker([lat, lon], { icon: defaultIcon })
              .addTo(mapRef.current)
              .bindPopup('You are here')
              .openPopup();
          } else {
            mapRef.current.setView([lat, lon], 13);
            if (userMarkerRef.current) {
              userMarkerRef.current.setLatLng([lat, lon]);
            }
          }
        },
        () => {
          // Fallback coordinate if geolocation fails
          const fallbackLat = 12.9716; // Bengaluru center fallback
          const fallbackLon = 77.5946;
          if (!mapRef.current) {
            mapRef.current = L.map('map').setView([fallbackLat, fallbackLon], 12);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
              attribution: '&copy; OpenStreetMap contributors'
            }).addTo(mapRef.current);
          }
        }
      );
    }
  }, []);

  // Update routes on map when rides list changes
  useEffect(() => {
    const L = window.L;
    if (!L || !mapRef.current) return;

    // Clear previous routes
    routingControlsRef.current.forEach((control) => {
      try {
        mapRef.current.removeControl(control);
      } catch (err) {
        console.error('Error removing route control:', err);
      }
    });
    routingControlsRef.current = [];

    // Plot a route for each active ride
    rides.forEach((ride) => {
      try {
        const control = L.Routing.control({
          waypoints: [
            L.latLng(ride.startLat, ride.startLon),
            L.latLng(ride.endLat, ride.endLon)
          ],
          routeWhileDragging: false,
          show: false, // Hide the text directions list
          lineOptions: {
            styles: [{ color: '#3498db', opacity: 0.7, weight: 6 }]
          },
          // Custom marker styling for start/end of rides
          createMarker: function(i, wp) {
            const label = i === 0 ? `Start: ${ride.driverName}` : `End: ${ride.driverName}`;
            return L.marker(wp.latLng).bindPopup(label);
          }
        }).addTo(mapRef.current);

        routingControlsRef.current.push(control);
      } catch (err) {
        console.error('Error drawing route for ride:', ride, err);
      }
    });
  }, [rides]);

  return (
    <div className="map-container">
      <div id="map"></div>
    </div>
  );
}
