import React, { useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import useStore from '../../store/useStore'
import CustomerModal from './CustomerModal'

// Fix Leaflet default icon issue in Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const STATUS_CONFIG = {
  not_home:        { color: '#6B7280', emoji: '🏠', label: 'Not Home' },
  not_interested:  { color: '#EF4444', emoji: '🚫', label: 'Not Interested' },
  follow_up:       { color: '#F59E0B', emoji: '🔔', label: 'Follow Up' },
  quoted:          { color: '#3B82F6', emoji: '📋', label: 'Quoted' },
  closed:          { color: '#10B981', emoji: '✅', label: 'Closed / Won' },
}

function createIcon(status) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.not_home
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="38" viewBox="0 0 30 38">
      <path d="M15 0C6.716 0 0 6.716 0 15c0 8.284 15 23 15 23S30 23.284 30 15C30 6.716 23.284 0 15 0z"
        fill="${cfg.color}" stroke="white" stroke-width="2"/>
      <circle cx="15" cy="14" r="7" fill="white" opacity="0.9"/>
      <text x="15" y="18" text-anchor="middle" font-size="10" font-family="Arial">${cfg.emoji}</text>
    </svg>`
  return L.divIcon({
    html: svg,
    className: '',
    iconSize: [30, 38],
    iconAnchor: [15, 38],
    popupAnchor: [0, -40],
  })
}

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng)
    },
  })
  return null
}

export default function MapView() {
  const customers = useStore((s) => s.customers)
  const [modalState, setModalState] = useState({ open: false, customer: null, latlng: null })
  const [mapCenter, setMapCenter] = useState([39.5, -98.35])
  const [zoom, setZoom] = useState(5)

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        setMapCenter([pos.coords.latitude, pos.coords.longitude])
        setZoom(14)
      },
      () => {}
    )
  }, [])

  const handleMapClick = (latlng) => {
    setModalState({ open: true, customer: null, latlng })
  }

  const handleMarkerClick = (customer) => {
    setModalState({ open: true, customer, latlng: { lat: customer.lat, lng: customer.lng } })
  }

  const handleClose = () => setModalState({ open: false, customer: null, latlng: null })

  return (
    <div className="h-full relative">
      <MapContainer center={mapCenter} zoom={zoom} className="h-full w-full" key={mapCenter.join(',')}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler onMapClick={handleMapClick} />
        {customers.map((c) => (
          <Marker
            key={c.id}
            position={[c.lat, c.lng]}
            icon={createIcon(c.status)}
            eventHandlers={{ click: () => handleMarkerClick(c) }}
          >
            <Popup>
              <div className="text-sm min-w-[140px]">
                <div className="font-semibold">{c.name || 'Unnamed'}</div>
                <div className="text-gray-500 text-xs">{c.address || 'No address'}</div>
                <div className="mt-1">
                  <span
                    className="inline-block px-1.5 py-0.5 rounded text-xs text-white"
                    style={{ background: STATUS_CONFIG[c.status]?.color }}
                  >
                    {STATUS_CONFIG[c.status]?.label}
                  </span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Map instructions overlay */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 text-sm text-slate-600 shadow-lg pointer-events-none z-[400]">
        Click anywhere on the map to add a contact
      </div>

      {modalState.open && (
        <CustomerModal
          customer={modalState.customer}
          latlng={modalState.latlng}
          onClose={handleClose}
        />
      )}
    </div>
  )
}
