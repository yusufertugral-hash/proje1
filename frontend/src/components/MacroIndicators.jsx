import { useState, useEffect } from "react";
import { 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Shield,
  DollarSign,
  Landmark,
  Plane,
  Info,
  AlertOctagon,
  CheckCircle,
  XCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Badge } from "./ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { Progress } from "./ui/progress";

export const MacroIndicatorsPanel = ({ macroData }) => {
  if (!macroData) return null;

  const getSignalIcon = (signal) => {
    switch (signal) {
      case "BULLISH": return <TrendingUp className="w-4 h-4 text-red-500" />;
      case "BEARISH": return <TrendingDown className="w-4 h-4 text-emerald-500" />;
      default: return <Minus className="w-4 h-4 text-slate-400" />;
    }
  };

  const getSignalBadge = (signal, isRiskUp = true) => {
    // For most indicators: BULLISH = risk increasing
    if (signal === "BULLISH") {
      return <Badge className={`${isRiskUp ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'} text-xs`}>
        {isRiskUp ? 'Risk ↑' : 'Risk ↓'}
      </Badge>;
    }
    if (signal === "BEARISH") {
      return <Badge className={`${isRiskUp ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'} text-xs`}>
        {isRiskUp ? 'Risk ↓' : 'Risk ↑'}
      </Badge>;
    }
    return <Badge className="bg-slate-100 text-slate-800 text-xs">Nötr</Badge>;
  };

  const indicators = [
    { 
      data: macroData.gold, 
      icon: <Shield className="w-5 h-5 text-yellow-500" />,
      riskDirection: true, // Bullish gold = risk up
      tooltip: "Altın yükselişi genellikle güvenli liman talebini, yani artan risk algısını gösterir."
    },
    { 
      data: macroData.dxy, 
      icon: <DollarSign className="w-5 h-5 text-green-600" />,
      riskDirection: true, // Bullish DXY = risk up
      tooltip: "Dolar güçlenmesi küresel risk kaçışını, gelişen piyasalardan sermaye çıkışını gösterir."
    },
    { 
      data: macroData.us10y, 
      icon: <Landmark className="w-5 h-5 text-blue-600" />,
      riskDirection: false, // Bearish yield = risk up (flight to safety)
      tooltip: "Tahvil faizi düşüşü güvenli limana kaçışı gösterir. Yükseliş ise risk iştahını gösterir."
    },
    { 
      data: macroData.defense_index, 
      icon: <Plane className="w-5 h-5 text-slate-700" />,
      riskDirection: true, // Bullish defense = military action expected
      tooltip: "Savunma hisselerinin yükselişi askeri operasyon beklentisini gösterir. En önemli öncü göstergelerden."
    },
    { 
      data: macroData.usd_ils, 
      icon: <span className="text-lg">🇮🇱</span>,
      riskDirection: true, // Bullish USD/ILS = weaker shekel = Israel risk
      tooltip: "Şekel zayıflaması İsrail'deki risk algısının arttığını, bölgesel gerilimi gösterir."
    },
  ];

  return (
    <Card className="border-slate-200" data-testid="macro-indicators">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-bold flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Makro Göstergeler
        </CardTitle>
        <CardDescription>
          Küresel risk algısını ölçen makro-ekonomik ve politik göstergeler
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {indicators.map((item, index) => (
            <div 
              key={index}
              className="flex items-center justify-between p-3 bg-slate-50 rounded-md border border-slate-200 hover:border-slate-300 transition-colors"
            >
              <div className="flex items-center gap-3">
                {item.icon}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-900">{item.data.name_tr}</span>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="w-3.5 h-3.5 text-slate-400" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        <p className="text-xs">{item.tooltip}</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{item.data.interpretation}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-data font-bold text-slate-900">
                    {item.data.value.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}
                  </p>
                  <p className={`font-data text-xs ${item.data.change_percent >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {item.data.change_percent >= 0 ? '+' : ''}{item.data.change_percent.toFixed(2)}%
                  </p>
                </div>
                {getSignalBadge(item.data.signal, item.riskDirection)}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-4 pt-4 border-t border-slate-200">
          <p className="text-xs text-slate-500 mb-2 font-medium">Nasıl Okunur:</p>
          <div className="flex flex-wrap gap-3 text-xs text-slate-600">
            <span className="flex items-center gap-1">
              <Badge className="bg-red-100 text-red-800 text-xs">Risk ↑</Badge>
              Operasyon olasılığı artıyor
            </span>
            <span className="flex items-center gap-1">
              <Badge className="bg-emerald-100 text-emerald-800 text-xs">Risk ↓</Badge>
              Sakinleşme sinyali
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export const AlertLevelPanel = ({ alertData }) => {
  if (!alertData) return null;

  const getLevelConfig = (level) => {
    switch (level) {
      case "RED_ALERT":
        return { 
          bg: "bg-red-600", 
          border: "border-red-600",
          text: "text-red-600",
          lightBg: "bg-red-50",
          label: "KIRMIZI ALARM",
          icon: <AlertOctagon className="w-6 h-6" />
        };
      case "CRITICAL":
        return { 
          bg: "bg-orange-500", 
          border: "border-orange-500",
          text: "text-orange-600",
          lightBg: "bg-orange-50",
          label: "KRİTİK",
          icon: <XCircle className="w-6 h-6" />
        };
      case "HIGH":
        return { 
          bg: "bg-amber-500", 
          border: "border-amber-500",
          text: "text-amber-600",
          lightBg: "bg-amber-50",
          label: "YÜKSEK",
          icon: <AlertTriangle className="w-6 h-6" />
        };
      case "ELEVATED":
        return { 
          bg: "bg-yellow-500", 
          border: "border-yellow-500",
          text: "text-yellow-600",
          lightBg: "bg-yellow-50",
          label: "ARTMIŞ",
          icon: <AlertTriangle className="w-6 h-6" />
        };
      default:
        return { 
          bg: "bg-emerald-500", 
          border: "border-emerald-500",
          text: "text-emerald-600",
          lightBg: "bg-emerald-50",
          label: "NORMAL",
          icon: <CheckCircle className="w-6 h-6" />
        };
    }
  };

  const config = getLevelConfig(alertData.level);

  return (
    <Card className={`border-2 ${config.border}`} data-testid="alert-level-panel">
      <CardHeader className={`${config.lightBg} pb-3`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`${config.bg} text-white p-2 rounded-lg`}>
              {config.icon}
            </div>
            <div>
              <CardTitle className={`text-xl font-bold ${config.text}`}>
                {config.label}
              </CardTitle>
              <CardDescription>
                Operasyon Olasılık Skoru
              </CardDescription>
            </div>
          </div>
          <div className="text-right">
            <p className={`font-data text-4xl font-bold ${config.text}`}>
              {alertData.score}
            </p>
            <p className="text-xs text-slate-500">/ 100</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-slate-500">
            <span>Normal</span>
            <span>Artmış</span>
            <span>Yüksek</span>
            <span>Kritik</span>
            <span>Alarm</span>
          </div>
          <div className="relative h-3 bg-slate-200 rounded-full overflow-hidden">
            <div 
              className={`h-full ${config.bg} transition-all duration-500`}
              style={{ width: `${alertData.score}%` }}
            />
            {/* Threshold markers */}
            <div className="absolute top-0 left-[15%] w-px h-full bg-slate-400" />
            <div className="absolute top-0 left-[30%] w-px h-full bg-slate-400" />
            <div className="absolute top-0 left-[50%] w-px h-full bg-slate-400" />
            <div className="absolute top-0 left-[70%] w-px h-full bg-slate-400" />
          </div>
        </div>

        {/* Recommendation */}
        <div className={`${config.lightBg} p-4 rounded-lg border ${config.border}`}>
          <p className={`text-sm ${config.text} font-medium`}>
            {alertData.recommendation}
          </p>
        </div>

        {/* Triggered Conditions */}
        {alertData.triggered_conditions.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-700">
              Tetiklenen Sinyaller ({alertData.active_signals}):
            </p>
            <div className="max-h-48 overflow-y-auto space-y-1.5">
              {alertData.triggered_conditions.map((condition, index) => (
                <div 
                  key={index}
                  className="text-sm text-slate-600 bg-slate-50 px-3 py-2 rounded border border-slate-200"
                >
                  {condition}
                </div>
              ))}
            </div>
          </div>
        )}

        {alertData.triggered_conditions.length === 0 && (
          <div className="text-center py-4 text-slate-400">
            <CheckCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Aktif uyarı sinyali yok</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MacroIndicatorsPanel;
