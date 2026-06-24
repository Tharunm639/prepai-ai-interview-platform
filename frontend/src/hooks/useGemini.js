import { useState, useCallback } from 'react';
import { generateContent } from '../services/gemini';
import { toast } from 'react-hot-toast';

export function useGemini() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const generate = useCallback(async (prompt, loadingMessage = 'Generating...') => {
    setIsLoading(true);
    setError(null);
    const toastId = toast.loading(loadingMessage);

    try {
      const result = await generateContent(prompt);
      toast.success('Completed successfully!', { id: toastId });
      return result;
    } catch (err) {
      console.error('Gemini API Error:', err);
      setError(err.message);
      toast.error(err.message || 'An error occurred during generation', { id: toastId });
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { generate, isLoading, error };
}
