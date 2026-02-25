# PRD - Balıkesir Ulaşım Otobüs Hat Bilgi Sistemi

## Problem Statement
Balıkesir Ulaşım kurumsal web sitesi için (balikesirulasim.com.tr) /otobus sekmesine gömülecek modern, sade ve profesyonel bir arayüz tasarımı ve implementasyonu.

## User Personas
1. **Vatandaş**: Günlük toplu taşıma kullanıcısı, hat saatleri ve güzergahlarını sorgulamak istiyor
2. **Öğrenci**: Üniversite-şehir merkezi arası ulaşım bilgisi arıyor
3. **Ziyaretçi**: İlçeler arası ulaşım seçeneklerini araştırıyor

## Core Requirements (Static)
- Hat arama/seçme (searchable dropdown)
- Hat bilgi kartı gösterimi
- 3 sekme sistemi (Saatler, Güzergah, Ücret Tarifesi)
- Leaflet harita ile gidiş/dönüş rotaları
- SPA-like sekmeler arası geçiş
- Mevcut siteye entegre edilebilir (btt- prefix, scoped CSS)
- Masaüstü öncelikli tasarım

## What's Been Implemented
### 25 Şubat 2026
- ✅ Backend API (FastAPI) - Mock veri ile hat listesi ve detay endpoint'leri
- ✅ Frontend (React + Shadcn/UI + Leaflet)
- ✅ Hat arama bileşeni (RouteSearch - Combobox)
- ✅ Hat bilgi kartı (RouteInfoCard)
- ✅ Saatler sekmesi (TimetableTab) - Gidiş/dönüş grid, geçmiş saatler soluk
- ✅ Güzergah sekmesi (RouteMapTab) - Durak listesi scrollable
- ✅ Ücret tarifesi sekmesi (FareTab) - 3 kart sistem
- ✅ Leaflet harita (LeafletMap) - Gidiş mavi, dönüş kırmızı çizgi
- ✅ Toast bildirimleri (sonner)
- ✅ Responsive temel destek
- ✅ Barlow Condensed + Inter tipografisi
- ✅ Kurumsal koyu mavi (#0F172A) + açık mavi (#0EA5E9) renk paleti

## Architecture
```
/app/
├── backend/
│   └── server.py          # FastAPI + Mock Data
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── bus-ui/    # Otobüs arayüzü bileşenleri
│       │   └── ui/        # Shadcn/UI bileşenleri
│       ├── App.js
│       └── index.css
```

## API Endpoints
- `GET /api/routes` - Tüm hatların listesi (search query ile filtreleme)
- `GET /api/routes/{route_id}` - Hat detayları

## Prioritized Backlog
### P0 (Tamamlandı)
- [x] Hat arama ve seçme
- [x] Hat detayları görüntüleme
- [x] Saatler, güzergah, ücret sekmeleri
- [x] Harita entegrasyonu

### P1 (Sonraki Adımlar)
- [ ] Gerçek API entegrasyonu (mock yerine)
- [ ] Mobil responsive tasarım optimizasyonu
- [ ] Canlı veri bağlantısı (anlık otobüs konumu)

### P2 (Gelecek)
- [ ] Favorilere ekleme özelliği
- [ ] Durak bazlı arama
- [ ] Güzergah planlama (A'dan B'ye)
- [ ] PWA desteği

## Integration Notes
```html
<!-- Container div'i oluşturun -->
<div id="btt-bus-route-app"></div>

<!-- React mount -->
ReactDOM.render(<BusRouteDashboard />, document.getElementById('btt-bus-route-app'));
```

- Tüm CSS sınıfları "btt-" prefix'i ile başlar
- REACT_APP_BACKEND_URL environment variable'ı API base URL'ini belirler
