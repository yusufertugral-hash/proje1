import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export const KPICard = ({ title, value, change, changePercent, icon, subtitle, testId }) => {
  const isPositive = change > 0;
  const isNegative = change < 0;
  const isNeutral = change === 0;
  
  const getTrendClass = () => {
    if (isPositive) return "positive";
    if (isNegative) return "negative";
    return "neutral";
  };

  return (
    <div className={`kpi-card hover-lift ${getTrendClass()}`} data-testid={testId}>
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-slate-500">
            {icon}
            <span className="text-sm font-medium">{title}</span>
          </div>
          
          <div className="space-y-1">
            <p className="text-2xl md:text-3xl font-bold font-data text-slate-900">
              {value}
            </p>
            
            <div className="flex items-center gap-2">
              <div className={`flex items-center gap-1 text-sm font-data ${
                isPositive ? 'text-trend-up' : 
                isNegative ? 'text-trend-down' : 
                'text-slate-500'
              }`}>
                {isPositive && <TrendingUp className="w-4 h-4" />}
                {isNegative && <TrendingDown className="w-4 h-4" />}
                {isNeutral && <Minus className="w-4 h-4" />}
                <span>
                  {isPositive ? '+' : ''}{typeof change === 'number' ? change.toFixed(2) : change}
                </span>
                <span className="text-slate-400">
                  ({isPositive ? '+' : ''}{changePercent?.toFixed(2)}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {subtitle && (
        <div className="mt-3 pt-3 border-t border-slate-100">
          {typeof subtitle === 'string' ? (
            <span className="text-xs text-slate-500">{subtitle}</span>
          ) : (
            subtitle
          )}
        </div>
      )}
    </div>
  );
};

export default KPICard;
