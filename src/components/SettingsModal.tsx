import { useState, useEffect } from 'react';
import {
  getStoredApiKey,
  storeApiKey,
  clearApiKey,
  type VisionProvider,
} from '../lib/aiVision';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  currentProvider: VisionProvider | 'tesseract';
  onProviderChange: (provider: VisionProvider | 'tesseract') => void;
};

export default function SettingsModal({
  isOpen,
  onClose,
  currentProvider,
  onProviderChange,
}: Props) {
  const [geminiKey, setGeminiKey] = useState('');
  const [showGeminiKey, setShowGeminiKey] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const gemini = getStoredApiKey('gemini');
      setGeminiKey(gemini || '');
    }
  }, [isOpen]);

  const handleSave = () => {
    if (geminiKey.trim()) {
      storeApiKey('gemini', geminiKey.trim());
      onProviderChange('gemini');
    }
  };

  const handleClear = () => {
    clearApiKey('gemini');
    setGeminiKey('');
    if (currentProvider === 'gemini') {
      onProviderChange('tesseract');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="card max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-xl font-semibold text-slate-900">Receipt Processing Settings</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="font-medium text-slate-900 mb-3">Choose your receipt processing method:</h3>
            
            {/* Tesseract (Free) */}
            <label className="flex items-start gap-3 p-4 rounded-lg border-2 border-slate-200 hover:border-brand-300 cursor-pointer transition mb-3">
              <input
                type="radio"
                name="provider"
                checked={currentProvider === 'tesseract'}
                onChange={() => onProviderChange('tesseract')}
                className="mt-1"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-900">Tesseract OCR</span>
                  <span className="chip bg-green-50 text-green-700 border border-green-200">Free</span>
                </div>
                <p className="text-sm text-slate-600 mt-1">
                  Runs in your browser, no API key needed. Works OK for clear receipts, but can struggle with handwriting or poor image quality.
                </p>
              </div>
            </label>

            {/* Google Gemini Vision */}
            <label className="flex items-start gap-3 p-4 rounded-lg border-2 border-slate-200 hover:border-brand-300 cursor-pointer transition">
              <input
                type="radio"
                name="provider"
                checked={currentProvider === 'gemini'}
                onChange={() => geminiKey.trim() && onProviderChange('gemini')}
                disabled={!geminiKey.trim()}
                className="mt-1"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-900">Gemini 2.5 Flash</span>
                  <span className="chip bg-green-50 text-green-700 border border-green-200">Free tier available</span>
                  <span className="chip bg-blue-50 text-blue-700 border border-blue-200">Best accuracy</span>
                </div>
                <p className="text-sm text-slate-600 mt-1">
                  Google's latest AI vision model with excellent accuracy. Free tier: 1,500 requests/day!
                </p>
                
                <div className="mt-3 space-y-2">
                  <div className="relative">
                    <input
                      type={showGeminiKey ? 'text' : 'password'}
                      placeholder="AIza..."
                      value={geminiKey}
                      onChange={(e) => setGeminiKey(e.target.value)}
                      className="input pr-20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowGeminiKey(!showGeminiKey)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-slate-700"
                    >
                      {showGeminiKey ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={!geminiKey.trim()}
                      className="btn-primary text-sm"
                    >
                      Save &amp; Use
                    </button>
                    {getStoredApiKey('gemini') && (
                      <button
                        type="button"
                        onClick={handleClear}
                        className="btn-danger text-sm"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    Get your API key at <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline">aistudio.google.com</a>.
                    Use a current key (Gemini 1.5 is retired for new accounts).
                  </p>
                </div>
              </div>
            </label>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-600">
            <strong className="text-slate-900">Privacy note:</strong> API keys are stored locally in your browser. When using AI vision, your receipt image is sent to the provider's API. Tesseract keeps everything local.
          </div>
        </div>

        <div className="sticky bottom-0 bg-white border-t border-slate-200 px-6 py-4 flex justify-end rounded-b-2xl">
          <button type="button" onClick={onClose} className="btn-primary">
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
