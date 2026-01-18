import { useState, useEffect } from "react";
import axios from "axios";
import { 
  Globe, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  Minus,
  Shield,
  Flame,
  Users,
  ExternalLink,
  RefreshCw
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const BBVAGeopoliticalPanel = () => {
  const [loading, setLoading] = useState(true);
  const [riskData, setRiskData] = useState(null);
  const [bilateralData, setBilateralData] = useState(null);
  const [conflictsData, setConflictsData] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [riskRes, bilateralRes, conflictsRes] = await Promise.all([
        axios.get(`${API}/bbva/geopolitical-risk`),
        axios.get(`${API}/bbva/bilateral-tensions`),
        axios.get(`${API}/bbva/conflicts-monitor`)
      ]);
      
      setRiskData(riskRes.data);
      setBilateralData(bilateralRes.data);
      setConflictsData(conflictsRes.data);
    } catch (error) {
      console.error("BBVA data fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case "EXTREME": return "bg-red-500";
      case "HIGH": return "bg-orange-500";
      case "NEUTRAL": return "bg-emerald-500";
      case "LOW": return "bg-blue-500";
      default: return "bg-slate-500";
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "EXTREME": return "bg-red-100 text-red-800 border-red-300";
      case "HIGH": return "bg-orange-100 text-orange-800 border-orange-300";
      case "NEUTRAL": return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "LOW": return "bg-blue-100 text-blue-800 border-blue-300";
      default: return "bg-slate-100 text-slate-800";
    }
  };

  const getTrendIcon = (trend) => {
    if (trend === "increasing" || trend === "escalating") {
      return <TrendingUp className="w-4 h-4 text-red-500" />;
    }
    if (trend === "decreasing") {
      return <TrendingDown className="w-4 h-4 text-emerald-500" />;
    }
    return <Minus className="w-4 h-4 text-slate-400" />;
  };

  if (loading) {
    return (
      <Card className="border-slate-200">
        <CardContent className="flex items-center justify-center py-12">
          <RefreshCw className="w-8 h-8 animate-spin text-slate-400" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6" data-testid="bbva-panel">
      {/* Header */}
      <Card className="border-slate-200 bg-gradient-to-r from-blue-50 to-slate-50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 text-white p-2 rounded-lg">
                <Globe className="w-6 h-6" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold">BBVA Research Geopolitical Monitor</CardTitle>
                <CardDescription>
                  Gerçek zamanlı jeopolitik risk endeksleri ve çatışma takibi
                </CardDescription>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={fetchData}>
              <RefreshCw className="w-4 h-4 mr-1" />
              Güncelle
            </Button>
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="risk" className="space-y-4">
        <TabsList className="bg-slate-100">
          <TabsTrigger value="risk">Ülke Riskleri</TabsTrigger>
          <TabsTrigger value="bilateral">İkili Gerilimler</TabsTrigger>
          <TabsTrigger value="conflicts">Aktif Çatışmalar</TabsTrigger>
        </TabsList>

        {/* Country Risk Tab */}
        <TabsContent value="risk" className="space-y-4">
          {riskData && (
            <>
              {/* Regional Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="border-red-200 bg-red-50">
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-red-900">Orta Doğu</span>
                      <Badge className="bg-red-500 text-white">
                        {riskData.regional_summary.middle_east.overall_risk}
                      </Badge>
                    </div>
                    <p className="text-2xl font-bold font-data text-red-700">
                      {riskData.regional_summary.middle_east.avg_geopolitical_risk.toFixed(2)}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {riskData.regional_summary.middle_east.key_drivers.map((driver, i) => (
                        <Badge key={i} variant="outline" className="text-xs border-red-300 text-red-700">
                          {driver}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="border-amber-200 bg-amber-50">
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-amber-900">Avrupa</span>
                      <Badge className="bg-amber-500 text-white">
                        {riskData.regional_summary.europe.overall_risk}
                      </Badge>
                    </div>
                    <p className="text-2xl font-bold font-data text-amber-700">
                      {riskData.regional_summary.europe.avg_geopolitical_risk.toFixed(2)}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {riskData.regional_summary.europe.key_drivers.map((driver, i) => (
                        <Badge key={i} variant="outline" className="text-xs border-amber-300 text-amber-700">
                          {driver}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Country Risk Table */}
              <Card className="border-slate-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold">Ülke Bazlı Jeopolitik Risk Endeksleri</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th className="text-left py-2 px-3 font-medium text-slate-600">Ülke</th>
                          <th className="text-center py-2 px-3 font-medium text-slate-600">Jeopolitik Risk</th>
                          <th className="text-center py-2 px-3 font-medium text-slate-600">Politik Gerilim</th>
                          <th className="text-center py-2 px-3 font-medium text-slate-600">Protestolar</th>
                          <th className="text-center py-2 px-3 font-medium text-slate-600">Çatışmalar</th>
                          <th className="text-center py-2 px-3 font-medium text-slate-600">Durum</th>
                          <th className="text-center py-2 px-3 font-medium text-slate-600">Trend</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(riskData.indices).map(([key, data]) => (
                          <tr key={key} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="py-3 px-3 font-medium">{data.country_tr}</td>
                            <td className="py-3 px-3 text-center">
                              <span className={`font-data font-bold ${data.geopolitical_risk > 2 ? 'text-red-600' : data.geopolitical_risk > 1 ? 'text-orange-600' : 'text-emerald-600'}`}>
                                {data.geopolitical_risk.toFixed(1)}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-center font-data">{data.political_tensions.toFixed(1)}</td>
                            <td className="py-3 px-3 text-center font-data">{data.protests.toFixed(1)}</td>
                            <td className="py-3 px-3 text-center font-data">{data.conflicts.toFixed(1)}</td>
                            <td className="py-3 px-3 text-center">
                              <Badge className={`${getStatusBadge(data.status)} text-xs border`}>
                                {data.status}
                              </Badge>
                            </td>
                            <td className="py-3 px-3 text-center">
                              {getTrendIcon(data.trend)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  {/* Scale Legend */}
                  <div className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap gap-4 text-xs text-slate-600">
                    <span><strong>Ölçek:</strong></span>
                    <span className="text-blue-600">Düşük (x &lt; -1)</span>
                    <span className="text-emerald-600">Nötr (-1 ≤ x ≤ 1)</span>
                    <span className="text-orange-600">Yüksek (1 &lt; x ≤ 3)</span>
                    <span className="text-red-600">Aşırı (x &gt; 3)</span>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Bilateral Tensions Tab */}
        <TabsContent value="bilateral" className="space-y-4">
          {bilateralData && (
            <Card className="border-slate-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">İkili Gerilimler</CardTitle>
                <CardDescription>Kritik ülke ilişkileri ve gerilim seviyeleri</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(bilateralData.data).map(([key, tension]) => (
                    <div 
                      key={key}
                      className={`p-4 rounded-lg border ${
                        tension.status === 'EXTREME' ? 'bg-red-50 border-red-200' :
                        tension.status === 'HIGH' ? 'bg-orange-50 border-orange-200' :
                        'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            {tension.countries.join(" ↔ ")}
                          </span>
                          {getTrendIcon(tension.trend)}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-data text-xl font-bold">
                            {tension.tension_index.toFixed(1)}
                          </span>
                          <Badge className={`${getStatusBadge(tension.status)} border`}>
                            {tension.status}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {tension.key_issues.map((issue, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {issue}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Active Conflicts Tab */}
        <TabsContent value="conflicts" className="space-y-4">
          {conflictsData && (
            <>
              {/* Active Conflicts */}
              <Card className="border-slate-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Flame className="w-5 h-5 text-red-500" />
                    Aktif Çatışmalar
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {conflictsData.active_conflicts.map((conflict, i) => (
                      <div 
                        key={i}
                        className={`p-4 rounded-lg border ${
                          conflict.status === 'EXTREME' ? 'bg-red-50 border-red-200' : 'bg-orange-50 border-orange-200'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-slate-900">{conflict.name_tr}</h4>
                            <p className="text-sm text-slate-500">{conflict.region}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-data text-2xl font-bold text-red-600">{conflict.intensity.toFixed(1)}</p>
                            <Badge className={`${getStatusBadge(conflict.status)} border`}>
                              {conflict.status}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                          <div>
                            <span className="text-slate-500">Kayıp Trendi:</span>
                            <p className="font-medium capitalize">{conflict.casualties_trend.replace('_', ' ')}</p>
                          </div>
                          <div>
                            <span className="text-slate-500">Ekonomik Etki:</span>
                            <p className="font-medium capitalize">{conflict.economic_impact.replace('_', ' ')}</p>
                          </div>
                          <div>
                            <span className="text-slate-500">Tırmanma Riski:</span>
                            <p className={`font-medium ${conflict.risk_of_escalation === 'VERY_HIGH' || conflict.risk_of_escalation === 'HIGH' ? 'text-red-600' : ''}`}>
                              {conflict.risk_of_escalation.replace('_', ' ')}
                            </p>
                          </div>
                          <div>
                            <span className="text-slate-500">Uluslararası Aktörler:</span>
                            <p className="font-medium">{conflict.international_involvement.join(', ')}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Potential Flashpoints */}
              <Card className="border-amber-200 bg-amber-50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                    Potansiyel Kriz Noktaları
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {conflictsData.potential_flashpoints.map((flashpoint, i) => (
                    <div key={i} className="p-4 bg-white rounded-lg border border-amber-200">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-slate-900">{flashpoint.name_tr}</h4>
                        <Badge className="bg-amber-500 text-white">
                          Olasılık: %{flashpoint.probability}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div>
                          <span className="text-sm text-slate-500">Tetikleyici Koşullar:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {flashpoint.trigger_conditions.map((cond, j) => (
                              <Badge key={j} variant="outline" className="text-xs border-amber-300">
                                {cond}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="text-sm text-slate-500">Potansiyel Etki:</span>
                          <p className="text-sm font-medium text-red-700">{flashpoint.potential_impact}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>

      {/* Source Link */}
      <div className="text-center">
        <a 
          href="https://bigdata.bbvaresearch.com/en/geopolitics/geopolitics-economics/geopolitical-risk/countries/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline"
        >
          BBVA Research Geopolitical Monitor <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};

export default BBVAGeopoliticalPanel;
