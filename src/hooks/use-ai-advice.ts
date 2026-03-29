import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export function useAIAdvice() {
  const [loading, setLoading] = useState<string | null>(null);
  const [advice, setAdvice] = useState<Record<string, string>>({});

  const getAdvice = useCallback(async (section: string, context: Record<string, unknown>) => {
    setLoading(section);
    setAdvice(prev => ({ ...prev, [section]: '' }));

    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/finance-advisor`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ section, context }),
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({ error: 'AI service error' }));
        if (resp.status === 429) {
          toast({ title: 'Rate Limited', description: 'Too many requests. Please wait a moment.', variant: 'destructive' });
        } else if (resp.status === 402) {
          toast({ title: 'Credits Exhausted', description: 'Please add AI credits to continue.', variant: 'destructive' });
        } else {
          toast({ title: 'Error', description: err.error || 'Failed to get AI advice', variant: 'destructive' });
        }
        setLoading(null);
        return;
      }

      const reader = resp.body?.getReader();
      if (!reader) throw new Error('No stream');

      const decoder = new TextDecoder();
      let buffer = '';
      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
          let line = buffer.slice(0, newlineIndex);
          buffer = buffer.slice(newlineIndex + 1);
          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (!line.startsWith('data: ')) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]') break;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              fullText += content;
              setAdvice(prev => ({ ...prev, [section]: fullText }));
            }
          } catch {
            buffer = line + '\n' + buffer;
            break;
          }
        }
      }
    } catch (e) {
      console.error('AI advice error:', e);
      toast({ title: 'Error', description: 'Failed to connect to AI service', variant: 'destructive' });
    } finally {
      setLoading(null);
    }
  }, []);

  return { loading, advice, getAdvice };
}
