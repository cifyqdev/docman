import { useState, useRef } from "react";
import { Upload, X, AlertTriangle, CheckCircle } from "lucide-react";
import { uploadDocument, type DuplicateMatch } from "../api/client";
import axios from "axios";

interface DuplicateInfo {
  message: string;
  duplicates?: DuplicateMatch[];
}

interface Props {
  onClose: () => void;
  onUploaded: () => void;
}

export default function UploadModal({ onClose, onUploaded }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState("diger");
  const [category, setCategory] = useState("diger");
  const [tags, setTags] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [duplicateInfo, setDuplicateInfo] = useState<DuplicateInfo | null>(null);
  const [success, setSuccess] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError("");
    setDuplicateInfo(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("name", name || file.name);
    formData.append("type", type);
    formData.append("category", category);
    formData.append("tags", tags);
    formData.append("uploadedBy", "demo-user");

    try {
      await uploadDocument(formData);
      setSuccess(true);
      setTimeout(() => {
        onUploaded();
        onClose();
      }, 1500);
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        setDuplicateInfo(err.response.data as DuplicateInfo);
      } else if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Yukleme sirasinda bir hata olustu.");
      } else {
        setError("Yukleme sirasinda bir hata olustu.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Dokuman Yukle</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          <div className="flex flex-col items-center py-8 text-green-600">
            <CheckCircle className="w-12 h-12 mb-3" />
            <p className="font-medium">Dokuman basariyla yuklendi!</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-400 transition-colors"
            >
              <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
              {file ? (
                <p className="text-sm text-gray-700 font-medium">{file.name}</p>
              ) : (
                <p className="text-sm text-gray-500">Dosya secmek icin tiklayin</p>
              )}
              <input
                ref={fileRef}
                type="file"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setFile(f);
                    if (!name) setName(f.name.replace(/\.[^/.]+$/, ""));
                  }
                }}
              />
            </div>

            <input
              type="text"
              placeholder="Dokuman adi"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <div className="flex gap-3">
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
              >
                <option value="sozlesme">Sozlesme</option>
                <option value="teklif">Teklif</option>
                <option value="fatura">Fatura</option>
                <option value="diger">Diger</option>
              </select>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
              >
                <option value="satis">Satis</option>
                <option value="satin-alma">Satin Alma</option>
                <option value="finans">Finans</option>
                <option value="hukuk">Hukuk</option>
                <option value="insan-kaynaklari">Insan Kaynaklari</option>
                <option value="diger">Diger</option>
              </select>
            </div>

            <input
              type="text"
              placeholder="Etiketler (virgul ile ayirin)"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {duplicateInfo && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-amber-800">{duplicateInfo.message}</p>
                    {duplicateInfo.duplicates?.map((d) => (
                      <p key={d.id} className="text-xs text-amber-700 mt-1">
                        &bull; "{d.name}" - {d.uploadedBy} tarafindan yuklenmis
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {error && (
              <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>
            )}

            <button
              type="submit"
              disabled={!file || loading}
              className="w-full py-2.5 bg-blue-600 text-white rounded-lg font-medium text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Yukleniyor..." : "Yukle"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
