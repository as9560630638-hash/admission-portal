import { TrendingUp, TrendingDown } from "lucide-react";

type Props = {
  title: string;
  value: string | number;
  sub?: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg?: string;
  trend?: { value: string; up: boolean };
};

export default function KpiCard({ title, value, sub, icon: Icon, iconBg = "bg-blue-100", trend }: Props) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-500 font-medium truncate">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1 truncate">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
        </div>
        <div className={`${iconBg} p-2.5 rounded-lg flex-shrink-0 ml-3`}>
          <Icon className="w-5 h-5 text-current opacity-70" />
        </div>
      </div>
      {trend && (
        <div className={`flex items-center gap-1 mt-3 text-xs font-medium ${trend.up ? "text-emerald-600" : "text-red-500"}`}>
          {trend.up ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
          {trend.value}
        </div>
      )}
    </div>
  );
}
