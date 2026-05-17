import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { runOcr, type OcrProgress } from '../lib/ocr';
import { parseReceiptText, type ParsedReceipt } from '../lib/parseReceipt';
import { parseReceiptWithAI, getStoredApiKey, type VisionProvider } from '../lib/aiVision';

type Props = {
  imageDataUrl: string | null;
  onImageChange: (dataUrl: string | null) => void;
  onParsed: (parsed: ParsedReceipt, rawText: string) => void;
  provider: VisionProvider | 'tesseract';
  onOpenSettings: () => void;
};

export default function UploadCard({ imageDataUrl, onImageChange, onParsed, provider, onOpenSettings }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<OcrProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');

  function fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  async function processFile(file: File) {
    setError(null);
    setProgress(null);
    setStatusMessage('');
    
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (JPG, PNG, etc).');
      return;
    }
    
    setIsProcessing(true);
    
    try {
      const dataUrl = await fileToDataUrl(file);
      onImageChange(dataUrl);
      
      if (provider === 'tesseract') {
        // Use local OCR
        setStatusMessage('Reading receipt with OCR...');
        const text = await runOcr(file, (p) => setProgress(p));
        const parsed = parseReceiptText(text);
        onParsed(parsed, text);
      } else {
        // Use AI vision
        const apiKey = getStoredApiKey(provider);
        if (!apiKey) {
          setError('Google Gemini API key not configured. Click settings to add your key.');
          setIsProcessing(false);
          return;
        }
        
        setStatusMessage('Analyzing receipt with Gemini Flash...');
        const aiResult = await parseReceiptWithAI(dataUrl, provider, apiKey);
        
        // Convert AI result to ParsedReceipt format
        const parsed: ParsedReceipt = {
          items: aiResult.items.map((item) => ({
            id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: item.name,
            price: item.price,
            assignedTo: [],
          })),
          tax: aiResult.tax,
          tip: aiResult.tip,
          total: aiResult.total,
        };
        
        // Create a summary text for the debug view
        const summaryText = `AI Vision Result (${aiResult.confidence} confidence):\n\nItems:\n${aiResult.items.map(i => `${i.name}: $${i.price}`).join('\n')}\n\nTax: $${aiResult.tax}\nTip: $${aiResult.tip}\nTotal: $${aiResult.total || 'N/A'}`;
        
        onParsed(parsed, summaryText);
      }
    } catch (err) {
      console.error(err);
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      setError(`Could not process receipt: ${errorMsg}`);
    } finally {
      setIsProcessing(false);
      setProgress(null);
      setStatusMessage('');
    }
  }

  function handleFileInput(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) void processFile(file);
    e.target.value = '';
  }

  function handleDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void processFile(file);
  }

  const providerLabel = provider === 'tesseract' ? 'OCR (Free)' : 'Gemini 2.5 Flash';

  return (
    <section className="card p-6 md:p-8">
      <div className="flex items-start justify-between gap-4 mb-5 flex-wrap">
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-semibold text-slate-900">1. Snap your receipt</h2>
          <p className="text-sm text-slate-500 mt-1">
            Upload a clear photo and we&apos;ll extract the items for you.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="chip bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200 cursor-pointer"
            onClick={onOpenSettings}
            title="Change processing method"
          >
            {providerLabel}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 1v6m0 6v6m-5.6-14.4L9 7.2m2.8 2.8 2.6 2.6m-2.6-2.6 2.6-2.6M15 16.8l2.6 2.6M6.4 18l2.6-2.6m-2.6 2.6L4 20.4M20.4 4l-2.6 2.6" />
            </svg>
          </button>
          {imageDataUrl && (
            <button
              type="button"
              className="btn-ghost text-sm"
              onClick={() => {
                onImageChange(null);
                setError(null);
              }}
            >
              Remove
            </button>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <label
          htmlFor="receipt-file"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center text-center
            rounded-xl border-2 border-dashed p-6 min-h-[220px] cursor-pointer
            transition ${
              isDragging
                ? 'border-brand-500 bg-brand-50'
                : 'border-slate-200 hover:border-brand-300 hover:bg-slate-50'
            }`}
        >
          <input
            ref={inputRef}
            id="receipt-file"
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleFileInput}
            disabled={isProcessing}
          />
          <div className="w-12 h-12 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center mb-3">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <p className="font-medium text-slate-800">
            {isProcessing ? (statusMessage || 'Reading receipt…') : 'Drop a receipt photo here'}
          </p>
          <p className="text-sm text-slate-500 mt-1">
            {isProcessing 
              ? (provider === 'tesseract' ? 'Processing locally in your browser...' : 'Processing with AI vision...')
              : 'or tap to choose / take a photo'}
          </p>
          {progress && provider === 'tesseract' && (
            <div className="w-full max-w-xs mt-4">
              <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-brand-500 transition-all"
                  style={{ width: `${Math.round((progress.progress || 0) * 100)}%` }}
                />
              </div>
              <p className="text-xs text-slate-500 mt-1 capitalize">{progress.status}</p>
            </div>
          )}
          {isProcessing && provider !== 'tesseract' && (
            <div className="w-full max-w-xs mt-4">
              <div className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-brand-600 border-t-transparent" />
                <span className="text-xs text-slate-500">Analyzing...</span>
              </div>
            </div>
          )}
        </label>

        <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 min-h-[220px] flex items-center justify-center">
          {imageDataUrl ? (
            <img
              src={imageDataUrl}
              alt="Uploaded receipt"
              className="max-h-[360px] w-full object-contain"
            />
          ) : (
            <div className="text-sm text-slate-400 px-6 text-center">
              Your receipt will appear here once uploaded.
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 border border-red-100 text-red-700 px-4 py-3 text-sm">
          {error}
        </div>
      )}
    </section>
  );
}
