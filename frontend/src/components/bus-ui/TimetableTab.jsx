import { useMemo } from "react";
import { ArrowRight, ArrowLeft, Clock } from "lucide-react";

export default function TimetableTab({ timesGo, timesReturn }) {
  // Get current time to highlight past/next times
  const currentTime = useMemo(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  }, []);

  const getTimeStatus = (time) => {
    if (time < currentTime) return "past";
    
    // Find next departure
    const futureTimes = timesGo.filter((t) => t >= currentTime);
    if (futureTimes.length > 0 && time === futureTimes[0]) return "next";
    
    return "future";
  };

  const getTimeStatusReturn = (time) => {
    if (time < currentTime) return "past";
    
    const futureTimes = timesReturn.filter((t) => t >= currentTime);
    if (futureTimes.length > 0 && time === futureTimes[0]) return "next";
    
    return "future";
  };

  return (
    <div className="space-y-8" data-testid="timetable-content">
      {/* Go Times */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="btt-direction-badge go">
            <ArrowRight className="w-3.5 h-3.5" />
            Gidiş
          </div>
          <span className="text-sm text-slate-500">
            {timesGo.length} sefer
          </span>
        </div>
        
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
          {timesGo.map((time, index) => {
            const status = getTimeStatus(time);
            return (
              <div
                key={`go-${index}`}
                className={`btt-time-chip ${status}`}
                data-testid={`time-go-${index}`}
              >
                {time}
              </div>
            );
          })}
        </div>
      </div>

      {/* Return Times */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="btt-direction-badge return">
            <ArrowLeft className="w-3.5 h-3.5" />
            Dönüş
          </div>
          <span className="text-sm text-slate-500">
            {timesReturn.length} sefer
          </span>
        </div>
        
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
          {timesReturn.map((time, index) => {
            const status = getTimeStatusReturn(time);
            return (
              <div
                key={`return-${index}`}
                className={`btt-time-chip ${status}`}
                data-testid={`time-return-${index}`}
              >
                {time}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 pt-4 border-t border-slate-100">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <div className="w-4 h-4 rounded bg-[#0EA5E9]"></div>
          <span>Sıradaki sefer</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <div className="w-4 h-4 rounded bg-slate-200 opacity-50"></div>
          <span>Geçmiş sefer</span>
        </div>
      </div>
    </div>
  );
}
