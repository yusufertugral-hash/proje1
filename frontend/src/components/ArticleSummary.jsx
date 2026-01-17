import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { FileText, Calendar, AlertTriangle, TrendingUp, Activity, Info } from "lucide-react";

export const ArticleSummary = ({ summary }) => {
  return (
    <div className="space-y-6" data-testid="article-summary">
      {/* Header Card */}
      <Card className="border-slate-200 bg-slate-50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-slate-900 flex items-center justify-center flex-shrink-0">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-2">
                {summary.title}
              </h2>
              <p className="text-slate-600 mb-3">{summary.subtitle}</p>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Calendar className="w-4 h-4" />
                <span>{summary.date}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Points */}
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-lg font-bold">Kilit Noktalar</CardTitle>
          <CardDescription>Makalenin ana temaları ve önemli bulguları</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {summary.key_points.map((point, index) => (
              <div 
                key={index} 
                className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200 stagger-item"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-sm font-bold">{index + 1}</span>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 mb-1">{point.title}</h4>
                  <p className="text-sm text-slate-600">{point.content}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Alert Thresholds */}
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Erken Uyarı Göstergeleri
          </CardTitle>
          <CardDescription>
            İzlenmesi gereken kritik eşik değerleri
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Oil Thresholds */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-3">
                <Activity className="w-5 h-5 text-slate-500" />
                <h4 className="font-semibold text-slate-900">Petrol Fiyatı (USD)</h4>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-md border border-emerald-200">
                  <span className="text-sm text-emerald-800">Normal</span>
                  <span className="font-data font-semibold text-emerald-800">
                    &lt; ${summary.economic_thresholds.oil_alert_low}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-amber-50 rounded-md border border-amber-200">
                  <span className="text-sm text-amber-800">Uyarı</span>
                  <span className="font-data font-semibold text-amber-800">
                    ${summary.economic_thresholds.oil_alert_low} - ${summary.economic_thresholds.oil_alert_medium}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-md border border-orange-200">
                  <span className="text-sm text-orange-800">Yüksek Risk</span>
                  <span className="font-data font-semibold text-orange-800">
                    ${summary.economic_thresholds.oil_alert_medium} - ${summary.economic_thresholds.oil_alert_high}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-md border border-red-200">
                  <span className="text-sm text-red-800">Kritik</span>
                  <span className="font-data font-semibold text-red-800">
                    &gt; ${summary.economic_thresholds.oil_alert_high}
                  </span>
                </div>
              </div>
            </div>

            {/* VIX Thresholds */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-5 h-5 text-slate-500" />
                <h4 className="font-semibold text-slate-900">VIX Endeksi</h4>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-md border border-emerald-200">
                  <span className="text-sm text-emerald-800">Normal</span>
                  <span className="font-data font-semibold text-emerald-800">
                    &lt; {summary.economic_thresholds.vix_alert_low}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-amber-50 rounded-md border border-amber-200">
                  <span className="text-sm text-amber-800">Uyarı</span>
                  <span className="font-data font-semibold text-amber-800">
                    {summary.economic_thresholds.vix_alert_low} - {summary.economic_thresholds.vix_alert_medium}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-md border border-orange-200">
                  <span className="text-sm text-orange-800">Yüksek Risk</span>
                  <span className="font-data font-semibold text-orange-800">
                    {summary.economic_thresholds.vix_alert_medium} - {summary.economic_thresholds.vix_alert_high}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-md border border-red-200">
                  <span className="text-sm text-red-800">Kritik</span>
                  <span className="font-data font-semibold text-red-800">
                    &gt; {summary.economic_thresholds.vix_alert_high}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Conclusion */}
      <Card className="border-slate-200 bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <Info className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-blue-900 mb-2">Sonuç ve Değerlendirme</h4>
              <p className="text-sm text-blue-800 leading-relaxed">
                Güney Kıbrıs'taki üslerden İran'a müdahale senaryosu, kağıt üzerinde mantıklı görünse de, 
                gerçek dünyada ağır riskler barındırır. İran'ın misilleme kapasitesi, Hürmüz Boğazı'nın 
                küresel enerji için hayati önemi, Doğu Akdeniz'deki hassas dengeler ve NATO/AB içindeki 
                olası çatlaklar, bu hamlenin maliyetini çok yükseltir.
              </p>
              <p className="text-sm text-blue-800 leading-relaxed mt-3">
                2026, jeopolitik risklerin somut sonuçlarının görüldüğü bir yıl olabilir. Bu tür 
                senaryoların maliyet-fayda dengesi, sadece askeri değil, aynı zamanda ekonomik ve 
                diplomatik gerçekliklerle ölçülmelidir.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ArticleSummary;
