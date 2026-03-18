import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { fetchRecentViews } from "../api/client";

interface RecentView {
  id: number;
  name: string;
  type: string;
  viewedAt: string;
}

interface Props {
  userId: string;
  onSelect: (id: number) => void;
  refreshKey: number;
}

export default function RecentViews({ userId, onSelect, refreshKey }: Props) {
  const [views, setViews] = useState<RecentView[]>([]);

  useEffect(() => {
    fetchRecentViews(userId).then((res) => setViews(res.data));
  }, [userId, refreshKey]);

  if (views.length === 0) return null;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-3">
        <Clock className="w-4 h-4" /> Son Goruntulenenler
      </h3>
      <div className="space-y-1">
        {views.map((v) => (
          <button
            key={v.id + v.viewedAt}
            onClick={() => onSelect(v.id)}
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 text-sm transition-colors"
          >
            <span className="font-medium text-gray-800">{v.name}</span>
            <span className="text-xs text-gray-400 ml-2">{v.type}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
