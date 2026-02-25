import { User, GraduationCap, CreditCard, Info } from "lucide-react";

export default function FareTab({ fare }) {
  const fareCards = [
    {
      id: "full",
      title: "Tam Bilet",
      price: fare.full,
      icon: User,
      description: "Genel yolcu tarifesi",
      featured: false,
      color: "slate",
    },
    {
      id: "student",
      title: "Öğrenci",
      price: fare.student,
      icon: GraduationCap,
      description: "Öğrenci kartı ile geçerli",
      featured: true,
      color: "sky",
    },
    {
      id: "pass",
      title: "Aylık Abonman",
      price: fare.monthly_pass,
      icon: CreditCard,
      description: "30 gün sınırsız kullanım",
      featured: false,
      color: "slate",
    },
  ];

  return (
    <div data-testid="fare-content">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {fareCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className={`btt-fare-card ${card.featured ? "featured" : ""}`}
              data-testid={`fare-card-${card.id}`}
            >
              {/* Icon */}
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
                  card.featured
                    ? "bg-[#0EA5E9]/10 text-[#0EA5E9]"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <Icon className="w-6 h-6" />
              </div>

              {/* Title */}
              <h3 className="font-semibold text-slate-800 mb-1">{card.title}</h3>

              {/* Price */}
              <div className="flex items-baseline gap-1 mb-2">
                <span className="btt-heading text-3xl font-bold text-[#0F172A]">
                  {card.price.toFixed(2)}
                </span>
                <span className="text-slate-500 text-sm">TL</span>
              </div>

              {/* Description */}
              <p className="text-sm text-slate-500">{card.description}</p>

              {/* Featured Badge */}
              {card.featured && (
                <div className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#0EA5E9] bg-[#0EA5E9]/10 px-2 py-1 rounded-full">
                  En Popüler
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Additional Info */}
      {fare.description && (
        <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl">
          <Info className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-medium text-slate-700 mb-1">Bilgi</h4>
            <p className="text-sm text-slate-500">{fare.description}</p>
          </div>
        </div>
      )}

      {/* Payment Methods */}
      <div className="mt-6 pt-6 border-t border-slate-100">
        <h4 className="font-medium text-slate-700 mb-3">Ödeme Yöntemleri</h4>
        <div className="flex flex-wrap gap-2">
          {["Balıkesir Kart", "Nakit", "Temassız Ödeme", "QR Kod"].map((method) => (
            <span
              key={method}
              className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-sm"
            >
              {method}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
