import { Bus, Clock, MapPin } from "lucide-react";
import { Badge } from "../ui/badge";

export default function RouteInfoCard({ route }) {
  return (
    <div className="btt-card p-5" data-testid="route-info-card">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Route Info */}
        <div className="flex items-center gap-4">
          {/* Route Number Badge */}
          <div className="flex items-center justify-center w-16 h-16 bg-[#0F172A] rounded-xl flex-shrink-0">
            <span className="btt-heading text-2xl font-bold text-white">
              {route.code}
            </span>
          </div>
          
          {/* Route Details */}
          <div>
            <h2 className="btt-heading text-xl font-semibold text-[#0F172A] mb-1">
              {route.name}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
              {route.region && (
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  <span>{route.region}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                <span>{route.working_hours}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Badges */}
        <div className="flex items-center gap-3">
          <Badge 
            variant="outline" 
            className="px-3 py-1.5 text-sm font-medium border-[#0EA5E9]/30 text-[#0EA5E9] bg-[#0EA5E9]/5"
          >
            <Bus className="w-3.5 h-3.5 mr-1.5" />
            {route.stops_go.length} Durak (Gidiş)
          </Badge>
          <Badge 
            variant="outline" 
            className="px-3 py-1.5 text-sm font-medium border-slate-200 text-slate-600 bg-slate-50"
          >
            {route.times_go.length} Sefer/Gün
          </Badge>
        </div>
      </div>
    </div>
  );
}
