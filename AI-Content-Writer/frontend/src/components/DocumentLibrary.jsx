import { useEffect, useState } from "react";
import {
  FileText,
  Trash2,
  Clock,
  RefreshCw,
  FolderOpen,
} from "lucide-react";

const API_URL = "https://ai-content-writer-q2a5.onrender.com/api/documents";

function DocumentLibrary({
  onOpenDocument,
  title = "My Documents",
}) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load documents");
      }

      setDocuments(Array.isArray(data) ? data : data.documents || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this document?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setDocuments((prev) =>
        prev.filter((doc) => doc._id !== id)
      );
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <RefreshCw className="animate-spin text-blue-600" />
        <span className="ml-3 text-gray-500">
          Loading documents...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {title}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Manage all your saved content.
          </p>
        </div>

        <button
          onClick={fetchDocuments}
          className="flex items-center gap-2 px-4 py-2 border rounded-lg text-sm hover:bg-gray-50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {error && (
        <p className="text-red-500 bg-red-50 p-3 rounded-lg">
          {error}
        </p>
      )}

      {documents.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-100 rounded-2xl">
          <FolderOpen
            size={45}
            className="mx-auto text-gray-300 mb-4"
          />

          <h3 className="text-lg font-semibold text-gray-800">
            No documents found
          </h3>

          <p className="text-sm text-gray-500 mt-2">
            Generate and save your first document to see it here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {documents.map((doc) => (
            <div
              key={doc._id}
              className="bg-white border border-gray-100 rounded-xl p-5 hover:shadow-md transition"
            >
              <div className="flex justify-between items-start">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <FileText className="text-blue-600" size={22} />
                </div>

                <button
                  onClick={() => handleDelete(doc._id)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                  title="Delete document"
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <h3 className="font-semibold text-gray-900 mt-4 truncate">
                {doc.title || "Untitled Document"}
              </h3>

              <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                {doc.topic}
              </p>

              <div className="flex items-center gap-3 text-xs text-gray-400 mt-4">
                <span className="capitalize">
                  {doc.contentType}
                </span>

                <span>
                  {doc.wordCount || 0} words
                </span>
              </div>

              <div className="flex items-center gap-1 text-xs text-gray-400 mt-3">
                <Clock size={13} />
                {new Date(
                  doc.updatedAt || doc.createdAt
                ).toLocaleDateString()}
              </div>

              <button
                onClick={() => onOpenDocument(doc)}
                className="w-full mt-5 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
              >
                <FolderOpen size={16} />
                Open Document
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DocumentLibrary;
