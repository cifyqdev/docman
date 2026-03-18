import { useEffect, useState } from "react";
import { ArrowLeft, FileText, Calendar, User, HardDrive, Hash, Tag } from "lucide-react";
import { fetchDocument, type DocumentDetail as DocDetail } from "../api/client";

interface Props {
  documentId: number;
  onBack: () => void;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

export default function DocumentDetail({ documentId, onBack }: Props) {
  const [doc, setDoc] = useState<DocDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchDocument(documentId, "demo-user")
      .then((res) => { if (!cancelled) setDoc(res.data); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [documentId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Dokuman bulunamadi.</p>
        <button onClick={onBack} className="mt-3 text-blue-600 hover:underline text-sm">
          Geri don
        </button>
      </div>
    );
  }

  const info = [
    { icon: FileText, label: "Dosya Adi", value: doc.originalFileName },
    { icon: Tag, label: "Tip", value: doc.type },
    { icon: Tag, label: "Kategori", value: doc.category },
    { icon: HardDrive, label: "Boyut", value: formatSize(doc.size) },
    { icon: User, label: "Yukleyen", value: doc.uploadedBy },
    { icon: Calendar, label: "Yukleme Tarihi", value: new Date(doc.createdAt).toLocaleString("tr-TR") },
    { icon: Hash, label: "Hash (SHA-256)", value: doc.hash.substring(0, 16) + "..." },
  ];

  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900 mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Listeye don
      </button>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-semibold mb-1">{doc.name}</h2>
        <p className="text-sm text-gray-500 mb-6">{doc.viewCount} kez goruntulendi</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {info.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <Icon className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-500">{label}</p>
                <p className="text-sm font-medium text-gray-800 break-all">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {doc.tags && (
          <div className="mt-4">
            <p className="text-xs text-gray-500 mb-2">Etiketler</p>
            <div className="flex gap-1.5 flex-wrap">
              {doc.tags.split(",").map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-1 text-xs bg-blue-50 text-blue-700 rounded-full"
                >
                  {tag.trim()}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
