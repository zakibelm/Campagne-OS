
/**
 * CRITICAL: VENDOR-AGNOSTIC LLM GATEWAY
 * NO SDKs ALLOWED. STRICTLY OPENROUTER REST API.
 */

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function callLLM(
  model: string,
  messages: Message[],
  apiKey: string,
  temperature = 0.7,
  max_tokens = 2048
): Promise<string> {
  if (!apiKey) throw new Error("OpenRouter API Key is missing");

  const headers = {
    "Authorization": `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "HTTP-Referer": "https://campagneos.local",
    "X-Title": "CampagneOS V3.5"
  };

  const payload = {
    model: model,
    messages: messages,
    temperature: temperature,
    max_tokens: max_tokens
  };

  let lastError: any;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(OPENROUTER_URL, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData?.error?.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      
      if (!content) throw new Error("Empty response from OpenRouter");
      
      return content;
    } catch (error) {
      lastError = error;
      console.warn(`Attempt ${attempt + 1} failed for model ${model}:`, error);
      if (attempt < 2) {
        await new Promise(res => setTimeout(res, Math.pow(2, attempt) * 1000));
      }
    }
  }

  throw lastError || new Error(`Failed to call LLM ${model} after 3 attempts`);
}
