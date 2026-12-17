'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CopyButtonProps {
  text: string;
  label: string;
  className?: string;
  variant?: 'ghost' | 'secondary' | 'outline';
  withText?: boolean;
}

export function CopyButton({
  text, label, className, variant = 'ghost', withText = false,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(area);
      }
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={withText ? 'default' : 'icon'}
      onClick={handleCopy}
      aria-label={copied ? 'Скопировано' : label}
      className={cn(className)}
    >
      {copied ? <Check className="text-holiday" aria-hidden="true" /> : <Copy aria-hidden="true" />}
      {withText && <span>{copied ? 'Скопировано' : label}</span>}
    </Button>
  );
}
