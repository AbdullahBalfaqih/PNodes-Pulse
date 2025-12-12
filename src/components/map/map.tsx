"use client";

import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import type { PNode } from '@/lib/types';
import type { PNodeMetrics } from '@/lib/pnodeHealth';

type CombinedNode = PNode & Partial<PNodeMetrics>;

// Function to get color based on health score
const getHealthColor = (score: number | undefined) => {
    if (score === undefined) return 'hsl(var(--muted-foreground))'; // Default color for unknown health
    if (score > 85) return "hsl(var(--chart-2))"; // Green
    if (score > 60) return "hsl(var(--chart-1))"; // Yellow
    return "hsl(var(--destructive))"; // Red
}

// Create a reusable function for icons
const createStatusIcon = (healthScore: number | undefined) => {
    const color = getHealthColor(healthScore);
    const pulseAnimation = healthScore !== undefined && healthScore <= 60 
        ? `animation: pulse 1.5s infinite;`
        : '';
        
    return L.divIcon({
        html: `
        <style>
            @keyframes pulse {
                0% { box-shadow: 0 0 0 0 ${color}; }
                70% { box-shadow: 0 0 0 10px rgba(255, 183, 0, 0); }
                100% { box-shadow: 0 0 0 0 rgba(255, 183, 0, 0); }
            }
        </style>
        <div style="
            width: 16px;
            height: 16px;
            background-color: ${color};
            border-radius: 50%;
            border: 2px solid white;
            box-shadow: 0 0 8px ${color};
            ${pulseAnimation}
        "></div>`,
        className: 'status-marker-icon',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
        popupAnchor: [0, -8],
    });
};


interface MapProps {
    nodes: CombinedNode[];
}

export function Map({ nodes }: MapProps) {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<L.Map | null>(null);
    const markersRef = useRef<L.LayerGroup>(new L.LayerGroup());

    useEffect(() => {
        // Initialize map only once
        if (mapRef.current && !mapInstanceRef.current) {
            const map = L.map(mapRef.current, {
                center: [20, 0],
                zoom: 2.5,
                scrollWheelZoom: true,
                attributionControl: false, 
            });

            L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
                subdomains: 'abcd',
                maxZoom: 20,
            }).addTo(map);
            
            L.control.attribution({ position: 'bottomleft' }).addTo(map);

            markersRef.current.addTo(map);
            mapInstanceRef.current = map;
        }

        // Cleanup on component unmount
        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, []);

    useEffect(() => {
        // Update markers whenever nodes data changes
        const markers = markersRef.current;
        if (!mapInstanceRef.current || !markers) return;

        markers.clearLayers();
        
        nodes.forEach(node => {
            if (node.geo?.latitude && node.geo?.longitude) {
                const marker = L.marker([node.geo.latitude, node.geo.longitude], {
                    icon: createStatusIcon(node.healthScore),
                });

                const popupContent = `
                    <div class="map-tooltip">
                        <p class="map-tooltip-title">${node.name}</p>
                        <div class="map-tooltip-grid">
                            <div><p class="map-tooltip-label">Region</p><p class="map-tooltip-value">${node.geo?.city || 'N/A'}, ${node.geo?.country_name}</p></div>
                            <div><p class="map-tooltip-label">Version</p><p class="map-tooltip-value">${node.version || 'N/A'}</p></div>
                            <div><p class="map-tooltip-label">Latency</p><p class="map-tooltip-value">${node.latencyMs ? `${Math.round(node.latencyMs)} ms` : 'N/A'}</p></div>
                            <div><p class="map-tooltip-label">Health</p><p class="map-tooltip-value">${node.healthScore ?? 'N/A'}</p></div>
                        </div>
                    </div>
                `;

                marker.bindPopup(popupContent, {
                    className: 'map-popup' // A class for custom styling
                });
                markers.addLayer(marker);
            }
        });
    }, [nodes]);
    
    // Add global style for the popups once
    useEffect(()=> {
         const style = document.createElement('style');
        style.innerHTML = `
          .map-popup .leaflet-popup-content-wrapper {
            background: hsl(var(--card));
            color: hsl(var(--card-foreground));
            border-radius: var(--radius);
            border: 1px solid hsl(var(--border));
            box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
          }
          .map-popup .leaflet-popup-tip {
             background: hsl(var(--card));
          }
           .map-popup .leaflet-popup-content {
            margin: 0;
            padding: 0;
            font-size: 13px;
          }
          .leaflet-control-attribution {
             background: rgba(0,0,0,0.7) !important;
             color: #bbb !important;
          }
           .leaflet-control-attribution a {
             color: #8ac5ff !important;
           }

          .map-tooltip {
            font-family: var(--font-sans);
            padding: 0.75rem;
          }
          .map-tooltip-title {
            font-weight: 700;
            font-size: 1rem;
            margin-bottom: 0.75rem;
            padding-bottom: 0.5rem;
            border-bottom: 1px solid hsl(var(--border));
          }
          .map-tooltip-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 0.75rem;
          }
          .map-tooltip-label {
            font-size: 0.7rem;
            color: hsl(var(--muted-foreground));
            text-transform: uppercase;
            margin-bottom: 0.1rem;
          }
          .map-tooltip-value {
            font-weight: 500;
            font-size: 0.85rem;
            margin: 0;
          }
        `;
        document.head.appendChild(style);

        return () => {
            document.head.removeChild(style);
        }
    }, [])

    return <div ref={mapRef} style={{ height: '100%', width: '100%', backgroundColor: '#18181b' }} />;
}
