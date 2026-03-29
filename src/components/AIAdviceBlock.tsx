import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AIAdviceBlockProps {
  section: string;
  context: Record<string, unknown>;
  loading: string | null;
  advice: Record<string, string>;
  onGetAdvice: (section: string, context: Record<string, unknown>) => void;
}

export default function AIAdviceBlock({ section, context, loading, advice, onGetAdvice }: AIAdviceBlockProps) {
  const isLoading = loading === section;
  const text = advice[section];

  return (
    <div className="mt-4">
      {!text && (
        <Button
          variant="outline"
          onClick={() => onGetAdvice(section, context)}
          disabled={isLoading}
          className="w-full gap-2 border-primary/30 text-primary hover:bg-primary/5"
        >
          {isLoading ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Getting AI Advice...</>
          ) : (
            <><Sparkles className="h-4 w-4" /> Get AI-Powered Advice</>
          )}
        </Button>
      )}
      {text && (
        <div className="mt-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">AI Advisor</span>
            {isLoading && <Loader2 className="h-3 w-3 animate-spin text-primary" />}
          </div>
          <div className="prose prose-sm max-w-none text-sm text-foreground">
            <ReactMarkdown>{text}</ReactMarkdown>
          </div>
          {!isLoading && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onGetAdvice(section, context)}
              className="mt-2 text-xs text-primary"
            >
              <Sparkles className="h-3 w-3 mr-1" /> Refresh Advice
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
