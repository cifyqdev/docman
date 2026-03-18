import { FileText, Eye } from "lucide-react";
import type { DocumentListItem } from "../api/client";

interface Props {
  documents: DocumentListItem[];
  onSelect: (doc: DocumentListItem) => void;
}

const typeColors: Record<string, string> = {
  sozlesme: "bg-blue-100 text-blue-800",
  teklif: "bg-green-100 text-green-800",
  fatura: "bg-yellow-100 text-yellow-800",
  diger: "bg-gray-100 text-gray-800",
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function DocumentTable({ documents, onSelect }: Props) {
  if (documents.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
        <p className="text-lg font-medium">Dokuman bulunamadi</p>
        <p className="text-sm mt-1">Arama kriterlerinizi degistirmeyi deneyin</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-left text-gray-500">
            <th className="pb-3 font-medium">Dokuman Adi</th>
            <th className="pb-3 font-medium">Tip</th>
            <th className="pb-3 font-medium">Kategori</th>
            <th className="pb-3 font-medium">Boyut</th>
            <th className="pb-3 font-medium">Yukleyen</th>
            <th className="pb-3 font-medium">Tarih</th>
            <th className="pb-3 font-medium text-center">Goruntulenme</th>
          </tr>
        </thead>
        <tbody>
          {documents.map((doc) => (
            <tr
              key={doc.id}
              onClick={() => onSelect(doc)}
              className="border-b border-gray-100 hover:bg-blue-50 cursor-pointer transition-colors"
            >
              <td className="py-3 pr-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span className="font-medium text-gray-900">{doc.name}</span>
                </div>
                {doc.tags && (
                  <div className="flex gap-1 mt-1 flex-wrap">
                    {doc.tags.split(",").map((tag) => (
                      <span key={tag} className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded">
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </td>
              <td className="py-3 pr-4">
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${typeColors[doc.type] || typeColors.diger}`}>
                  {doc.type}
                </span>
              </td>
              <td className="py-3 pr-4 text-gray-600">{doc.category}</td>
              <td className="py-3 pr-4 text-gray-600">{formatSize(doc.size)}</td>
              <td className="py-3 pr-4 text-gray-600">{doc.uploadedBy}</td>
              <td className="py-3 pr-4 text-gray-600">{formatDate(doc.createdAt)}</td>
              <td className="py-3 text-center">
                <span className="inline-flex items-center gap-1 text-gray-500">
                  <Eye className="w-3 h-3" /> {doc.viewCount}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
