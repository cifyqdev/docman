interface Props {
  type: string;
  category: string;
  onTypeChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
}

const types = [
  { value: "", label: "Tum Tipler" },
  { value: "sozlesme", label: "Sozlesme" },
  { value: "teklif", label: "Teklif" },
  { value: "fatura", label: "Fatura" },
  { value: "diger", label: "Diger" },
];

const categories = [
  { value: "", label: "Tum Kategoriler" },
  { value: "satis", label: "Satis" },
  { value: "satin-alma", label: "Satin Alma" },
  { value: "finans", label: "Finans" },
  { value: "hukuk", label: "Hukuk" },
  { value: "insan-kaynaklari", label: "Insan Kaynaklari" },
];

export default function FilterPanel({ type, category, onTypeChange, onCategoryChange }: Props) {
  return (
    <div className="flex gap-3 flex-wrap">
      <select
        value={type}
        onChange={(e) => onTypeChange(e.target.value)}
        className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {types.map((t) => (
          <option key={t.value} value={t.value}>{t.label}</option>
        ))}
      </select>
      <select
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {categories.map((c) => (
          <option key={c.value} value={c.value}>{c.label}</option>
        ))}
      </select>
    </div>
  );
}
