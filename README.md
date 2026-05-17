# Receipt Splitter

A web app for splitting receipts fairly among any number of people, with smart receipt parsing powered by AI.

## Features

- **Smart receipt parsing** with 4 options:
  - **Tesseract OCR** (Free, runs in browser) — Good for clear receipts
  - **Gemini 1.5 Flash** (~$0.001/receipt) — Best value, excellent accuracy at 1/10th the cost
  - **GPT-4 Vision** (~$0.01/receipt) — Best accuracy, handles any receipt format
  - **Claude Vision** (~$0.01/receipt) — Excellent accuracy, alternative to GPT-4
- Upload or snap a photo of your receipt
- Items, prices, tax, and tip are automatically extracted
- Edit, add, or remove items as needed
- Add people to the split
- Tap on items to assign them to specific people
- Items assigned to multiple people are split evenly between them
- Unassigned items are split across everyone
- **Proportional tax & tip** — distributed based on each person's subtotal (fair split!)

## Why AI Vision?

Traditional OCR (Tesseract) struggles with:
- Blurry or poor quality photos
- Handwritten receipts
- Unusual receipt formats
- Skewed or rotated images
- Low contrast or faded text

AI vision models can understand receipts like a human would, extracting all items accurately even from challenging photos:
- **Gemini 1.5 Flash**: ~$0.001/receipt (best value) 
- **GPT-4 Vision**: ~$0.01/receipt
- **Claude Vision**: ~$0.01/receipt

## Tech

- [Vite](https://vitejs.dev/) + React + TypeScript
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [Tesseract.js](https://github.com/naptha/tesseract.js) for in-browser OCR

## Getting started

```bash
npm install
npm run dev
```

Open the URL printed in the terminal (usually `http://localhost:5173`).

### Using AI Vision (Optional, Recommended)

For best accuracy, you can use AI vision. **Gemini is recommended** for the best price/performance:

1. Click the settings chip in the top-right of the upload card
2. Choose your preferred AI provider
3. Enter your API key:
   - **Google Gemini** (recommended): Get a free key at [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
   - **OpenAI**: Get a key at [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
   - **Anthropic**: Get a key at [console.anthropic.com](https://console.anthropic.com/)
4. Your key is stored locally in your browser (localStorage)

**Gemini has a generous free tier** and is 10x cheaper than GPT-4/Claude when you do pay, making it perfect for this use case!

### Access from your phone

To use this on your iPhone/Android while running on your computer:

1. Make sure both devices are on the same Wi-Fi network
2. Start the dev server with network access:
   ```bash
   npm run dev -- --host
   ```
3. Note the **Network** URL shown (e.g., `http://192.168.1.50:5173`)
4. Open that URL on your phone's browser

This lets you snap photos with your phone camera and process them instantly!

### Build for production

```bash
npm run build
npm run preview
```

## How the split is calculated

For each item:

- If assigned to exactly one person, the full price goes to that person.
- If assigned to multiple people, the price is divided evenly among them.
- If not assigned to anyone, it's treated as shared and split evenly across everyone.

Each person's subtotal is the sum of their item shares. Tax and tip are then distributed proportionally:

```
person.taxShare = tax * (person.subtotal / sum_of_all_subtotals)
person.tipShare = tip * (person.subtotal / sum_of_all_subtotals)
```

This means someone who ordered the cheaper meal pays less tax — which matches how the receipt was actually charged.

## Receipt Processing Notes

### Tesseract OCR (Free)
- Works well for clear, high-contrast receipts
- Can struggle with blurry photos, handwriting, or unusual formats
- Completely private — runs in your browser

### AI Vision
All AI vision options provide near-perfect accuracy:
- Handle blurry photos, handwriting, unusual formats
- Work with skewed, rotated, or low-quality images
- Receipt image is sent to the API provider

**Gemini 1.5 Flash** (~$0.001/receipt, has free tier)
- Best value — 10x cheaper than GPT-4/Claude
- Google's latest vision model
- Excellent accuracy

**GPT-4 Vision** (~$0.01/receipt)
- Industry-leading accuracy

**Claude Vision** (~$0.01/receipt)
- Excellent accuracy, alternative to GPT-4

### Manual editing
You can always fix or adjust anything:
- Edit any item's name or price inline
- Add missing items with the "Add item" button
- Remove incorrect items
- Adjust tax/tip fields directly
