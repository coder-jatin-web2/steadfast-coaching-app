import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, FileText, Paperclip, Send, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function StaffDocuments() {
  const { batches, documents, sendDocument, deleteDocument, downloadDocumentUrl, showToast } =
    useApp();
  const [filterBatch, setFilterBatch] = useState('All');
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    title: '',
    batch: batches[batches.length - 1] || 'Advanced Batch',
    fileType: 'PDF',
    description: '',
    externalUrl: '',
    contentText: '',
    fileName: '',
    fileSize: '',
    fileObject: null,
  });

  useEffect(() => {
    if (filterBatch !== 'All' && filterBatch !== 'All Batches' && !batches.includes(filterBatch)) {
      setFilterBatch('All');
    }
    if (form.batch !== 'All Batches' && !batches.includes(form.batch) && batches.length > 0) {
      setForm((prev) => ({ ...prev, batch: batches[0] }));
    }
  }, [batches, filterBatch, form.batch]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toUpperCase() || 'FILE';
    const mappedType = ['PDF', 'DOCX', 'PPTX'].includes(ext)
      ? ext
      : file.type.startsWith('image/')
      ? 'IMAGE'
      : 'NOTE';
    const sizeLabel =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;

    setForm((prev) => ({
      ...prev,
      fileName: file.name,
      fileSize: sizeLabel,
      fileType: mappedType,
      fileObject: file,
    }));
    showToast(`Attached ${file.name}`);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await sendDocument({
      title: form.title.trim(),
      batch: form.batch,
      fileType: form.fileType,
      description: form.description.trim() || `Shared study material for ${form.batch}.`,
      externalUrl: form.externalUrl.trim(),
      contentText:
        form.contentText.trim() ||
        `STEADFAST ENGLISH SPEAKING CLASSES\n${form.title.trim()}\nBatch: ${form.batch}\n\n${form.description.trim()}`,
      fileName: form.fileName || `${form.title.trim().replace(/\s+/g, '_')}.txt`,
      fileSize: form.fileSize || 'Note',
      fileObject: form.fileObject,
    });
    setForm({
      title: '',
      batch: form.batch,
      fileType: 'PDF',
      description: '',
      externalUrl: '',
      contentText: '',
      fileName: '',
      fileSize: '',
      fileObject: null,
    });
    if (fileRef.current) fileRef.current.value = '';
  };

  const visibleDocs = useMemo(() => {
    return filterBatch === 'All'
      ? documents
      : documents.filter((d) => d.batch === filterBatch);
  }, [documents, filterBatch]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-fade-in">
      {/* Send Document Form */}
      <form
        onSubmit={handleSend}
        className="lg:col-span-5 bg-white rounded-[24px] p-5 sf-card-shadow border border-[#e1f1f3] h-fit space-y-3.5"
      >
        <div>
          <h2 className="text-[17px] font-extrabold text-[#0b2c4d]">Send Document to Batch</h2>
          <p className="text-xs text-slate-500">
            Select a target batch so only those students receive the material.
          </p>
        </div>

        <div>
          <label className="text-[11px] font-bold uppercase text-slate-500">Document Title</label>
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Debate Practice Sheet Week 4"
            className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3.5 py-2.5 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] font-bold uppercase text-slate-500">Target Batch</label>
            <select
              value={form.batch}
              onChange={(e) => setForm({ ...form, batch: e.target.value })}
              className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-bold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
            >
              {batches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
              <option value="All Batches">All Batches</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-bold uppercase text-slate-500">Type</label>
            <select
              value={form.fileType}
              onChange={(e) => setForm({ ...form, fileType: e.target.value })}
              className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-bold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
            >
              {['PDF', 'DOCX', 'PPTX', 'IMAGE', 'NOTE'].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="text-[11px] font-bold uppercase text-slate-500">Description</label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Short instructions for students..."
            className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3.5 py-2 text-xs font-medium text-[#0b2c4d] outline-none focus:border-[#0092a1]"
          />
        </div>

        <div>
          <label className="text-[11px] font-bold uppercase text-slate-500">
            Attach File (optional)
          </label>
          <label className="mt-1 flex items-center gap-2.5 rounded-xl border border-dashed border-[#85cfd6] bg-[#f1fafb] hover:bg-[#e5f5f7] px-3.5 py-3 cursor-pointer transition-colors">
            <Paperclip className="w-4 h-4 text-[#008996] shrink-0" />
            <span className="text-xs font-semibold text-[#0b2c4d] truncate">
              {form.fileName ? `${form.fileName} (${form.fileSize})` : 'Choose PDF, DOCX, PPTX, or Image'}
            </span>
            <input ref={fileRef} type="file" onChange={handleFileChange} className="hidden" />
          </label>
        </div>

        <div>
          <label className="text-[11px] font-bold uppercase text-slate-500">
            Text Notes / Preview Content (optional)
          </label>
          <textarea
            rows={2}
            value={form.contentText}
            onChange={(e) => setForm({ ...form, contentText: e.target.value })}
            placeholder="Paste key vocabulary, homework prompts, or cue lines..."
            className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3.5 py-2 text-xs font-medium text-[#0b2c4d] outline-none focus:border-[#0092a1]"
          />
        </div>

        <button
          type="submit"
          className="w-full sf-btn-gradient text-white font-bold text-sm py-3 rounded-full flex items-center justify-center gap-2 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          Send to {form.batch}
        </button>
      </form>

      {/* Sent Documents Library */}
      <div className="lg:col-span-7 bg-white rounded-[24px] p-5 sf-card-shadow border border-[#e1f1f3]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-[16px] font-extrabold text-[#0b2c4d]">
            Sent Documents ({visibleDocs.length})
          </h3>
          <div className="flex items-center gap-1.5 flex-wrap">
            {['All', ...batches, 'All Batches'].map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setFilterBatch(b)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                  filterBatch === b
                    ? 'bg-[#0b2c4d] text-white'
                    : 'bg-[#f1f9fa] text-[#007381] hover:bg-[#e1f2f4]'
                }`}
              >
                {b === 'All Batches' ? 'Broadcast' : b.replace(' Batch', '')}
              </button>
            ))}
          </div>
        </div>

        {visibleDocs.length === 0 ? (
          <p className="text-center text-sm text-slate-400 py-10">
            No documents sent to this batch yet.
          </p>
        ) : (
          <div className="space-y-3">
            {visibleDocs.map((doc) => (
              <div
                key={doc.id}
                className="flex items-start gap-3 p-4 rounded-2xl bg-[#f8fcfd] border border-[#dfeff1]"
              >
                <div className="w-10 h-10 rounded-xl bg-[#e1f4f6] text-[#007381] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-1.5 mb-1">
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#dff5f7] text-[#007381]">
                      {doc.fileType}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#eaf0f6] text-[#0b2c4d]">
                      {doc.batch}
                    </span>
                    <span className="text-[10.5px] text-slate-400">{doc.uploadedAt}</span>
                  </div>
                  <p className="text-sm font-extrabold text-[#0b2c4d]">{doc.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{doc.description}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      if (doc.storagePath) {
                        try {
                          const url = await downloadDocumentUrl(doc);
                          if (url) window.open(url, '_blank', 'noopener,noreferrer');
                        } catch (err) {
                          showToast(err.message || 'Unable to open file', 'error');
                        }
                      } else if (doc.externalUrl) {
                        window.open(doc.externalUrl, '_blank', 'noopener,noreferrer');
                      } else {
                        const blob = new Blob(
                          [doc.contentText || `${doc.title}\n\n${doc.description}`],
                          { type: 'text/plain;charset=utf-8' }
                        );
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = doc.fileName || `${doc.title}.txt`;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        URL.revokeObjectURL(url);
                      }
                    }}
                    className="p-2 rounded-xl bg-white hover:bg-[#e5f5f7] border border-[#dfeff1] text-[#007381] cursor-pointer"
                    title="Open / Download Document"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteDocument(doc.id)}
                    className="p-2 rounded-xl bg-white hover:bg-rose-50 border border-[#dfeff1] text-rose-600 cursor-pointer"
                    title="Delete Document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
