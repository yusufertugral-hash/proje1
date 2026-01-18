import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Globe, 
  AlertTriangle,
  DollarSign,
  BarChart3,
  RefreshCw,
  Map,
  Calculator,
  FileText,
  Clock,
  Brain
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Badge } from "../components/ui/badge";
import { Skeleton } from "../components/ui/skeleton";
import { Separator } from "../components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../components/ui/tooltip";
import KPICard from "../components/KPICard";
import ScenarioCard from "../components/ScenarioCard";
import PriceChart from "../components/PriceChart";
import StrategicMap from "../components/StrategicMap";
import EconomicSimulator from "../components/EconomicSimulator";
import ArticleSummary from "../components/ArticleSummary";
import OperationSignals from "../components/OperationSignals";
import { MacroIndicatorsPanel, AlertLevelPanel } from "../components/MacroIndicators";
import AIAnalysisPanel from "../components/AIAnalysisPanel";
import BBVAGeopoliticalPanel from "../components/BBVAGeopoliticalPanel";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  
  // Market data states
  const [oilData, setOilData] = useState(null);
  const [vixData, setVixData] = useState(null);
  const [exchangeRates, setExchangeRates] = useState(null);
  const [bistData, setBistData] = useState(null);
  
  // Scenario data
  const [scenarios, setScenarios] = useState([]);
  
  // Historical data
  const [historicalOil, setHistoricalOil] = useState(null);
  const [historicalVix, setHistoricalVix] = useState(null);
  
  // Map data
  const [mapLocations, setMapLocations] = useState([]);
  const [distanceInfo, setDistanceInfo] = useState(null);
  
  // Article summary
  const [articleSummary, setArticleSummary] = useState(null);
  
  // Macro indicators
  const [macroData, setMacroData] = useState(null);
  const [alertLevel, setAlertLevel] = useState(null);

  const fetchAllData = useCallback(async () => {
    try {
      const [
        oilRes,
        vixRes,
        fxRes,
        bistRes,
        scenariosRes,
        histOilRes,
        histVixRes,
        locationsRes,
        distanceRes,
        articleRes,
        macroRes,
        alertRes
      ] = await Promise.all([
        axios.get(`${API}/market/oil`),
        axios.get(`${API}/market/vix`),
        axios.get(`${API}/market/exchange-rates`),
        axios.get(`${API}/market/bist100`),
        axios.get(`${API}/scenarios`),
        axios.get(`${API}/historical/oil?period=1M`),
        axios.get(`${API}/historical/vix?period=1M`),
        axios.get(`${API}/map/locations`),
        axios.get(`${API}/map/distance`),
        axios.get(`${API}/article/summary`),
        axios.get(`${API}/market/macro`),
        axios.get(`${API}/alert-level`)
      ]);
      
      setOilData(oilRes.data);
      setVixData(vixRes.data);
      setExchangeRates(fxRes.data);
      setBistData(bistRes.data);
      setScenarios(scenariosRes.data);
      setHistoricalOil(histOilRes.data);
      setHistoricalVix(histVixRes.data);
      setMapLocations(locationsRes.data);
      setDistanceInfo(distanceRes.data);
      setArticleSummary(articleRes.data);
      setMacroData(macroRes.data);
      setAlertLevel(alertRes.data);
      setLastUpdated(new Date());
      
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Veri yüklenirken hata oluştu");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
    
    // Auto-refresh every 60 seconds
    const interval = setInterval(() => {
      fetchAllData();
    }, 60000);
    
    return () => clearInterval(interval);
  }, [fetchAllData]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAllData();
    toast.success("Veriler güncellendi");
  };

  const getVixStatusColor = (status) => {
    switch (status) {
      case "LOW": return "bg-emerald-100 text-emerald-800";
      case "MODERATE": return "bg-blue-100 text-blue-800";
      case "HIGH": return "bg-amber-100 text-amber-800";
      case "EXTREME": return "bg-red-100 text-red-800";
      default: return "bg-slate-100 text-slate-800";
    }
  };

  const getVixStatusText = (status) => {
    switch (status) {
      case "LOW": return "Düşük";
      case "MODERATE": return "Normal";
      case "HIGH": return "Yüksek";
      case "EXTREME": return "Aşırı";
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white p-6 md:p-8">
        <div className="max-w-[1600px] mx-auto space-y-6">
          <Skeleton className="h-12 w-96" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-white noise-overlay" data-testid="dashboard">
        {/* Header */}
        <header className="dashboard-header px-6 md:px-8 py-4">
          <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
                Jeopolitik Kriz Paneli
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                İran-Kıbrıs Müdahale Senaryosu Analizi
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              {lastUpdated && (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Clock className="w-4 h-4" />
                  <span className="font-data">
                    {lastUpdated.toLocaleTimeString('tr-TR')}
                  </span>
                </div>
              )}
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleRefresh}
                disabled={refreshing}
                data-testid="refresh-btn"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                Yenile
              </Button>
            </div>
          </div>
        </header>

        {/* Alert Banner */}
        {vixData && vixData.status === "HIGH" && (
          <div className="px-6 md:px-8 py-3 bg-amber-50 border-b border-amber-200">
            <div className="max-w-[1600px] mx-auto flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <span className="text-amber-800 text-sm font-medium">
                Volatilite Uyarısı: VIX endeksi yüksek seviyelerde. Piyasalarda artan belirsizlik mevcut.
              </span>
            </div>
          </div>
        )}

        <main className="px-6 md:px-8 py-6">
          <div className="max-w-[1600px] mx-auto space-y-6">
            
            {/* KPI Cards Grid */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 fade-in" data-testid="kpi-section">
              {/* Brent Oil */}
              {oilData && (
                <KPICard
                  title="Brent Petrol"
                  value={`$${oilData.brent.price.toFixed(2)}`}
                  change={oilData.brent.change}
                  changePercent={oilData.brent.change_percent}
                  icon={<Activity className="w-5 h-5" />}
                  subtitle="USD/Varil"
                  testId="kpi-brent"
                />
              )}
              
              {/* VIX */}
              {vixData && (
                <KPICard
                  title="VIX Endeksi"
                  value={vixData.value.toFixed(2)}
                  change={vixData.change}
                  changePercent={vixData.change_percent}
                  icon={<BarChart3 className="w-5 h-5" />}
                  subtitle={
                    <Badge className={`${getVixStatusColor(vixData.status)} text-xs`}>
                      {getVixStatusText(vixData.status)}
                    </Badge>
                  }
                  testId="kpi-vix"
                />
              )}
              
              {/* USD/TRY */}
              {exchangeRates && (
                <KPICard
                  title="USD/TRY"
                  value={exchangeRates.USD_TRY.rate.toFixed(4)}
                  change={exchangeRates.USD_TRY.change}
                  changePercent={exchangeRates.USD_TRY.change_percent}
                  icon={<DollarSign className="w-5 h-5" />}
                  subtitle="Döviz Kuru"
                  testId="kpi-usdtry"
                />
              )}
              
              {/* BIST 100 */}
              {bistData && (
                <KPICard
                  title="BIST 100"
                  value={bistData.value.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}
                  change={bistData.change}
                  changePercent={bistData.change_percent}
                  icon={<TrendingUp className="w-5 h-5" />}
                  subtitle="Borsa İstanbul"
                  testId="kpi-bist"
                />
              )}
            </section>

            {/* Main Content Tabs */}
            <Tabs defaultValue="ai" className="space-y-6">
              <TabsList className="bg-slate-100 p-1">
                <TabsTrigger value="ai" className="data-[state=active]:bg-white" data-testid="tab-ai">
                  <Brain className="w-4 h-4 mr-2" />
                  AI Analiz
                </TabsTrigger>
                <TabsTrigger value="overview" className="data-[state=active]:bg-white" data-testid="tab-overview">
                  <Globe className="w-4 h-4 mr-2" />
                  Genel Bakış
                </TabsTrigger>
                <TabsTrigger value="scenarios" className="data-[state=active]:bg-white" data-testid="tab-scenarios">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Senaryolar
                </TabsTrigger>
                <TabsTrigger value="map" className="data-[state=active]:bg-white" data-testid="tab-map">
                  <Map className="w-4 h-4 mr-2" />
                  Stratejik Harita
                </TabsTrigger>
                <TabsTrigger value="simulator" className="data-[state=active]:bg-white" data-testid="tab-simulator">
                  <Calculator className="w-4 h-4 mr-2" />
                  Simülasyon
                </TabsTrigger>
                <TabsTrigger value="article" className="data-[state=active]:bg-white" data-testid="tab-article">
                  <FileText className="w-4 h-4 mr-2" />
                  Makale
                </TabsTrigger>
                <TabsTrigger value="bbva" className="data-[state=active]:bg-white" data-testid="tab-bbva">
                  <Globe className="w-4 h-4 mr-2" />
                  BBVA Monitor
                </TabsTrigger>
              </TabsList>

              {/* AI Analysis Tab */}
              <TabsContent value="ai" className="space-y-6">
                <AIAnalysisPanel />
              </TabsContent>

              {/* Overview Tab */}
              <TabsContent value="overview" className="space-y-6">
                {/* Alert Level Panel - En Üstte */}
                <AlertLevelPanel alertData={alertLevel} />

                {/* Operation Signals - Ana Gösterge Paneli */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <OperationSignals 
                    oilData={oilData}
                    vixData={vixData}
                    exchangeRates={exchangeRates}
                    bistData={bistData}
                  />
                  <MacroIndicatorsPanel macroData={macroData} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Oil Price Chart */}
                  {historicalOil && (
                    <Card className="border-slate-200" data-testid="chart-oil">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg font-bold">Petrol Fiyatı (Brent)</CardTitle>
                        <CardDescription>Son 30 günlük trend</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <PriceChart 
                          data={historicalOil.data} 
                          color="#0f172a"
                          yAxisLabel="USD"
                        />
                      </CardContent>
                    </Card>
                  )}
                  
                  {/* VIX Chart */}
                  {historicalVix && (
                    <Card className="border-slate-200" data-testid="chart-vix">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg font-bold">VIX Endeksi</CardTitle>
                        <CardDescription>Volatilite trendi</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <PriceChart 
                          data={historicalVix.data} 
                          color="#dc2626"
                          yAxisLabel="Index"
                          referenceLines={[
                            { y: 20, label: "Uyarı", color: "#f59e0b" },
                            { y: 30, label: "Yüksek Risk", color: "#dc2626" }
                          ]}
                        />
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Quick Scenario Overview */}
                <Card className="border-slate-200">
                  <CardHeader>
                    <CardTitle className="text-lg font-bold">Senaryo Olasılıkları</CardTitle>
                    <CardDescription>Mevcut duruma göre senaryo dağılımı</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {scenarios.map((scenario) => (
                        <div key={scenario.id} className="space-y-2" data-testid={`scenario-quick-${scenario.id}`}>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-slate-700">{scenario.name_tr}</span>
                            <span className="font-data text-sm font-semibold">{scenario.probability}%</span>
                          </div>
                          <div className="probability-bar">
                            <div 
                              className={`probability-bar-fill ${
                                scenario.impact_level === 'LOW' ? 'bg-emerald-500' :
                                scenario.impact_level === 'MEDIUM' ? 'bg-amber-500' :
                                scenario.impact_level === 'HIGH' ? 'bg-orange-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${scenario.probability}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Exchange Rates Table */}
                {exchangeRates && (
                  <Card className="border-slate-200" data-testid="exchange-rates-table">
                    <CardHeader>
                      <CardTitle className="text-lg font-bold">Döviz Kurları</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Parite</th>
                            <th>Kur</th>
                            <th>Değişim</th>
                            <th>%</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="font-medium">USD/TRY</td>
                            <td className="font-data">{exchangeRates.USD_TRY.rate.toFixed(4)}</td>
                            <td className={`font-data ${exchangeRates.USD_TRY.change >= 0 ? 'text-trend-down' : 'text-trend-up'}`}>
                              {exchangeRates.USD_TRY.change >= 0 ? '+' : ''}{exchangeRates.USD_TRY.change.toFixed(4)}
                            </td>
                            <td className={`font-data ${exchangeRates.USD_TRY.change_percent >= 0 ? 'text-trend-down' : 'text-trend-up'}`}>
                              {exchangeRates.USD_TRY.change_percent >= 0 ? '+' : ''}{exchangeRates.USD_TRY.change_percent.toFixed(2)}%
                            </td>
                          </tr>
                          <tr>
                            <td className="font-medium">USD/IRR</td>
                            <td className="font-data">{exchangeRates.USD_IRR.rate.toLocaleString('tr-TR')}</td>
                            <td className={`font-data ${exchangeRates.USD_IRR.change >= 0 ? 'text-trend-down' : 'text-trend-up'}`}>
                              {exchangeRates.USD_IRR.change >= 0 ? '+' : ''}{exchangeRates.USD_IRR.change.toLocaleString('tr-TR')}
                            </td>
                            <td className={`font-data ${exchangeRates.USD_IRR.change_percent >= 0 ? 'text-trend-down' : 'text-trend-up'}`}>
                              {exchangeRates.USD_IRR.change_percent >= 0 ? '+' : ''}{exchangeRates.USD_IRR.change_percent.toFixed(2)}%
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              {/* Scenarios Tab */}
              <TabsContent value="scenarios" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {scenarios.map((scenario, index) => (
                    <ScenarioCard 
                      key={scenario.id} 
                      scenario={scenario} 
                      index={index}
                    />
                  ))}
                </div>
              </TabsContent>

              {/* Map Tab */}
              <TabsContent value="map" className="space-y-6">
                <StrategicMap 
                  locations={mapLocations}
                  distanceInfo={distanceInfo}
                />
              </TabsContent>

              {/* Simulator Tab */}
              <TabsContent value="simulator" className="space-y-6">
                <EconomicSimulator scenarios={scenarios} />
              </TabsContent>

              {/* Article Tab */}
              <TabsContent value="article" className="space-y-6">
                {articleSummary && <ArticleSummary summary={articleSummary} />}
              </TabsContent>

              {/* BBVA Geopolitical Monitor Tab */}
              <TabsContent value="bbva" className="space-y-6">
                <BBVAGeopoliticalPanel />
              </TabsContent>
            </Tabs>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-200 px-6 md:px-8 py-6 mt-12">
          <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500">
            <p>
              Veriler gösterge amaçlıdır. Yatırım tavsiyesi değildir.
            </p>
            <p className="font-data">
              Son güncelleme: {lastUpdated?.toLocaleString('tr-TR')}
            </p>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}
