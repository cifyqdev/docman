import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import { fetchStats, type Stats } from "../api/client";

export default function StatsBar() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetchStats().then((res) => setStats(res.data));
  }, []);

  if (!stats) return null;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-3">
        <BarChart3 className="w-4 h-4" /> Genel Bakis
      </h3>
      <p className="text-2xl font-bold text-gray-900">{stats.totalDocs}</p>
      <p className="text-xs text-gray-500 mb-3">toplam dokuman</p>
      <div className="flex gap-2 flex-wrap">
        {stats.byType.map((t) => (
          <span key={t.type} className="text-xs px-2 py-1 bg-gray-100 rounded-full text-gray-700">
            {t.type}: {t.count}
          </span>
        ))}
      </div>
    </div>
  );
}
