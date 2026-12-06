import React, { useState } from 'react';
import { Check, Copy } from '@/src/components/ui/lucideIcons';
import { translateTriOrMulti } from '../../lib/languages';
import { splitMarkdownSegments } from '../../services/voiceTeacherService';
import type { LearningLanguage } from '../../types/skillquest';

function CodeBlockCard({
  language,
  code,
  uiLanguage = 'en',
}: {
  language: string;
  code: string;
  uiLanguage?: LearningLanguage;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(code).then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      });
    }
  };

  const copyLabel = translateTriOrMulti(uiLanguage, {
    en: 'Copy',
    ar: 'نسخ',
    fr: 'Copier',
    es: 'Copiar',
    de: 'Kopieren',
    tr: 'Kopyala',
  });
  const copiedLabel = translateTriOrMulti(uiLanguage, {
    en: 'Copied',
    ar: 'تم النسخ',
    fr: 'Copié',
    es: 'Copiado',
    de: 'Kopiert',
    tr: 'Kopyalandı',
  });

  return (
    <div
      dir="ltr"
      className="my-2.5 rounded-xl border border-[#8B5CF6]/30 bg-[#080B16] overflow-hidden text-left"
    >
      <div className="px-3 py-1.5 border-b border-white/10 bg-[#11172D] flex items-center justify-between gap-2">
        <span className="font-mono-num text-[11px] uppercase tracking-wider text-[#C4B5FD]">
          {language || 'snippet'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="text-[11px] text-[#9CA3AF] hover:text-[#B6F36A] inline-flex items-center gap-1 transition-colors"
        >
          {copied ? <Check className="w-3 h-3 text-[#B6F36A]" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? copiedLabel : copyLabel}</span>
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-xs font-mono text-[#E5E7EB] leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

interface InlineWordCursor {
  current: number;
}

function renderFormattedWords(
  text: string,
  keyPrefix: string,
  cursor: InlineWordCursor,
  activeWordIndex: number,
  enableWordSync: boolean,
  onWordClick?: (wordIndex: number) => void
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let chunkIdx = 0;

  const renderWordRun = (
    rawChunk: string,
    style: 'plain' | 'bold' | 'code',
    runKey: string
  ) => {
    if (!enableWordSync) {
      if (style === 'bold') {
        return (
          <strong key={runKey} className="font-semibold text-[#F3F4F6]">
            {rawChunk}
          </strong>
        );
      }
      if (style === 'code') {
        return (
          <code
            key={runKey}
            dir="ltr"
            className="font-mono text-[0.85em] px-1.5 py-0.5 rounded bg-[#090D1A] border border-[#8B5CF6]/30 text-[#D9F99D]"
          >
            {rawChunk}
          </code>
        );
      }
      return <React.Fragment key={runKey}>{rawChunk}</React.Fragment>;
    }

    const parts = rawChunk.split(/(\s+)/);
    return (
      <React.Fragment key={runKey}>
        {parts.map((part, pIdx) => {
          if (!part) return null;
          if (/^\s+$/.test(part)) {
            return <React.Fragment key={`${runKey}-sp-${pIdx}`}>{part}</React.Fragment>;
          }

          const myIndex = cursor.current;
          cursor.current += 1;
          const isSpoken = activeWordIndex === myIndex;
          const isAlreadySpoken = activeWordIndex > myIndex;

          const baseStyle =
            style === 'bold'
              ? 'font-semibold text-[#F3F4F6]'
              : style === 'code'
                ? 'font-mono text-[0.85em] px-1 py-0.5 rounded bg-[#090D1A] border border-[#8B5CF6]/30 text-[#D9F99D]'
                : '';

          const highlightStyle = isSpoken
            ? 'bg-[#8B5CF6]/45 text-white ring-1 ring-[#B6F36A]/85 rounded px-0.5 shadow-[0_0_12px_-2px_rgba(182,243,106,0.65)]'
            : isAlreadySpoken
              ? 'text-[#F3F4F6]'
              : '';

          return (
            <span
              key={`${runKey}-w-${myIndex}`}
              role={onWordClick ? 'button' : undefined}
              tabIndex={onWordClick ? 0 : undefined}
              onClick={onWordClick ? () => onWordClick(myIndex) : undefined}
              onKeyDown={
                onWordClick
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onWordClick(myIndex);
                      }
                    }
                  : undefined
              }
              className={`inline transition-colors duration-100 ${baseStyle} ${highlightStyle} ${
                onWordClick ? 'cursor-pointer hover:text-[#B6F36A]' : ''
              }`}
            >
              {part}
            </span>
          );
        })}
      </React.Fragment>
    );
  };

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        renderWordRun(
          text.slice(lastIndex, match.index),
          'plain',
          `${keyPrefix}-p-${chunkIdx}`
        )
      );
      chunkIdx += 1;
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        renderWordRun(token.slice(2, -2), 'bold', `${keyPrefix}-b-${chunkIdx}`)
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        renderWordRun(token.slice(1, -1), 'code', `${keyPrefix}-c-${chunkIdx}`)
      );
    }
    chunkIdx += 1;
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(
      renderWordRun(text.slice(lastIndex), 'plain', `${keyPrefix}-tail-${chunkIdx}`)
    );
  }

  return nodes;
}

