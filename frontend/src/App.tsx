import { useState, useEffect, useCallback } from "react";
import { Plus, FileText } from "lucide-react";
import SearchBar from "./components/SearchBar";
import FilterPanel from "./components/FilterPanel";
import DocumentTable from "./components/DocumentTable";
import Pagination from "./components/Pagination";
import UploadModal from "./components/UploadModal";
import DocumentDetail from "./components/DocumentDetail";
import RecentViews from "./components/RecentViews";
import StatsBar from "./components/StatsBar";
import { fetchDocuments, type DocumentListItem, type PagedResult } from "./api/client";

function App() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PagedResult<DocumentListItem> | null>(null);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<number | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, pageSize: 10 };
      if (search) params.q = search;
      if (type) params.type = type;
      if (category) params.category = category;
      const res = await fetchDocuments(params);
      setData(res.data);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [search, type, category, page]);

  useEffect(() => {
    const timer = setTimeout(loadDocuments, 300); // debounce search
    return () => clearTimeout(timer);
  }, [loadDocuments]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, type, category]);

  if (selectedDocId !== null) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="max-w-6xl mx-auto flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-600" />
            <h1 className="text-lg font-bold text-gray-900">DocMan</h1>
          </div>
        </header>
        <main className="max-w-6xl mx-auto px-6 py-6">
          <DocumentDetail
            documentId={selectedDocId}
            onBack={() => {
              setSelectedDocId(null);
              setRefreshKey((k) => k + 1);
              loadDocuments();
            }}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-600" />
            <h1 className="text-lg font-bold text-gray-900">DocMan</h1>
            <span className="text-xs text-gray-400 ml-1">Dokuman Yonetim Sistemi</span>
          </div>
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" /> Yukle
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            <StatsBar />
            <RecentViews
              userId="demo-user"
              onSelect={(id) => setSelectedDocId(id)}
              refreshKey={refreshKey}
            />
          </div>

          {/* Main content */}
          <div className="lg:col-span-3">
            <div className="space-y-4">
              <SearchBar value={search} onChange={setSearch} />
              <FilterPanel
                type={type}
                category={category}
                onTypeChange={setType}
                onCategoryChange={setCategory}
              />

              <div className="bg-white rounded-xl border border-gray-200 p-4">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                  </div>
                ) : data ? (
                  <>
                    <DocumentTable
                      documents={data.items}
                      onSelect={(doc) => setSelectedDocId(doc.id)}
                    />
                    <Pagination
                      page={data.page}
                      totalPages={data.totalPages}
                      totalCount={data.totalCount}
                      onPageChange={setPage}
                    />
                  </>
                ) : (
                  <div className="text-center py-12 text-red-500">
                    Veriler yuklenirken bir hata olustu. Lutfen sayfayi yenileyin.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onUploaded={() => {
            loadDocuments();
            setRefreshKey((k) => k + 1);
          }}
        />
      )}
    </div>
  );
}

export default App;
