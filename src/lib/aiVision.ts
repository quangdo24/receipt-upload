/**
 * AI Vision-based receipt parsing.
 * Uses GPT-4 Vision or similar models to directly extract structured receipt data.
 * Much more accurate than OCR + regex parsing.
 */

export type ReceiptData = {
  items: Array<{ name: string; price: number }>;
  tax: number;
  tip: number;
  total: number | null;
  confidence: 'high' | 'medium' | 'low';
};

export type VisionProvider = 'gemini';

/** Models to try in order (AI Studio keys may not expose every ID). */
const GEMINI_MODELS = [
  'gemini-2.5-flash',
  'gemini-flash-latest',
  'gemini-2.0-flash',
] as const;

const SYSTEM_PROMPT = `You are a receipt parser. Analyze the receipt image and extract all items with their prices.

CRITICAL: You must respond with ONLY valid JSON in this EXACT format (no other text before or after):

{
  "items": [
    {"name": "Coffee", "price": 4.50},
    {"name": "Sandwich", "price": 8.99}
  ],
  "tax": 1.20,
  "tip": 2.50,
  "total": 17.19,
  "confidence": "high"
}

RULES:
1. Extract EVERY line item from the receipt
2. Use numbers for all prices (not strings like "4.50")
3. If tax/tip not visible, set to 0 (not null)
4. Set confidence to "high", "medium", or "low"
5. Respond with ONLY the JSON object - no markdown code blocks, no explanations, no extra text`;

function isModelNotFoundError(status: number, message: string): boolean {
  if (status === 404) return true;
  return /model.*not found|no longer available|is not found/i.test(message);
}

/**
 * Parse receipt using Google Gemini Vision
 */
async function parseWithGemini(
  imageDataUrl: string,
  apiKey: string,
): Promise<ReceiptData> {
  // Extract base64 data and media type (case-insensitive)
  const match = imageDataUrl.match(/^data:(image\/[a-zA-Z]+);base64,(.+)$/i);
  if (!match) throw new Error('Invalid image data URL format');
  
  const mimeType = match[1].toLowerCase();
  const base64Data = match[2];

  const contents = [
    {
      parts: [
        { text: SYSTEM_PROMPT },
        {
          inline_data: {
            mime_type: mimeType,
            data: base64Data,
          },
        },
      ],
    },
  ];

  function generationConfigFor(model: string) {
    const config: Record<string, unknown> = {
      temperature: 0,
      // 2.5+ models use "thinking" tokens that count against maxOutputTokens.
      maxOutputTokens: 4096,
      responseMimeType: 'application/json',
    };
    if (/gemini-2\.5|gemini-3/.test(model)) {
      config.thinkingConfig = { thinkingBudget: 0 };
    }
    return config;
  }

  let lastError = 'Gemini API request failed';
  let data: Record<string, unknown> | null = null;

  for (const model of GEMINI_MODELS) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents,
          generationConfig: generationConfigFor(model),
        }),
      },
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({})) as {
        error?: { message?: string };
      };
      const errorMsg = errorData.error?.message || `Gemini API error (${response.status})`;
      console.error(`Gemini API error (${model}):`, errorData);
      lastError = errorMsg;

      if (isModelNotFoundError(response.status, errorMsg)) {
        continue;
      }
      throw new Error(errorMsg);
    }

    data = await response.json() as Record<string, unknown>;
    console.log(`Gemini API response (${model}):`, data);
    break;
  }

  if (!data) {
    throw new Error(
      `${lastError}. Get a current API key from aistudio.google.com — Gemini 1.5 models are no longer available for new keys.`,
    );
  }
  
  // Check for safety blocks or other issues
  const promptFeedback = data.promptFeedback as { blockReason?: string } | undefined;
  if (promptFeedback?.blockReason) {
    throw new Error(`Content blocked by Gemini: ${promptFeedback.blockReason}`);
  }
  
  const candidates = data.candidates as Array<{
    finishReason?: string;
    content?: { parts?: Array<{ text?: string }> };
  }> | undefined;

  if (!candidates || candidates.length === 0) {
    throw new Error('No response from Gemini - the image might be too large or unclear');
  }
  
  const candidate = candidates[0];
  if (candidate.finishReason === 'SAFETY') {
    throw new Error('Content blocked by Gemini safety filters');
  }

  if (candidate.finishReason === 'MAX_TOKENS') {
    throw new Error(
      'Gemini ran out of output tokens. Try again or use a smaller/clearer receipt photo.',
    );
  }
  
  let content = candidate.content?.parts?.[0]?.text || '{}';
  console.log('Raw Gemini response text:', content);
  
  // Try multiple strategies to extract JSON
  let jsonStr = content;
  
  // Strategy 1: Remove markdown code blocks
  const codeBlockMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (codeBlockMatch) {
    jsonStr = codeBlockMatch[1];
    console.log('Extracted from code block:', jsonStr);
  }
  
  // Strategy 2: Find JSON object boundaries
  const jsonObjectMatch = jsonStr.match(/\{[\s\S]*\}/);
  if (jsonObjectMatch) {
    jsonStr = jsonObjectMatch[0];
  }
  
  // Strategy 3: Clean up common issues
  jsonStr = jsonStr.trim();
  
  try {
    const parsed = JSON.parse(jsonStr);
    console.log('Successfully parsed JSON:', parsed);
    
    // Validate the structure
    if (!parsed.items || !Array.isArray(parsed.items)) {
      throw new Error('Missing or invalid "items" array');
    }
    
    // Ensure required fields with defaults
    return {
      items: parsed.items,
      tax: parsed.tax || 0,
      tip: parsed.tip || 0,
      total: parsed.total || null,
      confidence: parsed.confidence || 'medium',
    };
  } catch (e) {
    console.error('Failed to parse Gemini response. Error:', e);
    console.error('Attempted to parse:', jsonStr);
    console.error('Original content:', content);
    throw new Error(`Could not parse receipt. The AI returned: "${content.substring(0, 100)}..."`);
  }
}

/**
 * Parse receipt using Gemini AI vision
 */
export async function parseReceiptWithAI(
  imageDataUrl: string,
  _provider: VisionProvider,
  apiKey: string,
): Promise<ReceiptData> {
  return parseWithGemini(imageDataUrl, apiKey);
}

/**
 * Check if API key is configured in localStorage
 */
export function getStoredApiKey(provider: VisionProvider): string | null {
  return localStorage.getItem(`receipt-splitter-${provider}-key`);
}

/**
 * Store API key in localStorage
 */
export function storeApiKey(provider: VisionProvider, apiKey: string): void {
  localStorage.setItem(`receipt-splitter-${provider}-key`, apiKey);
}

/**
 * Clear stored API key
 */
export function clearApiKey(provider: VisionProvider): void {
  localStorage.removeItem(`receipt-splitter-${provider}-key`);
}
