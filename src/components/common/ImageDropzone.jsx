import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, X, RefreshCw, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { validateImageFile } from '../../utils/validators';
import { readFileAsDataUrl } from '../../services/imageService';

export function ImageDropzone({
  previewUrl,
  fileName,
  onImageSelected,
  onImageCleared,
  label = 'Upload leaf or plant image',
  helperText = 'Supports JPG, JPEG, PNG, and WebP up to 10 MB. Processed locally in your browser.',
  compact = false,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState(null);

  const handleFile = async (file) => {
    const check = validateImageFile(file);
    if (!check.valid) {
      setError(check.error);
      return;
    }
    setError(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      onImageSelected({ file, dataUrl, fileName: file.name, fileSize: file.size });
    } catch (err) {
      setError(err?.message || 'Unable to preview the selected image.');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = '';
        }}
      />

      {!previewUrl ? (
        <motion.div
          whileHover={{ scale: 1.005 }}
          whileTap={{ scale: 0.995 }}
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center text-center ${
            compact ? 'p-6' : 'p-10'
          } ${
            isDragging
              ? 'border-[#24845B] bg-[#E4EFE3]'
              : 'border-[#A7C4A0] bg-[#F3F5EA] hover:border-[#24845B] hover:bg-[#E4EFE3]/60'
          }`}
        >
          <div className="w-14 h-14 rounded-2xl bg-white text-[#24845B] flex items-center justify-center mb-4 border border-[#E6EBE3] shadow-sm">
            <UploadCloud className="w-7 h-7" />
          </div>
          <p className="text-base font-bold text-[#1E2C23] mb-1.5">{label}</p>
          <p className="text-sm text-[#68756B] max-w-sm mb-5 leading-relaxed">{helperText}</p>
          <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#24845B] text-white text-[15px] font-semibold shadow-sm hover:bg-[#1d6d4b] transition-colors">
            <ImageIcon className="w-4 h-4" />
            Browse Image
          </span>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl border border-[#E6EBE3] bg-white overflow-hidden shadow-sm"
        >
          <div className={`relative bg-[#F3F5EA] flex items-center justify-center ${compact ? 'h-52' : 'h-76'}`}>
            <img
              src={previewUrl}
              alt={fileName || 'Uploaded leaf preview'}
              className="max-h-full max-w-full object-contain p-3 rounded-xl"
            />
          </div>
          <div className="px-4 py-3.5 border-t border-[#E6EBE3] flex flex-wrap items-center justify-between gap-3 bg-white">
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#1E2C23] truncate">{fileName || 'Selected Image'}</p>
              <p className="text-[13px] text-[#68756B]">Ready for local browser analysis</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-sm font-semibold text-[#1E2C23] hover:bg-[#E4EFE3] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Replace
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  onImageCleared();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 bg-red-50/70 text-sm font-semibold text-red-700 hover:bg-red-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
                Remove
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {error && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
