import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ReferenceLine,
  CartesianGrid 
} from 'recharts';

export const PriceChart = ({ data, color = "#0f172a", yAxisLabel = "", referenceLines = [] }) => {
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' });
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-slate-200 rounded-md shadow-lg p-3">
          <p className="text-xs text-slate-500 mb-1">{formatDate(label)}</p>
          <p className="font-data text-lg font-bold text-slate-900">
            {payload[0].value.toFixed(2)} {yAxisLabel}
          </p>
        </div>
      );
    }
    return null;
  };

  // Calculate min/max for better Y axis scaling
  const values = data.map(d => d.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const padding = (maxValue - minValue) * 0.1;

  return (
    <div className="h-64 w-full" data-testid="price-chart">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`gradient-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.1}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          
          <CartesianGrid 
            strokeDasharray="3 3" 
            stroke="#e2e8f0" 
            vertical={false}
          />
          
          <XAxis 
            dataKey="date" 
            tickFormatter={formatDate}
            tick={{ fontSize: 11, fill: '#64748b' }}
            tickLine={false}
            axisLine={{ stroke: '#e2e8f0' }}
            interval="preserveStartEnd"
            minTickGap={50}
          />
          
          <YAxis 
            domain={[minValue - padding, maxValue + padding]}
            tick={{ fontSize: 11, fill: '#64748b' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => value.toFixed(0)}
            width={50}
          />
          
          <Tooltip content={<CustomTooltip />} />
          
          {referenceLines.map((line, index) => (
            <ReferenceLine 
              key={index}
              y={line.y} 
              stroke={line.color} 
              strokeDasharray="5 5"
              label={{ 
                value: line.label, 
                position: 'right',
                fill: line.color,
                fontSize: 10
              }}
            />
          ))}
          
          <Area 
            type="monotone" 
            dataKey="value" 
            stroke={color}
            strokeWidth={2}
            fill={`url(#gradient-${color.replace('#', '')})`}
            dot={false}
            activeDot={{ r: 4, fill: color, stroke: '#fff', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PriceChart;
