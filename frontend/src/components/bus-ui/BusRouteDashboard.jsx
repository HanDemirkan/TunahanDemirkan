import { useState, useEffect, useCallback } from "react";
import { Search, Bus, Clock, MapPin, CreditCard, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import RouteSearch from "./RouteSearch";
import RouteInfoCard from "./RouteInfoCard";
import TimetableTab from "./TimetableTab";
import RouteMapTab from "./RouteMapTab";
import FareTab from "./FareTab";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Button } from "../ui/button";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function BusRouteDashboard() {
  const [routes, setRoutes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const [routeDetail, setRouteDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [routesLoading, setRoutesLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("timetable");

  // Fetch all routes on mount
  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        setRoutesLoading(true);
        const response = await fetch(`${API}/routes`);
        if (!response.ok) throw new Error("Hatlar yüklenemedi");
        const data = await response.json();
        setRoutes(data);
      } catch (err) {
        setError(err.message);
        toast.error("Hatlar yüklenirken bir hata oluştu");
      } finally {
        setRoutesLoading(false);
      }
    };
    fetchRoutes();
  }, []);

  // Fetch route details
  const fetchRouteDetail = useCallback(async () => {
    if (!selectedRouteId) {
      toast.warning("Lütfen bir hat seçin");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API}/routes/${selectedRouteId}`);
      if (!response.ok) throw new Error("Hat detayları yüklenemedi");
      const data = await response.json();
      setRouteDetail(data);
      toast.success(`Hat ${data.code} bilgileri yüklendi`);
    } catch (err) {
      setError(err.message);
      toast.error("Hat bilgileri yüklenirken hata oluştu");
      setRouteDetail(null);
    } finally {
      setLoading(false);
    }
  }, [selectedRouteId]);

  return (
    <div className="btt-container min-h-screen" data-testid="bus-route-dashboard">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#0F172A] rounded-lg">
              <Bus className="w-6 h-6 text-white" />
            </div>
            <h1 className="btt-heading text-4xl font-bold text-[#0F172A] tracking-tight">
              Otobüs Hat Bilgisi
            </h1>
          </div>
          <p className="text-slate-500 ml-14">
            Balıkesir Ulaşım A.Ş. - Hat sorgulama ve güzergah bilgileri
          </p>
        </header>

        {/* Search Section */}
        <div className="btt-card p-6 mb-6" data-testid="search-section">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <RouteSearch
                routes={routes}
                selectedRouteId={selectedRouteId}
                onSelect={setSelectedRouteId}
                loading={routesLoading}
              />
            </div>
            <Button
              onClick={fetchRouteDetail}
              disabled={!selectedRouteId || loading}
              className="h-12 px-6 bg-[#0F172A] hover:bg-slate-800 text-white font-medium rounded-xl btt-button"
              data-testid="fetch-route-btn"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Yükleniyor...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  Hattı Getir
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Error State */}
        {error && !routeDetail && (
          <div className="btt-card p-6 mb-6 border-red-200 bg-red-50" data-testid="error-state">
            <div className="flex items-center gap-3 text-red-600">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Route Detail Section */}
        {routeDetail && (
          <div className="btt-route-info-enter">
            {/* Route Info Card */}
            <RouteInfoCard route={routeDetail} />

            {/* Main Content - Split View */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              {/* Left Panel - Tabs Content */}
              <div className="btt-card p-6" data-testid="content-panel">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="w-full bg-slate-100 p-1 rounded-lg mb-6">
                    <TabsTrigger
                      value="timetable"
                      className="flex-1 btt-tab-trigger data-[state=active]:bg-white data-[state=active]:shadow-sm"
                      data-testid="tab-timetable"
                    >
                      <Clock className="w-4 h-4 mr-2" />
                      Saatler
                    </TabsTrigger>
                    <TabsTrigger
                      value="route"
                      className="flex-1 btt-tab-trigger data-[state=active]:bg-white data-[state=active]:shadow-sm"
                      data-testid="tab-route"
                    >
                      <MapPin className="w-4 h-4 mr-2" />
                      Güzergah
                    </TabsTrigger>
                    <TabsTrigger
                      value="fare"
                      className="flex-1 btt-tab-trigger data-[state=active]:bg-white data-[state=active]:shadow-sm"
                      data-testid="tab-fare"
                    >
                      <CreditCard className="w-4 h-4 mr-2" />
                      Ücret Tarifesi
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="timetable" className="mt-0">
                    <TimetableTab
                      timesGo={routeDetail.times_go}
                      timesReturn={routeDetail.times_return}
                    />
                  </TabsContent>

                  <TabsContent value="route" className="mt-0">
                    <RouteMapTab
                      stopsGo={routeDetail.stops_go}
                      stopsReturn={routeDetail.stops_return}
                    />
                  </TabsContent>

                  <TabsContent value="fare" className="mt-0">
                    <FareTab fare={routeDetail.fare} />
                  </TabsContent>
                </Tabs>
              </div>

              {/* Right Panel - Map */}
              <div className="btt-card overflow-hidden lg:sticky lg:top-4 lg:self-start" data-testid="map-panel">
                <div className="relative">
                  <LeafletMapWrapper
                    polylineGo={routeDetail.polyline_go}
                    polylineReturn={routeDetail.polyline_return}
                    stopsGo={routeDetail.stops_go}
                    stopsReturn={routeDetail.stops_return}
                    routeCode={routeDetail.code}
                  />
                  {/* Floating Info Card */}
                  <div className="btt-map-info-card">
                    <div className="text-sm font-semibold text-slate-800 mb-2">
                      Hat {routeDetail.code}
                    </div>
                    <div className="btt-route-legend">
                      <div className="btt-legend-item">
                        <div className="btt-legend-line go"></div>
                        <span className="text-slate-600">Gidiş</span>
                      </div>
                      <div className="btt-legend-item">
                        <div className="btt-legend-line return"></div>
                        <span className="text-slate-600">Dönüş</span>
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-slate-500">
                      {routeDetail.stops_go.length} durak (gidiş)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!routeDetail && !loading && !error && (
          <div className="btt-card" data-testid="empty-state">
            <div className="btt-empty-state py-16">
              <Bus className="w-16 h-16 text-slate-300 mb-4" />
              <h3 className="text-xl font-semibold text-slate-700 mb-2">
                Hat Seçin
              </h3>
              <p className="text-slate-500 max-w-md">
                Yukarıdaki arama alanından hat numarası veya durak adı ile arama yapın,
                ardından "Hattı Getir" butonuna tıklayın.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ENTEGRASYON NOTLARI */}
      {/* 
        Bu bileşen mevcut kurumsal siteye aşağıdaki şekilde entegre edilebilir:
        
        1. HTML'de bir container div oluşturun:
           <div id="btt-bus-route-app"></div>
        
        2. React uygulamasını bu div'e mount edin:
           ReactDOM.render(<BusRouteDashboard />, document.getElementById('btt-bus-route-app'));
        
        3. CSS çakışmalarını önlemek için tüm stiller "btt-" prefix'i ile başlar.
        
        4. API Endpoint'leri:
           - GET /api/routes - Tüm hatların listesi
           - GET /api/routes/:id - Hat detayları
           
        5. REACT_APP_BACKEND_URL environment variable'ı API base URL'ini belirler.
      */}
    </div>
  );
}

// Leaflet Map Wrapper Component
function LeafletMapWrapper({ polylineGo, polylineReturn, stopsGo, stopsReturn, routeCode }) {
  const [MapComponent, setMapComponent] = useState(null);

  useEffect(() => {
    // Dynamic import for Leaflet to avoid SSR issues
    import("./LeafletMap").then((module) => {
      setMapComponent(() => module.default);
    });
  }, []);

  if (!MapComponent) {
    return (
      <div className="h-[500px] bg-slate-100 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <MapComponent
      polylineGo={polylineGo}
      polylineReturn={polylineReturn}
      stopsGo={stopsGo}
      stopsReturn={stopsReturn}
      routeCode={routeCode}
    />
  );
}
