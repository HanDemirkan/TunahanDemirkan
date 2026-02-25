import { useState } from "react";
import { ArrowRight, ArrowLeft, MapPin, Circle } from "lucide-react";
import { ScrollArea } from "../ui/scroll-area";
import { cn } from "../../lib/utils";

export default function RouteMapTab({ stopsGo, stopsReturn }) {
  const [selectedStop, setSelectedStop] = useState(null);
  const [direction, setDirection] = useState("go"); // "go" or "return"

  const stops = direction === "go" ? stopsGo : stopsReturn;

  return (
    <div data-testid="route-map-content">
      {/* Direction Toggle */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setDirection("go")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-medium transition-all",
            direction === "go"
              ? "bg-[#0EA5E9] text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          )}
          data-testid="direction-go-btn"
        >
          <ArrowRight className="w-4 h-4" />
          Gidiş ({stopsGo.length} durak)
        </button>
        <button
          onClick={() => setDirection("return")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-medium transition-all",
            direction === "return"
              ? "bg-[#EF4444] text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          )}
          data-testid="direction-return-btn"
        >
          <ArrowLeft className="w-4 h-4" />
          Dönüş ({stopsReturn.length} durak)
        </button>
      </div>

      {/* Stops List */}
      <ScrollArea className="h-[350px] btt-scrollbar">
        <div className="space-y-1 pr-4">
          {stops.map((stop, index) => {
            const isFirst = index === 0;
            const isLast = index === stops.length - 1;
            const isSelected = selectedStop?.id === stop.id;

            return (
              <div
                key={`${stop.id}-${index}`}
                onClick={() => setSelectedStop(stop)}
                className={cn(
                  "btt-stop-item group",
                  isSelected && "active"
                )}
                data-testid={`stop-item-${index}`}
              >
                {/* Stop Line Indicator */}
                <div className="relative flex flex-col items-center mr-3">
                  {/* Line Above */}
                  {!isFirst && (
                    <div
                      className={cn(
                        "w-0.5 h-4 -mb-1",
                        direction === "go" ? "bg-[#0EA5E9]" : "bg-[#EF4444]"
                      )}
                    />
                  )}
                  
                  {/* Stop Marker */}
                  <div
                    className={cn(
                      "btt-stop-marker",
                      isFirst && "start",
                      isLast && "end",
                      !isFirst && !isLast && (direction === "go" ? "border-[#0EA5E9]" : "border-[#EF4444]")
                    )}
                  />
                  
                  {/* Line Below */}
                  {!isLast && (
                    <div
                      className={cn(
                        "w-0.5 h-4 -mt-1",
                        direction === "go" ? "bg-[#0EA5E9]" : "bg-[#EF4444]"
                      )}
                    />
                  )}
                </div>

                {/* Stop Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-800 truncate">
                      {stop.name}
                    </span>
                    {isFirst && (
                      <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">
                        Başlangıç
                      </span>
                    )}
                    {isLast && (
                      <span className="text-xs px-2 py-0.5 bg-red-100 text-red-700 rounded-full">
                        Son Durak
                      </span>
                    )}
                  </div>
                  {isSelected && (
                    <div className="text-xs text-slate-500 mt-0.5">
                      {stop.lat.toFixed(4)}, {stop.lon.toFixed(4)}
                    </div>
                  )}
                </div>

                {/* Stop Number */}
                <div className="flex items-center justify-center w-6 h-6 bg-slate-100 rounded-full text-xs font-medium text-slate-600 group-hover:bg-slate-200">
                  {index + 1}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
