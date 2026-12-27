import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const FILE_BADGE_STYLES = {
  PDF: 'bg-rose-50 text-rose-600 border-rose-200',
  DOCX: 'bg-blue-50 text-blue-700 border-blue-200',
  PPTX: 'bg-amber-50 text-amber-700 border-amber-200',
  IMAGE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  NOTE: 'bg-[#e2f6f8] text-[#007381] border-[#bde7eb]',
};

export function DocumentsPage({ onBack }) {
  const { activeStudent, documents, downloadDocumentUrl, showToast } = useApp();
  const [previewDoc, setPreviewDoc] = useState(null);

  const myDocuments = useMemo(() => {
    return documents.filter(
      (doc) => doc.batch === 'All Batches' || doc.batch === activeStudent.batch
    );
  }, [documents, activeStudent.batch]);

  const handleDownload = async (doc) => {
    if (doc.storagePath) {
      try {
        const signedUrl = await downloadDocumentUrl(doc);
        if (signedUrl) {
          window.open(signedUrl, '_blank', 'noopener,noreferrer');
          showToast(`Opening ${doc.fileName || doc.title}`);
          return;
        }
      } catch (err) {
        showToast(err.message || 'Unable to open document', 'error');
        return;
      }
    }
    if (doc.externalUrl) {
      window.open(doc.externalUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    const blob = new Blob([doc.contentText || `${doc.title}\n\n${doc.description}`], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = doc.fileName || `${doc.title.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Downloaded "${doc.title}"`);
  };

  return (
    <div className="flex flex-col flex-1 bg-[#f5fafb] relative">
      {/* Header */}
      <div className="sf-header-gradient px-4 pt-5 pb-6 rounded-b-[28px] relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-[#26c6da]/25 pointer-events-none" />
        <div className="flex items-center gap-3 relative z-10">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
            aria-label="Back"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-[18px] font-extrabold text-white">Documents</h1>
            <p className="text-[11.5px] text-[#c5f4f7] font-medium">
              Shared with {activeStudent.batch} & All Batches
            </p>
          </div>
        </div>
      </div>

      {/* Document Cards */}
      <div className="px-4 py-5 space-y-3.5 flex-1">
        {myDocuments.length === 0 ? (
          <div className="bg-white rounded-[22px] p-8 text-center border border-[#e3f2f4] sf-card-shadow">
            <div className="w-12 h-12 rounded-2xl bg-[#eaf6f7] text-[#008996] flex items-center justify-center mx-auto mb-3">
              <FolderOpen className="w-6 h-6" />
            </div>
            <p className="text-[14px] font-bold text-[#0b2c4d]">No documents yet</p>
            <p className="text-[12px] text-slate-400 mt-1">
              Study notes and worksheets sent by staff to {activeStudent.batch} will appear here.
            </p>
          </div>
        ) : (
          myDocuments.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-[22px] p-4 sf-card-shadow border border-[#e4f2f4] animate-fade-in"
            >
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#e3f5f7] text-[#007c8a] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-1.5 mb-1">
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                        FILE_BADGE_STYLES[doc.fileType] || FILE_BADGE_STYLES.NOTE
                      }`}
                    >
                      {doc.fileType || 'FILE'}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#edf6f8] text-[#0b2c4d]">
                      {doc.batch}
                    </span>
                  </div>
                  <h3 className="text-[14px] font-extrabold text-[#0b2c4d] leading-snug">
                    {doc.title}
                  </h3>
                  <p className="text-[12px] text-slate-500 mt-1 leading-relaxed">
                    {doc.description}
                  </p>
                  <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#eff6f7]">
                    <div className="text-[10.5px] text-slate-400 font-medium">
                      <span className="text-[#0b2c4d]/75 font-semibold">{doc.uploadedBy}</span> •{' '}
                      {doc.uploadedAt}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="p-1.5 rounded-xl bg-[#f1f9fa] hover:bg-[#dff2f4] text-[#007381] transition-colors cursor-pointer"
                        title="Preview"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownload(doc)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#0b2c4d] hover:bg-[#007381] text-white text-[11px] font-bold transition-colors cursor-pointer"
                      >
                        {doc.externalUrl ? (
                          <ExternalLink className="w-3.5 h-3.5" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                        {doc.externalUrl ? 'Open' : 'Get'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Document Preview Modal */}
      {previewDoc && (
        <div className="absolute inset-0 bg-[#0b2c4d]/45 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl w-full shadow-2xl border border-[#d6ecef] overflow-hidden animate-fade-in">
            <div className="px-5 py-4 bg-[#f4fbfc] border-b border-[#e3f2f4] flex items-start justify-between gap-2">
              <div>
                <p className="text-[10.5px] font-bold text-[#008996] uppercase tracking-wider">
                  {previewDoc.batch} • {previewDoc.fileType}
                </p>
                <h4 className="text-[15px] font-extrabold text-[#0b2c4d] mt-0.5">
                  {previewDoc.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="p-1.5 rounded-full hover:bg-white cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <div className="p-5 max-h-72 overflow-y-auto">
              <p className="text-xs text-slate-600 mb-3">{previewDoc.description}</p>
              <pre className="whitespace-pre-wrap text-[11.5px] font-sans leading-relaxed bg-[#f5fafb] border border-[#dfeff1] rounded-2xl p-3.5 text-[#0b2c4d]">
                {previewDoc.contentText ||
                  `File attached: ${previewDoc.fileName || previewDoc.title}\nUse the download button below to open or save this document.`}
              </pre>
            </div>
            <div className="px-5 py-3.5 bg-[#f9fdfe] border-t border-[#e8f3f5] flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="px-4 py-2 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleDownload(previewDoc)}
                className="px-4 py-2 rounded-full sf-btn-gradient text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
