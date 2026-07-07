'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const normalizeMarkdown = (text) => {
  const normalized = String(text || '').trim();
  if (!normalized) return '';

  const hasTable = normalized.includes('|') && /\n\s*[:\-\s|]+\n/.test(normalized);
  if (hasTable) {
    const lines = normalized.split(/\r?\n/);
    const output = [];
    let inTable = false;

    lines.forEach((line) => {
      const isTableLine = line.includes('|');
      if (isTableLine) {
        inTable = true;
        output.push(line);
        return;
      }

      if (inTable && line.trim() !== '' && output.length && output[output.length - 1].trim() !== '') {
        output.push('');
        inTable = false;
      }

      output.push(line);
    });

    return output.join('\n');
  }

  const hasList = /^\s*[-*]\s+/m.test(normalized) || /^\s*\d+\.\s+/m.test(normalized);
  if (hasList) return normalized;

  const parts = normalized
    .split(';')
    .map((item) => item.trim())
    .filter(Boolean);

  if (parts.length > 1) {
    return parts.map((item) => `- ${item}`).join('\n');
  }

  return normalized;
};

const extractReminderPayload = (text) => {
  const raw = String(text || '');
  const marker = 'prepared reminder text:';
  const idx = raw.toLowerCase().indexOf(marker);
  if (idx === -1) return null;

  let after = raw.slice(idx + marker.length).trim();
  const replyIndex = after.search(/\breply\b/i);
  if (replyIndex !== -1) {
    after = after.slice(0, replyIndex).trim();
  }

  if (after.startsWith('"') || after.startsWith('\'')) {
    after = after.slice(1);
  }

  after = after.replace(/\.?["']\s*$/, '').trim();
  if (!after) return null;

  return { reminderText: after };
};

export default function ChatbotMessage({ content, onAction }) {
  const markdown = normalizeMarkdown(content);
  const reminder = extractReminderPayload(content);

  if (!markdown) {
    return <p className="text-xs text-gray-400">No response</p>;
  }

  return (
    <div className="space-y-2">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <p className="leading-relaxed mt-2 first:mt-0">{children}</p>,
          ul: ({ children }) => <ul className="list-disc space-y-1 pl-4 mt-2 first:mt-0">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal space-y-1 pl-4 mt-2 first:mt-0">{children}</ol>,
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          table: ({ children }) => (
            <div className="overflow-x-auto mt-2 first:mt-0 rounded-lg border border-slate-600/60">
              <table className="w-full border-collapse text-xs">{children}</table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-slate-800/60 text-left text-slate-200">{children}</thead>
          ),
          tbody: ({ children }) => <tbody>{children}</tbody>,
          tr: ({ children }) => <tr className="border-b border-slate-600/40 even:bg-slate-800/30">{children}</tr>,
          th: ({ children }) => (
            <th className="px-2 py-1.5 font-semibold border-r border-slate-600/50 last:border-r-0 align-top">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-2 py-1.5 border-r border-slate-600/40 last:border-r-0 align-top">
              {children}
            </td>
          ),
          strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
          em: ({ children }) => <em className="italic">{children}</em>,
          code: ({ children }) => (
            <code className="rounded bg-black/20 px-1 py-0.5 text-[11px]">{children}</code>
          )
        }}
      >
        {markdown}
      </ReactMarkdown>

      {reminder && onAction ? (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onAction('copy', reminder.reminderText)}
            className="rounded-full border border-border/60 bg-muted/40 px-3 py-1 text-[11px] hover:bg-muted/60"
          >
            Copy
          </button>
          <button
            type="button"
            onClick={() => onAction('email', reminder.reminderText)}
            className="rounded-full border border-border/60 bg-muted/40 px-3 py-1 text-[11px] hover:bg-muted/60"
          >
            Email
          </button>
          <button
            type="button"
            onClick={() => onAction('schedule', reminder.reminderText)}
            className="rounded-full border border-border/60 bg-muted/40 px-3 py-1 text-[11px] hover:bg-muted/60"
          >
            Schedule
          </button>
        </div>
      ) : null}
    </div>
  );
}
