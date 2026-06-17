import { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, Search, Filter, Trash2, CheckCircle, Loader, AlertCircle, CloudUpload, X, Loader2 } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import { documentsApi } from '../services/api';
import type { UploadedDocument } from '../types';

const statusConfig: Record<string, any> = {
  ready: { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-400/10', label: 'Ready' },
  processing: { icon: Loader, color: 'text-lumina-primary-container', bg: 'bg-lumina-primary-container/10', label: 'Processing' },
  error: { icon: AlertCircle, color: 'text-lumina-error', bg: 'bg-lumina-error/10', label: 'Error' },
  indexed: { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-400/10', label: 'Ready' },
};

export default function UploadNotes() {
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadingFile, setUploadingFile] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Derive subjects dynamically from documents
  const subjects = ['All', ...Array.from(new Set(documents.map(d => d.subject)))].filter(Boolean);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const res = await documentsApi.list();
      setDocuments(res.data);
    } catch (err) {
      console.error('Failed to fetch documents', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;
    try {
      await documentsApi.delete(id);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      console.error('Failed to delete document', err);
    }
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setUploadingFile(file.name);
      setUploadProgress(10); // Start progress indication

      const subject = prompt('Enter a subject for this document:') || 'Uncategorized';

      try {
        setUploadProgress(50); // Mid-way indicator (fake, just for UX)
        await documentsApi.upload(file, subject);
        setUploadProgress(100);
        await fetchDocuments();
      } catch (err) {
        console.error('Failed to upload document', err);
        alert('Failed to upload document');
      } finally {
        setTimeout(() => {
          setUploadingFile(null);
          setUploadProgress(null);
        }, 1000);
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
      'application/vnd.ms-powerpoint': ['.pptx'],
    },
    maxSize: 50 * 1024 * 1024, // 50MB
    multiple: false,
  });

  const filtered = documents.filter((d) => {
    const matchesSearch = d.filename.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubject = selectedSubject === 'All' || d.subject === selectedSubject;
    return matchesSearch && matchesSubject;
  });

  const formatSize = (bytes: number) => {
    if (!bytes) return '0 KB';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-lumina-primary-container" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-geist text-headline-lg text-lumina-on-surface">Upload Notes</h1>
        <p className="text-body-md text-lumina-on-surface-variant mt-1">Upload your study materials for AI processing</p>
      </div>

      {/* Upload Zone */}
      <div
        {...getRootProps()}
        className={`glass-card p-10 text-center cursor-pointer transition-all duration-300 ${
          isDragActive
            ? 'border-lumina-primary-container !border-2 shadow-glow bg-lumina-secondary-container/10'
            : 'hover:border-lumina-outline-variant/50'
        }`}
        id="upload-dropzone"
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${
            isDragActive ? 'bg-lumina-primary-container/20' : 'bg-lumina-secondary-container/20'
          }`}>
            <CloudUpload size={32} className={isDragActive ? 'text-lumina-primary-container animate-bounce' : 'text-lumina-on-surface-variant'} />
          </div>
          <p className="text-body-lg font-medium text-lumina-on-surface mb-2">
            {isDragActive ? 'Drop your file here' : 'Drop your files here or click to browse'}
          </p>
          <p className="text-body-sm text-lumina-on-surface-variant">
            Supports PDF, DOCX, TXT, PPTX — Max 50MB
          </p>
        </div>
      </div>

      {/* Upload Progress */}
      {uploadingFile && (
        <GlassCard className="p-4">
          <div className="flex items-center gap-4">
            <Loader size={20} className="text-lumina-primary-container animate-spin" />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <p className="text-body-sm text-lumina-on-surface">{uploadingFile}</p>
                <span className="text-label-sm text-lumina-primary-container">{Math.round(uploadProgress || 0)}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-bar-fill" style={{ width: `${uploadProgress || 0}%` }} />
              </div>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-lumina-outline" />
          <input
            type="text"
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-9"
            id="doc-search"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide">
          {subjects.map((s) => (
            <button
              key={s}
              onClick={() => setSelectedSubject(s)}
              className={`tag whitespace-nowrap transition-all ${
                selectedSubject === s
                  ? 'bg-lumina-primary-container text-lumina-background'
                  : 'hover:bg-lumina-secondary-container/50'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Document Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-full p-8 text-center text-lumina-on-surface-variant glass-panel">
            No documents found.
          </div>
        ) : (
          filtered.map((doc) => {
            const status = statusConfig[doc.status] || statusConfig.ready;
            const StatusIcon = status.icon;
            return (
              <GlassCard key={doc.id} className="p-5" id={`doc-${doc.id}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg bg-lumina-secondary-container/30 flex items-center justify-center flex-shrink-0">
                    <FileText size={20} className="text-lumina-primary-container" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full ${status.bg} ${status.color}`}>
                      <StatusIcon size={10} className={doc.status === 'processing' ? 'animate-spin' : ''} />
                      {status.label}
                    </span>
                    <button onClick={() => handleDelete(doc.id)} className="text-lumina-outline hover:text-lumina-error transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="text-body-sm font-medium text-lumina-on-surface truncate mb-1">{doc.filename}</p>
                <div className="flex items-center gap-3 text-label-sm text-lumina-on-surface-variant">
                  <span>{doc.page_count || 0} pages</span>
                  <span>•</span>
                  <span>{formatSize(doc.size_bytes)}</span>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <span className="tag text-[10px]">{doc.subject}</span>
                  <span className="text-[10px] text-lumina-outline">{doc.upload_date}</span>
                </div>
                {doc.chunk_count && (
                  <p className="text-[10px] text-lumina-outline mt-2">{doc.chunk_count} chunks indexed</p>
                )}
              </GlassCard>
            );
          })
        )}
      </div>
    </div>
  );
}