interface MentorRichContentProps {
  content: string;
  activeWordIndex?: number;
  enableWordSync?: boolean;
  dir?: 'ltr' | 'rtl';
  uiLanguage?: LearningLanguage;
  onWordClick?: (wordIndex: number) => void;
}

export function MentorRichContent({
  content,
  activeWordIndex = -1,
  enableWordSync = false,
  dir = 'ltr',
  uiLanguage = 'en',
  onWordClick,
}: MentorRichContentProps) {
  const segments = splitMarkdownSegments(content);
  const wordCursor: InlineWordCursor = { current: 0 };

  return (
    <div
      dir={dir}
      className={`space-y-2.5 text-sm sm:text-[15px] text-[#E5E7EB] leading-relaxed break-words ${
        dir === 'rtl' ? 'text-right leading-7' : 'text-left'
      }`}
    >
      {segments.map((seg, segIdx) => {
        if (seg.kind === 'code') {
          return (
            <CodeBlockCard
              key={`seg-${segIdx}`}
              language={seg.language || 'code'}
              code={seg.content}
              uiLanguage={uiLanguage}
            />
          );
        }

        const lines = seg.content.split('\n');
        const nodes: React.ReactNode[] = [];
        let listItems: { ordered: boolean; text: string }[] = [];

        const flushList = (flushKey: string) => {
          if (listItems.length === 0) return;
          const isOrdered = listItems[0].ordered;
          if (isOrdered) {
            nodes.push(
              <ol key={flushKey} className="space-y-1.5 ps-1">
                {listItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="font-mono-num text-[11px] font-bold w-5 h-5 rounded-full bg-[#8B5CF6]/25 border border-[#8B5CF6]/45 text-[#DDD6FE] flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="flex-1">
                      {renderFormattedWords(
                        item.text,
                        `${flushKey}-li-${i}`,
                        wordCursor,
                        activeWordIndex,
                        enableWordSync,
                        onWordClick
                      )}
                    </span>
                  </li>
                ))}
              </ol>
            );
          } else {
            nodes.push(
              <ul key={flushKey} className="space-y-1.5 ps-1">
                {listItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-[#B6F36A] mt-2 shrink-0"
                    />
                    <span className="flex-1">
                      {renderFormattedWords(
                        item.text,
                        `${flushKey}-ul-${i}`,
                        wordCursor,
                        activeWordIndex,
                        enableWordSync,
                        onWordClick
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            );
          }
          listItems = [];
        };

        lines.forEach((rawLine, lineIdx) => {
          const line = rawLine.trim();
          if (!line) {
            flushList(`list-${segIdx}-${lineIdx}`);
            return;
          }

          const headingMatch = /^(#{1,4})\s+(.+)$/.exec(line);
          if (headingMatch) {
            flushList(`list-${segIdx}-${lineIdx}`);
            nodes.push(
              <h4
                key={`h-${segIdx}-${lineIdx}`}
                className="font-display text-sm sm:text-base font-bold text-[#F3F4F6] pt-1"
              >
                {renderFormattedWords(
                  headingMatch[2],
                  `h-${segIdx}-${lineIdx}`,
                  wordCursor,
                  activeWordIndex,
                  enableWordSync,
                  onWordClick
                )}
              </h4>
            );
            return;
          }

          const bulletMatch = /^[-*•]\s+(.+)$/.exec(line);
          if (bulletMatch) {
            if (listItems.length > 0 && listItems[0].ordered) {
              flushList(`list-${segIdx}-${lineIdx}`);
            }
            listItems.push({ ordered: false, text: bulletMatch[1] });
            return;
          }

          const orderedMatch = /^\d+[.)]\s+(.+)$/.exec(line);
          if (orderedMatch) {
            if (listItems.length > 0 && !listItems[0].ordered) {
              flushList(`list-${segIdx}-${lineIdx}`);
            }
            listItems.push({ ordered: true, text: orderedMatch[1] });
            return;
          }

          flushList(`list-${segIdx}-${lineIdx}`);
          nodes.push(
            <p key={`p-${segIdx}-${lineIdx}`}>
              {renderFormattedWords(
                line,
                `p-${segIdx}-${lineIdx}`,
                wordCursor,
                activeWordIndex,
                enableWordSync,
                onWordClick
              )}
            </p>
          );
        });

        flushList(`list-${segIdx}-end`);
        return (
          <div key={`seg-${segIdx}`} className="space-y-2">
            {nodes}
          </div>
        );
      })}
    </div>
  );
}
