# Jeopolitik Kriz Paneli - PRD

## Proje Özeti
İran-Kıbrıs müdahale senaryosu için gerçek zamanlı stratejik analiz dashboard'u.

## Problem Statement
Güney Kıbrıs Üslerinden İran'a Müdahale Senaryosu analizi için kapsamlı bir dashboard oluşturulması. Canlı piyasa verileri, senaryo olasılıkları, ekonomik etki simülasyonu ve stratejik harita görselleştirmesi içeren profesyonel bir platform.

## User Personas
1. **Finans Analistleri** - Piyasa verilerini ve jeopolitik riskleri takip eden profesyoneller
2. **Stratejik Danışmanlar** - Senaryo analizi yapan uzmanlar
3. **Yatırımcılar** - Jeopolitik risklere göre portföy yöneten bireyler
4. **Akademik Araştırmacılar** - Bölgesel dinamikleri inceleyen akademisyenler

## Core Requirements (Static)
- Canlı piyasa verileri (Petrol, VIX, BIST 100, Döviz)
- 4 Senaryo analizi (Pasif, Sınırlı, Tam Müdahale, Geri Adım)
- Ekonomik etki simülatörü
- Stratejik harita görselleştirmesi
- Zaman serisi grafikleri
- Makale özeti ve erken uyarı göstergeleri

## What's Been Implemented (January 17, 2026)

### Backend (FastAPI)
- `/api/market/oil` - Brent/WTI petrol fiyatları
- `/api/market/vix` - VIX volatilite endeksi
- `/api/market/exchange-rates` - USD/TRY, USD/IRR döviz kurları
- `/api/market/bist100` - BIST 100 endeksi
- `/api/scenarios` - 4 senaryo detayları
- `/api/economic-impact` - Ekonomik etki hesaplama
- `/api/map/locations` - Stratejik konumlar
- `/api/map/distance` - Mesafe bilgileri
- `/api/historical/*` - Tarihsel veriler
- `/api/article/summary` - Makale özeti

### Frontend (React + Shadcn/UI)
- Dashboard ana sayfası
- KPI kartları (4 metrik)
- Senaryo kartları
- Recharts ile zaman serisi grafikleri
- react-simple-maps ile stratejik harita
- Ekonomik etki simülatörü
- Makale özeti ve erken uyarı paneli
- Türkçe dil desteği

### Design
- Light mode profesyonel tema
- Chivo, Manrope, JetBrains Mono fontları
- Bento grid layout
- Swiss Style tasarım

## MOCKED Components
⚠️ **Veriler şu anda MOCK'tur çünkü Alpha Vantage API anahtarı sağlanmadı**
- Petrol fiyatları (gerçekçi simülasyon)
- VIX endeksi (gerçekçi simülasyon)
- BIST 100 (gerçekçi simülasyon)
- Döviz kurları (gerçekçi simülasyon)
- Tarihsel veriler (oluşturulan zaman serisi)

## Prioritized Backlog

### P0 - Kritik (Tamamlandı)
- [x] Dashboard ana yapısı
- [x] KPI kartları
- [x] Senaryo analizi
- [x] Ekonomik simülatör
- [x] Stratejik harita

### P1 - Yüksek Öncelik
- [ ] Gerçek API entegrasyonu (Alpha Vantage API key ile)
- [ ] Veri caching mekanizması
- [ ] WebSocket ile canlı güncelleme
- [ ] Bildirim sistemi (eşik değer aşımları)

### P2 - Orta Öncelik
- [ ] PDF rapor dışa aktarma
- [ ] Kullanıcı tercih ayarları
- [ ] Karşılaştırmalı senaryo analizi
- [ ] Mobil responsive iyileştirmeler

### P3 - Düşük Öncelik
- [ ] Dark mode desteği
- [ ] Multi-language (EN)
- [ ] Tarihsel senaryo replay
- [ ] API rate limiting dashboard

## Next Tasks
1. Alpha Vantage API key entegrasyonu için backend/.env'e ALPHA_VANTAGE_KEY ekleyin
2. Gerçek zamanlı veri akışı için WebSocket implementasyonu
3. Kritik eşik aşımlarında email/toast bildirimleri
