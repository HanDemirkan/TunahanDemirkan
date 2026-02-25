import { useState, useMemo } from "react";
import { Search, Bus, Loader2, ChevronDown } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../ui/popover";
import { cn } from "../../lib/utils";

export default function RouteSearch({ routes, selectedRouteId, onSelect, loading }) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const selectedRoute = useMemo(() => {
    return routes.find((route) => route.id === selectedRouteId);
  }, [routes, selectedRouteId]);

  // Group routes by region
  const groupedRoutes = useMemo(() => {
    const groups = {};
    routes.forEach((route) => {
      const region = route.region || "Diğer";
      if (!groups[region]) {
        groups[region] = [];
      }
      groups[region].push(route);
    });
    return groups;
  }, [routes]);

  const handleSelect = (routeId) => {
    onSelect(routeId);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          role="combobox"
          aria-expanded={open}
          className={cn(
            "w-full h-12 px-4 flex items-center justify-between",
            "bg-white border-2 border-slate-200 rounded-xl",
            "text-left text-base transition-all duration-200",
            "hover:border-slate-300 focus:border-[#0EA5E9] focus:outline-none",
            "focus:ring-2 focus:ring-[#0EA5E9]/20",
            loading && "opacity-60 cursor-not-allowed"
          )}
          disabled={loading}
          data-testid="route-search-trigger"
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
            {selectedRoute ? (
              <div className="flex items-center gap-2 min-w-0">
                <span className="btt-heading font-semibold text-[#0F172A]">
                  Hat {selectedRoute.code}
                </span>
                <span className="text-slate-400">—</span>
                <span className="text-slate-600 truncate">
                  {selectedRoute.name}
                </span>
              </div>
            ) : (
              <span className="text-slate-400">
                Hat no veya durak adı ile arayın...
              </span>
            )}
          </div>
          {loading ? (
            <Loader2 className="w-5 h-5 text-slate-400 animate-spin flex-shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0" />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent 
        className="w-[var(--radix-popover-trigger-width)] p-0" 
        align="start"
        sideOffset={8}
      >
        <Command className="rounded-xl">
          <CommandInput
            placeholder="Hat ara..."
            value={searchQuery}
            onValueChange={setSearchQuery}
            className="h-11"
            data-testid="route-search-input"
          />
          <CommandList className="max-h-[300px] btt-scrollbar">
            <CommandEmpty className="py-6 text-center text-sm text-slate-500">
              <Bus className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              Sonuç bulunamadı
            </CommandEmpty>
            {Object.entries(groupedRoutes).map(([region, regionRoutes]) => (
              <CommandGroup key={region} heading={region} className="px-2">
                {regionRoutes.map((route) => (
                  <CommandItem
                    key={route.id}
                    value={`${route.code} ${route.name} ${route.region || ""}`}
                    onSelect={() => handleSelect(route.id)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer",
                      "aria-selected:bg-[#0EA5E9]/10",
                      selectedRouteId === route.id && "bg-[#0EA5E9]/10"
                    )}
                    data-testid={`route-option-${route.code}`}
                  >
                    <div className="flex items-center justify-center w-10 h-10 bg-slate-100 rounded-lg flex-shrink-0">
                      <span className="btt-heading font-bold text-[#0F172A]">
                        {route.code}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-slate-800 truncate">
                        {route.name}
                      </div>
                      {route.region && (
                        <div className="text-xs text-slate-500">
                          {route.region}
                        </div>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
