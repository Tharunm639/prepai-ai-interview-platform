const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

export async function generateContent(prompt, retries = 1) {
  if (!API_KEY) {
    throw new Error('Gemini API Key is missing. Please add VITE_GEMINI_API_KEY to your .env file.');
  }

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 8192,
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to communicate with Gemini API');
    }

    const data = await response.json();
    const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textResponse) {
      throw new Error('Received empty response from Gemini');
    }

    // Try to extract JSON if the response is wrapped in markdown code blocks
    let cleanedResponse = textResponse;
    if (cleanedResponse.includes('```json')) {
      cleanedResponse = cleanedResponse.split('```json')[1].split('```')[0].trim();
    } else if (cleanedResponse.includes('```')) {
      cleanedResponse = cleanedResponse.split('```')[1].split('```')[0].trim();
    }

    return JSON.parse(cleanedResponse);

  } catch (error) {
    if (error instanceof SyntaxError && retries > 0) {
      console.warn('JSON parsing failed, retrying with stricter prompt...', error);
      // Retry with a stern instruction
      const retryPrompt = `${prompt}\n\nCRITICAL: You must return ONLY valid JSON. Do not include any markdown formatting like \`\`\`json, do not include any conversational text. Return the raw JSON object or array directly.`;
      return generateContent(retryPrompt, retries - 1);
    }
    throw error;
  }
}
