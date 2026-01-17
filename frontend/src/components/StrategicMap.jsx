import { useState } from "react";
import { 
  ComposableMap, 
  Geographies, 
  Geography, 
  Marker, 
  Line,
  ZoomableGroup 
} from "react-simple-maps";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Badge } from "./ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { MapPin, Target, Building2, Anchor, Info, AlertTriangle } from "lucide-react";

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

export const StrategicMap = ({ locations, distanceInfo }) => {
  const [selectedLocation, setSelectedLocation] = useState(null);

  const getMarkerColor = (type, riskLevel) => {
    if (type === "base") return "#3b82f6";
    if (type === "target") return "#dc2626";
    if (type === "strategic") return "#f59e0b";
    return "#64748b";
  };

  const getMarkerIcon = (type) => {
    switch (type) {
      case "base": return <Building2 className="w-4 h-4" />;
      case "target": return <Target className="w-4 h-4" />;
      case "strategic": return <Anchor className="w-4 h-4" />;
      default: return <MapPin className="w-4 h-4" />;
    }
  };

  const getRiskBadgeColor = (level) => {
    switch (level) {
      case "LOW": return "bg-emerald-100 text-emerald-800";
      case "MEDIUM": return "bg-amber-100 text-amber-800";
      case "HIGH": return "bg-orange-100 text-orange-800";
      case "CRITICAL": return "bg-red-100 text-red-800";
      default: return "bg-slate-100 text-slate-800";
    }
  };

  // Cyprus coordinates (center point)
  const cyprusCenter = [33.4299, 35.1264];
  // Iran coordinates (center point)
  const iranCenter = [53.6880, 32.4279];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" data-testid="strategic-map">
      {/* Map */}
      <Card className="lg:col-span-2 border-slate-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-bold">Stratejik Harita</CardTitle>
          <CardDescription>Kıbrıs Üsleri ve İran Hedefleri</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="map-container h-[500px] bg-slate-50 rounded-lg overflow-hidden">
            <ComposableMap
              projection="geoMercator"
              projectionConfig={{
                center: [43, 32],
                scale: 800
              }}
            >
              <ZoomableGroup>
                <Geographies geography={geoUrl}>
                  {({ geographies }) =>
                    geographies.map((geo) => (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        fill="#e2e8f0"
                        stroke="#cbd5e1"
                        strokeWidth={0.5}
                        style={{
                          default: { outline: 'none' },
                          hover: { fill: '#cbd5e1', outline: 'none' },
                          pressed: { outline: 'none' }
                        }}
                      />
                    ))
                  }
                </Geographies>

                {/* Connection Lines */}
                {locations.filter(l => l.type === 'base').map(base => (
                  locations.filter(l => l.type === 'target').map(target => (
                    <Line
                      key={`${base.id}-${target.id}`}
                      from={[base.longitude, base.latitude]}
                      to={[target.longitude, target.latitude]}
                      stroke="#dc2626"
                      strokeWidth={1}
                      strokeDasharray="4 4"
                      strokeOpacity={0.5}
                    />
                  ))
                ))}

                {/* Missile Range Circle (simplified as markers at range boundary) */}
                <Marker coordinates={iranCenter}>
                  <circle r={60} fill="#dc2626" fillOpacity={0.05} stroke="#dc2626" strokeWidth={1} strokeDasharray="5 5" />
                </Marker>

                {/* Location Markers */}
                {locations.map((location) => (
                  <Marker 
                    key={location.id} 
                    coordinates={[location.longitude, location.latitude]}
                    onClick={() => setSelectedLocation(location)}
                  >
                    <g transform="translate(-8, -8)" className="cursor-pointer">
                      {/* Pulse animation for critical locations */}
                      {location.risk_level === "CRITICAL" && (
                        <circle 
                          cx="8" 
                          cy="8" 
                          r="12" 
                          fill={getMarkerColor(location.type, location.risk_level)}
                          fillOpacity={0.3}
                          className="pulse-ring"
                        />
                      )}
                      <circle 
                        cx="8" 
                        cy="8" 
                        r="8" 
                        fill={getMarkerColor(location.type, location.risk_level)}
                        stroke="#fff"
                        strokeWidth={2}
                      />
                      <circle cx="8" cy="8" r="3" fill="#fff" />
                    </g>
                    <text
                      textAnchor="middle"
                      y={20}
                      style={{ 
                        fontFamily: 'Chivo, sans-serif', 
                        fontSize: '10px', 
                        fill: '#0f172a',
                        fontWeight: 600
                      }}
                    >
                      {location.name_tr}
                    </text>
                  </Marker>
                ))}
              </ZoomableGroup>
            </ComposableMap>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-slate-200">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-xs text-slate-600">İngiliz Üssü</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span className="text-xs text-slate-600">İran Hedefi</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="text-xs text-slate-600">Stratejik Nokta</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 border-t-2 border-dashed border-red-400" />
              <span className="text-xs text-slate-600">Operasyon Hattı</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Location Details & Distance Info */}
      <div className="space-y-6">
        {/* Selected Location */}
        <Card className="border-slate-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-bold">Konum Detayı</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedLocation ? (
              <div className="space-y-4" data-testid="location-detail">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900">{selectedLocation.name_tr}</h4>
                    <p className="text-sm text-slate-500">{selectedLocation.name}</p>
                  </div>
                  {selectedLocation.risk_level && (
                    <Badge className={getRiskBadgeColor(selectedLocation.risk_level)}>
                      {selectedLocation.risk_level}
                    </Badge>
                  )}
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span className="font-data text-slate-600">
                      {selectedLocation.latitude.toFixed(4)}°N, {selectedLocation.longitude.toFixed(4)}°E
                    </span>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {selectedLocation.description}
                </p>
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400">
                <MapPin className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Detay görmek için haritadan bir konum seçin</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Distance Information */}
        {distanceInfo && (
          <Card className="border-slate-200" data-testid="distance-info">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-bold">Mesafe Bilgileri</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-sm text-slate-600">Akrotiri → Tahran</span>
                  <span className="font-data font-semibold">{distanceInfo.akrotiri_to_tehran_km.toLocaleString()} km</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-sm text-slate-600">Akrotiri → İsfahan</span>
                  <span className="font-data font-semibold">{distanceInfo.akrotiri_to_isfahan_km.toLocaleString()} km</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-sm text-slate-600">İran Füze Menzili</span>
                  <span className="font-data font-semibold text-red-600">{distanceInfo.missile_range_iran_km.toLocaleString()} km</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-sm text-slate-600">F-35 Muharebe Yarıçapı</span>
                  <span className="font-data font-semibold">{distanceInfo.f35_combat_radius_km.toLocaleString()} km</span>
                </div>
              </div>

              {/* Warning */}
              <div className="bg-amber-50 border border-amber-200 rounded-md p-3 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-amber-800">
                  {distanceInfo.notes.iran_missile_range}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Location List */}
        <Card className="border-slate-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-bold">Konumlar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {locations.map((loc) => (
                <button
                  key={loc.id}
                  onClick={() => setSelectedLocation(loc)}
                  className={`w-full text-left p-3 rounded-md border transition-colors ${
                    selectedLocation?.id === loc.id 
                      ? 'border-slate-400 bg-slate-50' 
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                  data-testid={`location-btn-${loc.id}`}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white"
                      style={{ backgroundColor: getMarkerColor(loc.type, loc.risk_level) }}
                    >
                      {getMarkerIcon(loc.type)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">{loc.name_tr}</p>
                      <p className="text-xs text-slate-500">{loc.type}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StrategicMap;
