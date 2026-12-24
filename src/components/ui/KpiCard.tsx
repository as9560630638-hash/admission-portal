import { TrendingUp, TrendingDown } from "lucide-react";

type Props = {
  title: string;
  value: string | number;
  sub?: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg?: string;
  trend?: { value: string; up: boolean };
  accent?: string;
};

export default function KpiCard({
  title, value, sub, icon: Icon,
  iconBg = "bg-blue-500/10",
  trend,
  accent = "text-blue-500",
}: Props) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100/80 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group">
      <div className="flex items-start justify-between mb-3">
        <div className={`${iconBg} p-2.5 rounded-xl transition-transform group-hover:scale-110`}>
          <Icon className={`w-5 h-5 ${accent}`} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${trend.up ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"}`}>
            {trend.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {trend.value}
          </div>
        )}
      </div>
      <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{title}</p>
      <p className="text-2xl font-bold text-gray-900 mt-1 leading-tight">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}
