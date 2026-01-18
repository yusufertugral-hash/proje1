import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  Brain,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Zap,
  RefreshCw,
  Settings,
  Bell,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Target,
  Activity,
  Shield
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Slider } from "./ui/slider";
import { Progress } from "./ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import { Separator } from "./ui/separator";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const AIAnalysisPanel = () => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [dynamicScenarios, setDynamicScenarios] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  
  // Custom thresholds
  const [thresholds, setThresholds] = useState({
    oil_warning: 65,
    oil_danger: 80,
    oil_critical: 100,
    vix_warning: 18,
    vix_danger: 25,
    vix_critical: 35
  });

  const fetchAnalysis = async () => {
    setLoading(true);
    try {
      const [analysisRes, scenariosRes] = await Promise.all([
        axios.post(`${API}/ai/analyze`, { include_news: true }),
        axios.get(`${API}/ai/dynamic-scenarios`)
      ]);
      
      setAnalysis(analysisRes.data);
      setDynamicScenarios(scenariosRes.data);
      
      // Show early warning toast
      if (analysisRes.data.early_warning) {
        toast.warning(analysisRes.data.warning_message, {
          duration: 10000,
          important: true
        });
      }
      
    } catch (error) {
      console.error("AI analysis error:", error);
      toast.error("AI analizi yapılırken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalysis();
  }, []);

  useEffect(() => {
    let interval;
    if (autoRefresh) {
      interval = setInterval(fetchAnalysis, 60000); // Auto-refresh every minute
      toast.info("Otomatik güncelleme aktif (60 saniye)");
    }
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const getRiskColor = (level) => {
    switch (level) {
      case "KIRMIZI_ALARM": return "bg-red-600";
      case "KRITIK": return "bg-orange-500";
      case "YUKSEK": return "bg-amber-500";
      case "ARTMIS": return "bg-yellow-500";
      default: return "bg-emerald-500";
    }
  };

  const getRiskLabel = (level) => {
    switch (level) {
      case "KIRMIZI_ALARM": return "KIRMIZI ALARM";
      case "KRITIK": return "KRİTİK";
      case "YUKSEK": return "YÜKSEK";
      case "ARTMIS": return "ARTMIŞ";
      default: return "NORMAL";
    }
  };

  const getScoreColor = (score) => {
    if (score >= 70) return "text-red-600";
    if (score >= 50) return "text-orange-500";
    if (score >= 30) return "text-amber-500";
    return "text-emerald-600";
  };

  if (loading && !analysis) {
    return (
      <Card className="border-slate-200">
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <Brain className="w-12 h-12 mx-auto mb-4 text-slate-300 animate-pulse" />
            <p className="text-slate-500">AI analizi yapılıyor...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6" data-testid="ai-analysis-panel">
      {/* Main Score Card */}
      {analysis && (
        <Card className={`border-2 ${analysis.early_warning ? 'border-red-500 bg-red-50' : 'border-slate-200'}`}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`${getRiskColor(analysis.risk_level)} text-white p-3 rounded-xl`}>
                  <Brain className="w-6 h-6" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold flex items-center gap-2">
                    AI Operasyon Analizi
                    <Sparkles className="w-4 h-4 text-amber-500" />
                  </CardTitle>
                  <CardDescription>
                    GPT-4 destekli gerçek zamanlı risk değerlendirmesi
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className={autoRefresh ? 'bg-emerald-50 border-emerald-500' : ''}
                >
                  <Bell className={`w-4 h-4 mr-1 ${autoRefresh ? 'text-emerald-600' : ''}`} />
                  {autoRefresh ? 'Aktif' : 'Oto'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={fetchAnalysis}
                  disabled={loading}
                >
                  <RefreshCw className={`w-4 h-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
                  Analiz
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Score Display */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Main Score */}
              <div className="col-span-1 md:col-span-2">
                <div className="flex items-end gap-4 mb-4">
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Operasyon Olasılık Skoru</p>
                    <p className={`font-data text-6xl font-bold ${getScoreColor(analysis.operation_score)}`}>
                      {analysis.operation_score}
                    </p>
                  </div>
                  <div className="pb-2">
                    <Badge className={`${getRiskColor(analysis.risk_level)} text-white text-lg px-4 py-1`}>
                      {getRiskLabel(analysis.risk_level)}
                    </Badge>
                  </div>
                </div>
                
                {/* Progress bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Normal</span>
                    <span>Artmış</span>
                    <span>Yüksek</span>
                    <span>Kritik</span>
                    <span>Alarm</span>
                  </div>
                  <div className="relative h-4 bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${getRiskColor(analysis.risk_level)} transition-all duration-1000`}
                      style={{ width: `${analysis.operation_score}%` }}
                    />
                    {/* Threshold markers */}
                    <div className="absolute top-0 left-[15%] w-0.5 h-full bg-yellow-400" />
                    <div className="absolute top-0 left-[30%] w-0.5 h-full bg-amber-400" />
                    <div className="absolute top-0 left-[50%] w-0.5 h-full bg-orange-400" />
                    <div className="absolute top-0 left-[70%] w-0.5 h-full bg-red-400" />
                  </div>
                </div>
                
                {/* Confidence */}
                <p className="text-xs text-slate-500 mt-2">
                  Güven seviyesi: <span className="font-semibold">{(analysis.confidence * 100).toFixed(0)}%</span>
                </p>
              </div>
              
              {/* Early Warning */}
              <div className={`p-4 rounded-xl ${analysis.early_warning ? 'bg-red-100 border-2 border-red-300' : 'bg-slate-100'}`}>
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className={`w-5 h-5 ${analysis.early_warning ? 'text-red-600' : 'text-slate-400'}`} />
                  <span className="font-semibold text-slate-900">Erken Uyarı</span>
                </div>
                {analysis.early_warning ? (
                  <p className="text-sm text-red-700 font-medium">
                    {analysis.warning_message}
                  </p>
                ) : (
                  <p className="text-sm text-slate-500">
                    Skor 50'nin altında. Aktif uyarı yok.
                  </p>
                )}
              </div>
            </div>

            <Separator />

            {/* AI Interpretation */}
            <div className="space-y-3">
              <h4 className="font-semibold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                AI Yorumu
              </h4>
              <div className="bg-gradient-to-r from-slate-50 to-blue-50 p-4 rounded-lg border border-slate-200">
                <p className="text-slate-700 leading-relaxed">
                  {analysis.ai_interpretation || "AI yorumu yükleniyor..."}
                </p>
              </div>
              
              {analysis.trend_analysis && (
                <div className="bg-amber-50 p-3 rounded-lg border border-amber-200">
                  <p className="text-sm text-amber-800">
                    <strong>Trend:</strong> {analysis.trend_analysis}
                  </p>
                </div>
              )}
            </div>

            {/* Key Factors */}
            {analysis.key_factors.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-semibold text-slate-900 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  Tetiklenen Faktörler ({analysis.key_factors.length})
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {analysis.key_factors.map((factor, index) => (
                    <div 
                      key={index}
                      className="bg-slate-50 px-3 py-2 rounded-md text-sm text-slate-700 border border-slate-200"
                    >
                      {factor}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Dynamic Scenarios */}
      {dynamicScenarios && (
        <Card className="border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <Target className="w-5 h-5" />
              Dinamik Senaryo Olasılıkları
            </CardTitle>
            <CardDescription>
              Gerçek zamanlı piyasa verilerine göre hesaplanan olasılıklar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dynamicScenarios.scenarios.map((scenario) => (
                <div key={scenario.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-900">{scenario.name_tr}</span>
                    <span className="font-data text-lg font-bold text-slate-900">
                      %{scenario.probability.toFixed(1)}
                    </span>
                  </div>
                  <div className="relative h-3 bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        scenario.id === 'full' ? 'bg-red-500' :
                        scenario.id === 'limited' ? 'bg-orange-500' :
                        scenario.id === 'passive' ? 'bg-emerald-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${scenario.probability}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-500">{scenario.change_reason}</p>
                </div>
              ))}
            </div>
            
            {/* Market Context */}
            <div className="mt-4 pt-4 border-t border-slate-200">
              <p className="text-xs text-slate-500 mb-2">Hesaplama Bağlamı:</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="font-data">
                  Petrol: ${dynamicScenarios.market_context.oil_price.toFixed(2)}
                </Badge>
                <Badge variant="outline" className="font-data">
                  VIX: {dynamicScenarios.market_context.vix.toFixed(2)}
                </Badge>
                <Badge variant="outline" className="font-data">
                  Altın: %{dynamicScenarios.market_context.gold_change.toFixed(2)}
                </Badge>
                <Badge variant="outline" className="font-data">
                  Savunma: %{dynamicScenarios.market_context.defense_change.toFixed(2)}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Custom Thresholds Settings */}
      <Collapsible open={showSettings} onOpenChange={setShowSettings}>
        <Card className="border-slate-200">
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-slate-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-slate-500" />
                  <CardTitle className="text-lg font-bold">Özelleştirilebilir Eşikler</CardTitle>
                </div>
                {showSettings ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="space-y-6">
              {/* Oil Thresholds */}
              <div className="space-y-4">
                <h4 className="font-semibold text-slate-900 flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Petrol Eşikleri (USD)
                </h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-slate-600">Uyarı</label>
                    <div className="flex items-center gap-2">
                      <Slider
                        value={[thresholds.oil_warning]}
                        onValueChange={(v) => setThresholds({...thresholds, oil_warning: v[0]})}
                        min={50}
                        max={80}
                        step={5}
                        className="flex-1"
                      />
                      <span className="font-data text-sm w-12">${thresholds.oil_warning}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-slate-600">Tehlike</label>
                    <div className="flex items-center gap-2">
                      <Slider
                        value={[thresholds.oil_danger]}
                        onValueChange={(v) => setThresholds({...thresholds, oil_danger: v[0]})}
                        min={70}
                        max={100}
                        step={5}
                        className="flex-1"
                      />
                      <span className="font-data text-sm w-12">${thresholds.oil_danger}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-slate-600">Kritik</label>
                    <div className="flex items-center gap-2">
                      <Slider
                        value={[thresholds.oil_critical]}
                        onValueChange={(v) => setThresholds({...thresholds, oil_critical: v[0]})}
                        min={90}
                        max={150}
                        step={5}
                        className="flex-1"
                      />
                      <span className="font-data text-sm w-12">${thresholds.oil_critical}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* VIX Thresholds */}
              <div className="space-y-4">
                <h4 className="font-semibold text-slate-900 flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  VIX Eşikleri
                </h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-slate-600">Uyarı</label>
                    <div className="flex items-center gap-2">
                      <Slider
                        value={[thresholds.vix_warning]}
                        onValueChange={(v) => setThresholds({...thresholds, vix_warning: v[0]})}
                        min={12}
                        max={25}
                        step={1}
                        className="flex-1"
                      />
                      <span className="font-data text-sm w-8">{thresholds.vix_warning}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-slate-600">Tehlike</label>
                    <div className="flex items-center gap-2">
                      <Slider
                        value={[thresholds.vix_danger]}
                        onValueChange={(v) => setThresholds({...thresholds, vix_danger: v[0]})}
                        min={20}
                        max={35}
                        step={1}
                        className="flex-1"
                      />
                      <span className="font-data text-sm w-8">{thresholds.vix_danger}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-slate-600">Kritik</label>
                    <div className="flex items-center gap-2">
                      <Slider
                        value={[thresholds.vix_critical]}
                        onValueChange={(v) => setThresholds({...thresholds, vix_critical: v[0]})}
                        min={30}
                        max={50}
                        step={1}
                        className="flex-1"
                      />
                      <span className="font-data text-sm w-8">{thresholds.vix_critical}</span>
                    </div>
                  </div>
                </div>
              </div>

              <Button 
                onClick={async () => {
                  try {
                    const res = await axios.post(`${API}/ai/custom-thresholds`, thresholds);
                    if (res.data.alerts.length > 0) {
                      res.data.alerts.forEach(alert => {
                        if (alert.type === "CRITICAL") {
                          toast.error(alert.message);
                        } else if (alert.type === "DANGER") {
                          toast.warning(alert.message);
                        } else {
                          toast.info(alert.message);
                        }
                      });
                    } else {
                      toast.success("Tüm değerler eşiklerin altında");
                    }
                  } catch (e) {
                    toast.error("Eşik kontrolü başarısız");
                  }
                }}
                className="w-full"
              >
                <AlertTriangle className="w-4 h-4 mr-2" />
                Özel Eşiklerle Kontrol Et
              </Button>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* News Sentiment */}
      {analysis?.news_sentiment && (
        <Card className="border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-bold">📰 Haber Duygu Analizi</CardTitle>
            <CardDescription>
              Gerçek zamanlı haber kaynaklarından sentiment analizi
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`text-4xl font-bold ${
                  analysis.news_sentiment.overall_sentiment > 0.6 ? 'text-emerald-600' :
                  analysis.news_sentiment.overall_sentiment < 0.4 ? 'text-red-600' : 'text-amber-600'
                }`}>
                  {(analysis.news_sentiment.overall_sentiment * 100).toFixed(0)}%
                </div>
                <div>
                  <Badge className={`${
                    analysis.news_sentiment.sentiment_label === 'Pozitif' ? 'bg-emerald-100 text-emerald-800' :
                    analysis.news_sentiment.sentiment_label === 'Negatif' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {analysis.news_sentiment.sentiment_label}
                  </Badge>
                  <p className="text-xs text-slate-500 mt-1">
                    {analysis.news_sentiment.source_count} kaynak • {analysis.news_sentiment.total_articles || 0} haber analiz edildi
                  </p>
                </div>
              </div>
            </div>

            {/* Sources */}
            {analysis.news_sentiment.sources && analysis.news_sentiment.sources.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-700">Kaynaklar:</p>
                <div className="flex flex-wrap gap-2">
                  {analysis.news_sentiment.sources.slice(0, 8).map((source, i) => (
                    <Badge key={i} variant="outline" className="text-xs">
                      {source}
                    </Badge>
                  ))}
                  {analysis.news_sentiment.sources.length > 8 && (
                    <Badge variant="outline" className="text-xs">
                      +{analysis.news_sentiment.sources.length - 8} daha
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {/* Headlines */}
            {analysis.news_sentiment.sample_headlines && analysis.news_sentiment.sample_headlines.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-700">Son Haberler:</p>
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {analysis.news_sentiment.sample_headlines.slice(0, 6).map((headline, i) => (
                    <a 
                      key={i}
                      href={headline.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`block p-3 rounded-lg border transition-colors hover:bg-slate-50 ${
                        headline.sentiment === 'positive' ? 'border-emerald-200 bg-emerald-50/50' :
                        headline.sentiment === 'negative' ? 'border-red-200 bg-red-50/50' : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm text-slate-800 font-medium line-clamp-2">
                          {headline.title}
                        </p>
                        <span className={`text-xs px-2 py-0.5 rounded ${
                          headline.sentiment === 'positive' ? 'bg-emerald-100 text-emerald-700' :
                          headline.sentiment === 'negative' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {headline.sentiment === 'positive' ? '↑' : headline.sentiment === 'negative' ? '↓' : '•'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {headline.source} • {headline.publishedAt ? new Date(headline.publishedAt).toLocaleDateString('tr-TR') : ''}
                      </p>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {analysis.news_sentiment.error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
                Hata: {analysis.news_sentiment.error}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AIAnalysisPanel;
