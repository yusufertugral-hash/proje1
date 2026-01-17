import { AlertTriangle, CheckCircle, XCircle, TrendingUp, Activity, DollarSign, BarChart3, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Badge } from "./ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

export const OperationSignals = ({ oilData, vixData, exchangeRates, bistData }) => {
  // Makalede belirtilen eşik değerler
  const thresholds = {
    oil: {
      safe: 65,      // Normal
      warning: 80,   // Sınırlı operasyon sinyali
      danger: 100,   // Tam müdahale sinyali
    },
    vix: {
      safe: 18,      // Normal
      warning: 20,   // Artan belirsizlik
      danger: 30,    // Yüksek risk
    },
    tryVolatility: {
      safe: 0.5,     // %0.5 günlük değişim
      warning: 1.0,  // %1 günlük değişim
      danger: 2.0,   // %2+ günlük değişim
    }
  };

  // Sinyal analizi fonksiyonları
  const analyzeOil = () => {
    if (!oilData) return null;
    const price = oilData.brent.price;
    const change = Math.abs(oilData.brent.change_percent);
    
    if (price >= thresholds.oil.danger) {
      return { status: "critical", message: `Brent $${price} - Tam müdahale riski`, signal: true };
    }
    if (price >= thresholds.oil.warning) {
      return { status: "warning", message: `Brent $${price} - Sınırlı operasyon sinyali`, signal: true };
    }
    if (price >= thresholds.oil.safe) {
      return { status: "caution", message: `Brent $${price} - Uyarı seviyesine yakın`, signal: false };
    }
    return { status: "safe", message: `Brent $${price} - Normal seviye`, signal: false };
  };

  const analyzeVix = () => {
    if (!vixData) return null;
    const value = vixData.value;
    
    if (value >= thresholds.vix.danger) {
      return { status: "critical", message: `VIX ${value} - Aşırı korku, piyasa paniği`, signal: true };
    }
    if (value >= thresholds.vix.warning) {
      return { status: "warning", message: `VIX ${value} - Artan belirsizlik sinyali`, signal: true };
    }
    if (value >= thresholds.vix.safe) {
      return { status: "caution", message: `VIX ${value} - İzlenmeli`, signal: false };
    }
    return { status: "safe", message: `VIX ${value} - Sakin piyasa`, signal: false };
  };

  const analyzeTRY = () => {
    if (!exchangeRates) return null;
    const change = Math.abs(exchangeRates.USD_TRY.change_percent);
    
    if (change >= thresholds.tryVolatility.danger) {
      return { status: "critical", message: `TL %${change.toFixed(2)} değişim - Sermaye kaçışı riski`, signal: true };
    }
    if (change >= thresholds.tryVolatility.warning) {
      return { status: "warning", message: `TL %${change.toFixed(2)} değişim - Yüksek volatilite`, signal: true };
    }
    return { status: "safe", message: `TL %${change.toFixed(2)} değişim - Normal`, signal: false };
  };

  const analyzeBIST = () => {
    if (!bistData) return null;
    const change = bistData.change_percent;
    
    if (change <= -3) {
      return { status: "critical", message: `BIST %${change.toFixed(2)} - Sert satış, panik`, signal: true };
    }
    if (change <= -1.5) {
      return { status: "warning", message: `BIST %${change.toFixed(2)} - Risk algısı artıyor`, signal: true };
    }
    if (change <= -0.5) {
      return { status: "caution", message: `BIST %${change.toFixed(2)} - Hafif baskı`, signal: false };
    }
    return { status: "safe", message: `BIST %${change.toFixed(2)} - Stabil`, signal: false };
  };

  const oilSignal = analyzeOil();
  const vixSignal = analyzeVix();
  const trySignal = analyzeTRY();
  const bistSignal = analyzeBIST();

  const signals = [oilSignal, vixSignal, trySignal, bistSignal].filter(s => s !== null);
  const activeSignals = signals.filter(s => s.signal);
  const criticalCount = signals.filter(s => s.status === "critical").length;
  const warningCount = signals.filter(s => s.status === "warning").length;

  const getOverallStatus = () => {
    if (criticalCount >= 2) return { level: "KRİTİK", color: "bg-red-500", description: "Birden fazla kritik gösterge - Operasyon olasılığı yüksek" };
    if (criticalCount >= 1) return { level: "YÜKSEK RİSK", color: "bg-orange-500", description: "Kritik gösterge tespit edildi - Yakın takip gerekli" };
    if (warningCount >= 2) return { level: "DİKKAT", color: "bg-amber-500", description: "Uyarı sinyalleri artıyor - Gelişmeleri izleyin" };
    if (warningCount >= 1) return { level: "İZLEME", color: "bg-yellow-500", description: "Tek uyarı sinyali - Normal izleme" };
    return { level: "NORMAL", color: "bg-emerald-500", description: "Tüm göstergeler normal seviyelerde" };
  };

  const overall = getOverallStatus();

  const getStatusIcon = (status) => {
    switch (status) {
      case "critical": return <XCircle className="w-5 h-5 text-red-500" />;
      case "warning": return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case "caution": return <Info className="w-5 h-5 text-yellow-500" />;
      default: return <CheckCircle className="w-5 h-5 text-emerald-500" />;
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case "critical": return "bg-red-50 border-red-200";
      case "warning": return "bg-amber-50 border-amber-200";
      case "caution": return "bg-yellow-50 border-yellow-200";
      default: return "bg-emerald-50 border-emerald-200";
    }
  };

  return (
    <Card className="border-slate-200" data-testid="operation-signals">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Operasyon Göstergeleri
            </CardTitle>
            <CardDescription>
              Makaledeki kriterlere göre mevcut durum analizi
            </CardDescription>
          </div>
          <div className={`${overall.color} text-white px-4 py-2 rounded-md`}>
            <span className="font-bold text-sm">{overall.level}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Genel Durum */}
        <div className="bg-slate-50 rounded-md p-4 border border-slate-200">
          <p className="text-sm text-slate-700">{overall.description}</p>
          <div className="flex items-center gap-4 mt-3 text-xs">
            <span className="text-slate-500">
              Aktif Sinyal: <span className="font-bold text-slate-900">{activeSignals.length}/{signals.length}</span>
            </span>
            {criticalCount > 0 && (
              <Badge className="bg-red-100 text-red-800">{criticalCount} Kritik</Badge>
            )}
            {warningCount > 0 && (
              <Badge className="bg-amber-100 text-amber-800">{warningCount} Uyarı</Badge>
            )}
          </div>
        </div>

        {/* Gösterge Detayları */}
        <div className="space-y-3">
          {/* Petrol */}
          {oilSignal && (
            <div className={`flex items-center justify-between p-3 rounded-md border ${getStatusBg(oilSignal.status)}`}>
              <div className="flex items-center gap-3">
                {getStatusIcon(oilSignal.status)}
                <div>
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-slate-500" />
                    <span className="font-medium text-slate-900">Petrol Fiyatı</span>
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">{oilSignal.message}</p>
                </div>
              </div>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="w-4 h-4 text-slate-400" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p className="text-xs">
                    <strong>Eşik Değerler:</strong><br/>
                    • Normal: &lt;$65<br/>
                    • Sınırlı Op. Sinyali: $65-80<br/>
                    • Tam Müdahale Riski: &gt;$100
                  </p>
                </TooltipContent>
              </Tooltip>
            </div>
          )}

          {/* VIX */}
          {vixSignal && (
            <div className={`flex items-center justify-between p-3 rounded-md border ${getStatusBg(vixSignal.status)}`}>
              <div className="flex items-center gap-3">
                {getStatusIcon(vixSignal.status)}
                <div>
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-slate-500" />
                    <span className="font-medium text-slate-900">VIX Endeksi</span>
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">{vixSignal.message}</p>
                </div>
              </div>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="w-4 h-4 text-slate-400" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p className="text-xs">
                    <strong>Eşik Değerler:</strong><br/>
                    • Sakin: &lt;18<br/>
                    • Belirsizlik: 18-20<br/>
                    • Yüksek Risk: &gt;30
                  </p>
                </TooltipContent>
              </Tooltip>
            </div>
          )}

          {/* TRY */}
          {trySignal && (
            <div className={`flex items-center justify-between p-3 rounded-md border ${getStatusBg(trySignal.status)}`}>
              <div className="flex items-center gap-3">
                {getStatusIcon(trySignal.status)}
                <div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-slate-500" />
                    <span className="font-medium text-slate-900">TL Volatilitesi</span>
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">{trySignal.message}</p>
                </div>
              </div>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="w-4 h-4 text-slate-400" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p className="text-xs">
                    <strong>Günlük Değişim:</strong><br/>
                    • Normal: &lt;%0.5<br/>
                    • Yüksek: %1-2<br/>
                    • Sermaye Kaçışı: &gt;%2
                  </p>
                </TooltipContent>
              </Tooltip>
            </div>
          )}

          {/* BIST */}
          {bistSignal && (
            <div className={`flex items-center justify-between p-3 rounded-md border ${getStatusBg(bistSignal.status)}`}>
              <div className="flex items-center gap-3">
                {getStatusIcon(bistSignal.status)}
                <div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-slate-500" />
                    <span className="font-medium text-slate-900">BIST 100</span>
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">{bistSignal.message}</p>
                </div>
              </div>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="w-4 h-4 text-slate-400" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p className="text-xs">
                    <strong>Günlük Değişim:</strong><br/>
                    • Stabil: &gt;-0.5%<br/>
                    • Baskı: -0.5% ile -1.5%<br/>
                    • Risk Artışı: -1.5% ile -3%<br/>
                    • Panik: &lt;-3%
                  </p>
                </TooltipContent>
              </Tooltip>
            </div>
          )}
        </div>

        {/* Okuma Rehberi */}
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mt-4">
          <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
            <Info className="w-4 h-4" />
            Bu Tabloyu Nasıl Okumalı?
          </h4>
          <ul className="text-sm text-blue-800 space-y-1.5">
            <li>• <strong>Petrol $65+ ve VIX 18+:</strong> Piyasalar gerilim fiyatlıyor</li>
            <li>• <strong>Petrol $80+ ve VIX 25+:</strong> Sınırlı operasyon olasılığı artıyor</li>
            <li>• <strong>Petrol $100+ ve VIX 35+:</strong> Tam müdahale senaryosu fiyatlanıyor</li>
            <li>• <strong>TL sert değer kaybı + BIST düşüşü:</strong> Türkiye özelinde risk algısı</li>
          </ul>
        </div>

        {/* Kaynak Notu */}
        <p className="text-xs text-slate-400 italic">
          * Göstergeler makaledeki "Erken Uyarı Göstergeleri" bölümüne dayanmaktadır.
        </p>
      </CardContent>
    </Card>
  );
};

export default OperationSignals;
