/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = '' }) => {
  const [copiedCodeIndex, setCopiedCodeIndex] = useState<number | null>(null);

  const copyCode = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeIndex(index);
    setTimeout(() => setCopiedCodeIndex(null), 2000);
  };

  // Simple, robust custom parser for markdown with headers, bold, italics, code blocks, bullet points, math equations
  const renderFormattedText = () => {
    if (!content) return null;

    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];
    let inCodeBlock = false;
    let codeBuffer: string[] = [];
    let codeLanguage = '';
    let codeBlockCount = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Code Block Start / End
      if (line.trim().startsWith('```')) {
        if (inCodeBlock) {
          // Finish code block
          const codeString = codeBuffer.join('\n');
          const currentIndex = codeBlockCount++;
          elements.push(
            <div key={`code-${i}`} className="my-3 rounded-xl overflow-hidden bg-slate-900 border border-slate-800 text-slate-100 shadow-md">
              <div className="flex items-center justify-between px-4 py-1.5 bg-slate-950/80 border-b border-slate-800 text-xs text-slate-400 font-mono">
                <span>{codeLanguage || 'code'}</span>
                <button
                  onClick={() => copyCode(codeString, currentIndex)}
                  className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer px-2 py-0.5 rounded hover:bg-slate-800"
                  title="Copy code"
                >
                  {copiedCodeIndex === currentIndex ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 text-xs sm:text-sm font-mono overflow-x-auto leading-relaxed">
                <code>{codeString}</code>
              </pre>
            </div>
          );
          codeBuffer = [];
          inCodeBlock = false;
        } else {
          inCodeBlock = true;
          codeLanguage = line.trim().replace('```', '');
        }
        continue;
      }

      if (inCodeBlock) {
        codeBuffer.push(line);
        continue;
      }

      // Headers
      if (line.startsWith('### ')) {
        elements.push(
          <h3 key={`h3-${i}`} className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mt-4 mb-2 flex items-center gap-2">
            {formatInline(line.replace('### ', ''))}
          </h3>
        );
        continue;
      }
      if (line.startsWith('## ')) {
        elements.push(
          <h2 key={`h2-${i}`} className="text-lg sm:text-xl font-bold text-blue-600 dark:text-blue-400 mt-5 mb-2.5 border-b border-slate-200 dark:border-slate-800 pb-1.5">
            {formatInline(line.replace('## ', ''))}
          </h2>
        );
        continue;
      }
      if (line.startsWith('# ')) {
        elements.push(
          <h1 key={`h1-${i}`} className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-6 mb-3">
            {formatInline(line.replace('# ', ''))}
          </h1>
        );
        continue;
      }

      // Blockquotes
      if (line.startsWith('> ')) {
        elements.push(
          <blockquote key={`quote-${i}`} className="my-2.5 pl-3.5 py-1 border-l-4 border-blue-500 bg-blue-50/50 dark:bg-blue-950/20 text-slate-700 dark:text-slate-300 rounded-r-lg text-sm italic">
            {formatInline(line.replace('> ', ''))}
          </blockquote>
        );
        continue;
      }

      // Bullet Lists
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ') || line.trim().startsWith('• ')) {
        const cleanBullet = line.trim().replace(/^[-*•]\s+/, '');
        elements.push(
          <li key={`bullet-${i}`} className="ml-4 list-disc text-sm sm:text-base text-slate-700 dark:text-slate-300 my-1 leading-relaxed">
            {formatInline(cleanBullet)}
          </li>
        );
        continue;
      }

      // Numbered Lists (e.g., 1., 2.)
      const numberedMatch = line.trim().match(/^(\d+)\.\s+(.*)/);
      if (numberedMatch) {
        elements.push(
          <div key={`num-${i}`} className="flex items-start gap-2.5 my-1.5 text-sm sm:text-base text-slate-700 dark:text-slate-300">
            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-xs font-bold flex items-center justify-center mt-0.5">
              {numberedMatch[1]}
            </span>
            <span className="flex-1 leading-relaxed">{formatInline(numberedMatch[2])}</span>
          </div>
        );
        continue;
      }

      // Empty Lines
      if (!line.trim()) {
        elements.push(<div key={`empty-${i}`} className="h-2" />);
        continue;
      }

      // Standard Paragraph
      elements.push(
        <p key={`p-${i}`} className="my-1.5 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          {formatInline(line)}
        </p>
      );
    }

    return elements;
  };

  // Helper for inline formatting: bold, italic, inline code, math ($...$)
  const formatInline = (text: string): React.ReactNode => {
    // Process math expressions enclosed in $...$
    const parts = text.split(/(\$[^$]+\$|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);

    return parts.map((part, index) => {
      if (!part) return null;

      // Inline math formula e.g. $E = mc^2$
      if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
        const mathExpr = part.slice(1, -1);
        return (
          <span 
            key={index} 
            className="inline-block font-mono bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded border border-blue-200/60 dark:border-blue-800/60 text-xs sm:text-sm font-semibold mx-0.5"
          >
            {mathExpr}
          </span>
        );
      }

      // Inline code e.g. `const x = 10;`
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        return (
          <code key={index} className="font-mono text-xs sm:text-sm bg-slate-200 dark:bg-slate-800 text-pink-600 dark:text-pink-400 px-1.5 py-0.5 rounded">
            {part.slice(1, -1)}
          </code>
        );
      }

      // Bold text e.g. **important**
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={index} className="font-bold text-slate-900 dark:text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }

      // Italic text e.g. *italic*
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return (
          <em key={index} className="italic text-slate-800 dark:text-slate-200">
            {part.slice(1, -1)}
          </em>
        );
      }

      return part;
    });
  };

  return (
    <div className={`markdown-content ${className}`}>
      {renderFormattedText()}
    </div>
  );
};
