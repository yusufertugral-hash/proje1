import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Calculator, TrendingDown, TrendingUp, AlertTriangle, DollarSign, BarChart3, Globe, Building2 } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const EconomicSimulator = ({ scenarios }) => {
  const [oilPriceChange, setOilPriceChange] = useState(10);
  const [selectedScenario, setSelectedScenario] = useState("passive");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleCalculate = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/economic-impact`, {
        oil_price_change: oilPriceChange,
        scenario: selectedScenario
      });
      setResult(response.data);
    } catch (error) {
      console.error("Error calculating impact:", error);
      toast.error("Hesaplama yapılırken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const getScenarioLabel = (id) => {
    const scenario = scenarios.find(s => s.id === id);
    return scenario?.name_tr || id;
  };

  const getImpactColor = (value, isNegative = true) => {
    const absValue = Math.abs(value);
    if (isNegative) {
      if (absValue < 1) return "text-emerald-600";
      if (absValue < 3) return "text-amber-600";
      return "text-red-600";
    } else {
      if (value < 20) return "text-emerald-600";
      if (value < 40) return "text-amber-600";
      return "text-red-600";
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" data-testid="economic-simulator">
      {/* Input Panel */}
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            Ekonomik Etki Simülatörü
          </CardTitle>
          <CardDescription>
            Petrol fiyat değişimi ve senaryo seçerek ekonomik etkiyi hesaplayın
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Oil Price Change Slider */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-slate-700">
                Petrol Fiyat Artışı
              </label>
              <span className="font-data text-lg font-bold text-slate-900">
                +${oilPriceChange}
              </span>
            </div>
            <Slider
              value={[oilPriceChange]}
              onValueChange={(value) => setOilPriceChange(value[0])}
              max={100}
              min={0}
              step={5}
              className="w-full"
              data-testid="oil-slider"
            />
            <div className="flex justify-between text-xs text-slate-500">
              <span>$0</span>
              <span>$25</span>
              <span>$50</span>
              <span>$75</span>
              <span>$100</span>
            </div>
          </div>

          {/* Scenario Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">
              Senaryo
            </label>
            <Select value={selectedScenario} onValueChange={setSelectedScenario}>
              <SelectTrigger className="w-full" data-testid="scenario-select">
                <SelectValue placeholder="Senaryo seçin" />
              </SelectTrigger>
              <SelectContent>
                {scenarios.map((scenario) => (
                  <SelectItem key={scenario.id} value={scenario.id}>
                    <div className="flex items-center gap-2">
                      <span>{scenario.name_tr}</span>
                      <Badge variant="outline" className="text-xs">
                        {scenario.probability}%
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Calculate Button */}
          <Button 
            onClick={handleCalculate} 
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800"
            data-testid="calculate-btn"
          >
            {loading ? (
              <>
                <span className="animate-spin mr-2">⟳</span>
                Hesaplanıyor...
              </>
            ) : (
              <>
                <Calculator className="w-4 h-4 mr-2" />
                Etkiyi Hesapla
              </>
            )}
          </Button>

          {/* Scenario Info */}
          {selectedScenario && (
            <div className="bg-slate-50 rounded-md p-4 border border-slate-200">
              <h4 className="font-semibold text-slate-900 mb-2">
                {getScenarioLabel(selectedScenario)}
              </h4>
              <p className="text-sm text-slate-600">
                {scenarios.find(s => s.id === selectedScenario)?.description}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results Panel */}
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-lg font-bold">Hesaplama Sonuçları</CardTitle>
          <CardDescription>
            Seçilen parametrelere göre tahmini ekonomik etkiler
          </CardDescription>
        </CardHeader>
        <CardContent>
          {result ? (
            <div className="space-y-4" data-testid="simulation-results">
              {/* Global Impact */}
              <div className="bg-slate-50 rounded-md p-4 border border-slate-200">
                <div className="flex items-center gap-2 mb-3">
                  <Globe className="w-5 h-5 text-slate-500" />
                  <h4 className="font-semibold text-slate-900">Küresel Etki</h4>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Küresel GSYİH Etkisi</span>
                  <span className={`font-data text-xl font-bold ${getImpactColor(result.global_gdp_impact)}`}>
                    {result.global_gdp_impact > 0 ? '+' : ''}{result.global_gdp_impact}%
                  </span>
                </div>
              </div>

              {/* Turkey Impacts */}
              <div className="bg-slate-50 rounded-md p-4 border border-slate-200">
                <div className="flex items-center gap-2 mb-3">
                  <Building2 className="w-5 h-5 text-slate-500" />
                  <h4 className="font-semibold text-slate-900">Türkiye Etkileri</h4>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between py-2 border-b border-slate-200">
                    <span className="text-sm text-slate-600">Enflasyon Artışı</span>
                    <span className={`font-data font-semibold ${getImpactColor(result.turkey_inflation_impact)}`}>
                      +{result.turkey_inflation_impact} puan
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-slate-200">
                    <span className="text-sm text-slate-600">Cari Açık Etkisi</span>
                    <span className={`font-data font-semibold ${getImpactColor(result.turkey_current_account_impact)}`}>
                      {result.turkey_current_account_impact}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-slate-200">
                    <span className="text-sm text-slate-600">TL Değer Kaybı</span>
                    <span className={`font-data font-semibold ${getImpactColor(result.try_depreciation)}`}>
                      -{result.try_depreciation}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-slate-600">BIST 100 Etkisi</span>
                    <span className={`font-data font-semibold ${getImpactColor(result.bist_impact)}`}>
                      {result.bist_impact}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Hormuz Risk */}
              <div className={`rounded-md p-4 border ${
                result.hormuz_disruption_probability > 40 
                  ? 'bg-red-50 border-red-200' 
                  : result.hormuz_disruption_probability > 20 
                    ? 'bg-amber-50 border-amber-200' 
                    : 'bg-emerald-50 border-emerald-200'
              }`}>
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className={`w-5 h-5 ${
                    result.hormuz_disruption_probability > 40 ? 'text-red-500' :
                    result.hormuz_disruption_probability > 20 ? 'text-amber-500' : 'text-emerald-500'
                  }`} />
                  <h4 className="font-semibold text-slate-900">Hürmüz Boğazı Riski</h4>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Aksama Olasılığı</span>
                  <span className={`font-data text-2xl font-bold ${
                    result.hormuz_disruption_probability > 40 ? 'text-red-600' :
                    result.hormuz_disruption_probability > 20 ? 'text-amber-600' : 'text-emerald-600'
                  }`}>
                    {result.hormuz_disruption_probability}%
                  </span>
                </div>
                <div className="mt-3">
                  <div className="probability-bar h-3">
                    <div 
                      className={`probability-bar-fill ${
                        result.hormuz_disruption_probability > 40 ? 'bg-red-500' :
                        result.hormuz_disruption_probability > 20 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${result.hormuz_disruption_probability}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Warning Note */}
              <div className="text-xs text-slate-500 italic">
                * Hesaplamalar tahmini değerlerdir ve gerçek piyasa koşullarını tam olarak yansıtmayabilir.
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="text-sm">
                Sonuçları görmek için parametreleri ayarlayın ve "Etkiyi Hesapla" butonuna tıklayın
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default EconomicSimulator;
