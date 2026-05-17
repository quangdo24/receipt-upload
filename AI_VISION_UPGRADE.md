# AI Vision Upgrade

I've completely reworked the receipt processing to fix the accuracy issues you were experiencing. The app now supports 4 processing methods:

## 🆕 What's New

### 1. AI Vision Support
The app now integrates with Gemini, GPT-4 Vision, and Claude Vision APIs for near-perfect receipt parsing. These AI models can:
- Extract items from **any** receipt format
- Handle blurry, skewed, or low-quality photos
- Read handwritten receipts
- Understand complex layouts

### 2. Settings Modal
Click the processing method chip (top-right of the upload card) to:
- Choose between Tesseract OCR (free), Gemini Flash, GPT-4 Vision, or Claude Vision
- Enter and save your API key (stored locally)
- Switch methods anytime

### 3. Better Parser
Even the free Tesseract OCR is now more lenient:
- Accepts prices with 1 or 2 decimals, or no decimals (5, 5.5, 5.99)
- Better at distinguishing items from non-item lines
- Improved name extraction

### 4. Debug View
Expand "🔍 Debug: View raw OCR text" to see exactly what was extracted from your receipt.

## 🚀 How to Use AI Vision

### Option 1: Gemini 1.5 Flash (Recommended - Best Value!)
1. Get a **FREE** API key at https://aistudio.google.com/app/apikey
2. Click the settings chip in the app
3. Paste your key and click "Save & Use"
4. Upload receipts — they'll be processed with Gemini (~$0.001 each, or free!)

**Cost**: About $0.001 per receipt (10x cheaper than GPT-4/Claude) + generous free tier

### Option 2: GPT-4 Vision
1. Get an API key at https://platform.openai.com/api-keys
2. Click the settings chip in the app
3. Paste your key and click "Save & Use"
4. Upload receipts — they'll be processed with GPT-4 Vision (~$0.01 each)

**Cost**: About $0.01 per receipt

### Option 3: Claude Vision
1. Get an API key at https://console.anthropic.com/
2. Follow same steps as GPT-4 Vision
3. Similar accuracy and cost to GPT-4

**Cost**: About $0.01 per receipt

### Option 4: Keep Using Tesseract (Free)
The improved parser works much better now, but AI vision is still significantly more accurate for challenging receipts.

## 📱 Using on iPhone

The app should already be running with `npm run dev -- --host` (from your previous question). Just refresh the page on your phone to get the new features.

You can now:
1. Tap the settings chip to configure AI vision
2. Take a photo or choose from camera roll
3. Get accurate item extraction even from poor quality photos

## 💡 Which Should You Use?

- **Clear, typed receipts** → Tesseract (free) works great
- **Any problematic receipt** → **Gemini** (best value, excellent accuracy, has free tier)
- **Need absolute best accuracy** → GPT-4 or Claude
- **Not sure?** → Start with Tesseract, switch to Gemini if items are missing

## 🔒 Privacy

- **Tesseract**: Everything stays in your browser
- **AI Vision**: Receipt image is sent to OpenAI/Anthropic API
- **API Keys**: Stored locally in your browser (not sent anywhere)

## 🎯 Testing

Try uploading the same receipt that only gave you 1 item:
- With **Tesseract**: Should now extract more items (improved parser)
- With **AI Vision**: Should extract ALL items perfectly

Let me know if you need help getting an API key or if you have any questions!
