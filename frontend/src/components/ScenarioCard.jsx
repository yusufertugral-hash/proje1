import { AlertTriangle, TrendingUp, Activity } from "lucide-react";
import { Badge } from "./ui/badge";

export const ScenarioCard = ({ scenario, index }) => {
  const getImpactClass = (level) => {
    switch (level) {
      case "LOW": return "low";
      case "MEDIUM": return "medium";
      case "HIGH": return "high";
      case "CRITICAL": return "critical";
      default: return "low";
    }
  };

  const getImpactLabel = (level) => {
    switch (level) {
      case "LOW": return "Düşük";
      case "MEDIUM": return "Orta";
      case "HIGH": return "Yüksek";
      case "CRITICAL": return "Kritik";
      default: return level;
    }
  };

  const getImpactColor = (level) => {
    switch (level) {
      case "LOW": return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "MEDIUM": return "bg-amber-100 text-amber-800 border-amber-200";
      case "HIGH": return "bg-orange-100 text-orange-800 border-orange-200";
      case "CRITICAL": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  return (
    <div 
      className={`scenario-card ${getImpactClass(scenario.impact_level)} stagger-item`}
      style={{ animationDelay: `${index * 0.1}s` }}
      data-testid={`scenario-card-${scenario.id}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">{scenario.name_tr}</h3>
          <p className="text-sm text-slate-500">{scenario.name}</p>
        </div>
        <Badge className={`${getImpactColor(scenario.impact_level)} border`}>
          {getImpactLabel(scenario.impact_level)}
        </Badge>
      </div>

      {/* Probability */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-slate-600">Olasılık</span>
          <span className="font-data text-xl font-bold text-slate-900">{scenario.probability}%</span>
        </div>
        <div className="probability-bar h-3">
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

      {/* Impact Metrics */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-slate-50 rounded-md p-3">
          <div className="flex items-center gap-2 text-slate-500 mb-1">
            <Activity className="w-4 h-4" />
            <span className="text-xs font-medium">Petrol Etkisi</span>
          </div>
          <p className="font-data text-sm font-semibold text-slate-900">{scenario.oil_price_impact}</p>
        </div>
        <div className="bg-slate-50 rounded-md p-3">
          <div className="flex items-center gap-2 text-slate-500 mb-1">
            <TrendingUp className="w-4 h-4" />
            <span className="text-xs font-medium">VIX Etkisi</span>
          </div>
          <p className="font-data text-sm font-semibold text-slate-900">{scenario.vix_impact}</p>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-slate-600 leading-relaxed">
        {scenario.description}
      </p>

      {/* Warning for high-risk scenarios */}
      {(scenario.impact_level === "HIGH" || scenario.impact_level === "CRITICAL") && (
        <div className={`mt-4 p-3 rounded-md flex items-start gap-2 ${
          scenario.impact_level === "CRITICAL" ? 'bg-red-50 border border-red-100' : 'bg-amber-50 border border-amber-100'
        }`}>
          <AlertTriangle className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
            scenario.impact_level === "CRITICAL" ? 'text-red-500' : 'text-amber-500'
          }`} />
          <p className={`text-xs ${
            scenario.impact_level === "CRITICAL" ? 'text-red-700' : 'text-amber-700'
          }`}>
            {scenario.impact_level === "CRITICAL" 
              ? "Bu senaryo küresel ekonomi için ciddi risk taşımaktadır."
              : "Bu senaryo bölgesel istikrarsızlığa yol açabilir."}
          </p>
        </div>
      )}
    </div>
  );
};

export default ScenarioCard;
