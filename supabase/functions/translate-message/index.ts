import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey, x-client-info",
};

interface TranslateRequest {
  text: string;
  targetLanguage: string;
  sourceLanguage?: string;
}

// Simple translation using Google Translate API (free tier)
async function translateText(
  text: string,
  targetLang: string,
  sourceLang: string = 'auto'
): Promise<{ translatedText: string; detectedLanguage: string }> {
  try {
    // Using Google Translate API
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    let detectedLanguage = 'unknown';
    let translatedText = text;

    // Extract translated text from response
    if (data && data[0]) {
      translatedText = data[0].map((item: any) => item[0]).join('');
    }

    // Extract detected language if sourceLang was 'auto'
    if (data && data[2]) {
      detectedLanguage = data[2];
    }
    
    return { translatedText, detectedLanguage };
  } catch (error) {
    console.error('Translation error:', error);
    return { translatedText: text, detectedLanguage: 'unknown' };
  }
}

// Language code mapping (Reverse map to get name from code)
const languageCodeToName: { [key: string]: string } = {
  'en': 'English',
  'hi': 'Hindi',
  'ta': 'Tamil',
  'te': 'Telugu',
  'kn': 'Kannada',
  'ml': 'Malayalam',
  'mr': 'Marathi',
  'gu': 'Gujarati',
  'pa': 'Punjabi',
  'ar': 'Arabic',
  'th': 'Thai',
  'zh': 'Chinese',
  'es': 'Spanish',
  'fr': 'French',
  'de': 'German',
  'pt': 'Portuguese',
  'ru': 'Russian',
  'ja': 'Japanese',
  'ko': 'Korean',
};

const languageCodeMap: { [key: string]: string } = {
  'English': 'en',
  'Hindi': 'hi',
  'Tamil': 'ta',
  'Telugu': 'te',
  'Kannada': 'kn',
  'Malayalam': 'ml',
  'Marathi': 'mr',
  'Gujarati': 'gu',
  'Punjabi': 'pa',
  'Arabic': 'ar',
  'Thai': 'th',
  'Chinese': 'zh',
  'Spanish': 'es',
  'French': 'fr',
  'German': 'de',
  'Portuguese': 'pt',
  'Russian': 'ru',
  'Japanese': 'ja',
  'Korean': 'ko',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { text, targetLanguage, sourceLanguage }: TranslateRequest = await req.json();

    if (!text) {
      throw new Error('Text is required');
    }

    // Get language codes
    const targetCode = languageCodeMap[targetLanguage] || 'en';
    const sourceCode = sourceLanguage ? (languageCodeMap[sourceLanguage] || 'auto') : 'auto';

    // Translate the text
    const { translatedText, detectedLanguage: detectedCode } = await translateText(text, targetCode, sourceCode);
    
    const detectedLanguageName = languageCodeToName[detectedCode] || detectedCode;

    return new Response(
      JSON.stringify({
        success: true,
        translatedText,
        originalText: text,
        targetLanguage,
        sourceLanguage: sourceLanguage || detectedLanguageName,
        detectedLanguage: detectedLanguageName,
        detectedCode
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in translate-message:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Translation failed',
      }),
      {
        status: 200, // Return 200 to avoid breaking callers
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
