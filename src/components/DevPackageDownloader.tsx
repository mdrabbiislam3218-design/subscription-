import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, FileArchive, FolderArchive, Loader2, Package, X } from 'lucide-react';

interface PackageInfo {
  available: boolean;
  fullSourceMb: string;
  prodZipMb: string;
  prodTarMb: string;
}

type PackageType = 'source' | 'zip' | 'tar';

export const DevPackageDownloader: React.FC = () => {
  const [info, setInfo] = useState<PackageInfo | null>(null);
  const [open, setOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.location.pathname === '/download'
  );
  const [activeType, setActiveType] = useState<PackageType | null>(null);
  const [statusText, setStatusText] = useState<string>('');
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [readyFile, setReadyFile] = useState<{ url: string; filename: string; sizeMb: string } | null>(null);
  const readyUrlRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/package-info')
      .then(async (resp) => {
        if (!resp.ok) return null;
        const ct = resp.headers.get('content-type') || '';
        if (!ct.includes('application/json')) return null;
        return (await resp.json()) as PackageInfo;
      })
      .then((data) => {
        if (active && data?.available) {
          setInfo(data);
        }
      })
      .catch(() => {
        // Silent in static hosting
      });
    return () => {
      active = false;
      if (readyUrlRef.current) {
        window.URL.revokeObjectURL(readyUrlRef.current);
      }
    };
  }, []);

  if (!info?.available) {
    return null;
  }

  const triggerBlobSave = (blobUrl: string, filename: string) => {
    const anchor = document.createElement('a');
    anchor.href = blobUrl;
    anchor.download = filename;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    window.setTimeout(() => {
      anchor.remove();
    }, 1000);
  };

  const handleChunkedDownload = async (type: PackageType) => {
    if (activeType) return;
    setActiveType(type);
    setErrorText(null);
    setProgressPercent(0);
    setStatusText('প্যাকেজ তৈরি হচ্ছে, একটু অপেক্ষা করুন...');

    if (readyUrlRef.current) {
      window.URL.revokeObjectURL(readyUrlRef.current);
      readyUrlRef.current = null;
    }
    setReadyFile(null);

    try {
      const prepResp = await fetch('/api/package-prepare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      });
      const prepData = (await prepResp.json().catch(() => null)) as {
        ok?: boolean;
        id?: string;
        filename?: string;
        mimeType?: string;
        totalBytes?: number;
        totalChunks?: number;
        message?: string;
      } | null;

      if (!prepResp.ok || !prepData?.ok || !prepData.id || !prepData.totalChunks || !prepData.totalBytes) {
        throw new Error(prepData?.message || 'প্যাকেজ প্রস্তুত করা যায়নি।');
      }

      const { id, filename = 'netzenbd-package.zip', mimeType = 'application/zip', totalBytes, totalChunks } = prepData;
      const chunks: ArrayBuffer[] = [];
      let loadedBytes = 0;
      const totalMb = (totalBytes / 1000000).toFixed(1);

      for (let i = 0; i < totalChunks; i++) {
        setStatusText(`ডাউনলোড হচ্ছে (${(loadedBytes / 1000000).toFixed(1)} / ${totalMb} MB)...`);
        const chunkResp = await fetch(`/api/package-chunk/${encodeURIComponent(id)}/${i}`, {
          cache: 'no-store'
        });
        if (!chunkResp.ok) {
          throw new Error(`ডাউনলোড অসম্পূর্ণ হয়েছে (অংশ ${i + 1}/${totalChunks})। আবার চেষ্টা করুন।`);
        }
        const buf = await chunkResp.arrayBuffer();
        chunks.push(buf);
        loadedBytes += buf.byteLength;
        setProgressPercent(Math.min(100, Math.round((loadedBytes / totalBytes) * 100)));
      }

      setStatusText('ফাইল সেভ হচ্ছে...');
      const blob = new Blob(chunks, { type: mimeType });
      const blobUrl = window.URL.createObjectURL(blob);
      readyUrlRef.current = blobUrl;
      const finalMb = (blob.size / 1000000).toFixed(1);

      setReadyFile({ url: blobUrl, filename, sizeMb: finalMb });
      triggerBlobSave(blobUrl, filename);
      setStatusText(`সম্পন্ন (${finalMb} MB)`);

      fetch(`/api/package-chunk/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
    } catch (err: any) {
      setErrorText(err?.message || 'ডাউনলোডে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setActiveType(null);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 left-4 z-50 bg-slate-900/95 hover:bg-slate-800 text-white border border-white/20 shadow-2xl rounded-xl px-3.5 py-2.5 text-xs font-bold inline-flex items-center gap-2 backdrop-blur-md transition-all active:scale-95"
      >
        <Package className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>Download Package ({info.fullSourceMb} MB)</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 text-slate-100 border border-slate-700/80 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                  <FolderArchive className="w-5 h-5 text-emerald-400" />
                  <span>Net Zen Bd — Package Download</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  পূর্ণ সোর্স কোড (৯০+ এমবি, ভেতরে দুটি প্রোডাকশন আর্কাইভসহ) অথবা সরাসরি cPanel ফাইল ডাউনলোড করুন।
                </p>
              </div>
              <button
                type="button"
                disabled={Boolean(activeType)}
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300"
                aria-label="Close download modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeType && (
              <div className="p-3.5 rounded-xl bg-slate-800/90 border border-emerald-500/40 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-300">
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {statusText}
                  </span>
                  <span className="tabular-nums">{progressPercent}%</span>
                </div>
                <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-200"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            )}

            {errorText && (
              <div className="p-3 rounded-xl bg-red-950/70 border border-red-700/70 text-xs text-red-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorText}</span>
              </div>
            )}

            {readyFile && !activeType && (
              <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-600/60 text-xs text-emerald-200 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>ফাইল প্রস্তুত ({readyFile.sizeMb} MB)</span>
                </span>
                <a
                  href={readyFile.url}
                  download={readyFile.filename}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1.5 rounded-lg shrink-0"
                >
                  Save File
                </a>
              </div>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={Boolean(activeType)}
                onClick={() => handleChunkedDownload('source')}
                className="w-full text-left flex items-center justify-between gap-3 p-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white transition-colors shadow-lg shadow-emerald-600/20"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileArchive className="w-5 h-5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold truncate">
                      Full Source + Production ZIP/TAR.GZ
                    </div>
                    <div className="text-[11px] text-emerald-100 truncate">
                      netzenbd-full-source.zip (public, src, Makefile, 2 builds)
                    </div>
                  </div>
                </div>
                <span className="text-xs font-extrabold bg-black/25 px-2.5 py-1 rounded-lg shrink-0 inline-flex items-center gap-1 tabular-nums">
                  <Download className="w-3.5 h-3.5" />
                  {info.fullSourceMb} MB
                </span>
              </button>

              <button
                type="button"
                disabled={Boolean(activeType)}
                onClick={() => handleChunkedDownload('zip')}
                className="w-full text-left flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-60 border border-slate-700 text-slate-100 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Download className="w-4 h-4 text-cyan-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">
                      cPanel Ready Build (.zip)
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      netzenbd-production.zip → public_html/ এ এক্সট্র্যাক্ট করুন
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-cyan-300 shrink-0 tabular-nums">
                  {info.prodZipMb} MB
                </span>
              </button>

              <button
                type="button"
                disabled={Boolean(activeType)}
                onClick={() => handleChunkedDownload('tar')}
                className="w-full text-left flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-60 border border-slate-700 text-slate-100 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Download className="w-4 h-4 text-amber-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">
                      cPanel Ready Archive (.tar.gz)
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      netzenbd-production.tar.gz → cPanel File Manager
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-amber-300 shrink-0 tabular-nums">
                  {info.prodTarMb} MB
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
