import { useMemo } from 'preact/hooks';

interface Props { value: unknown; }

const TOKEN = /("(\\.|[^"\\])*"\s*:)|("(\\.|[^"\\])*")|((?<!["\w])-?\d+(\.\d+)?)|\b(true|false|null)\b/g;

function highlight(json: string): string {
  return json
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(TOKEN, (match) => {
      let cls = 'text-emerald-300'; // string
      if (/:$/.test(match)) cls = 'text-sky-300';            // key
      else if (/^(true|false|null)$/.test(match)) cls = 'text-amber-300'; // literal
      else if (/^-?\d/.test(match)) cls = 'text-fuchsia-300'; // number
      return `<span class="${cls}">${match}</span>`;
    });
}

export default function JsonView({ value }: Props) {
  const html = useMemo(() => highlight(JSON.stringify(value, null, 2)), [value]);
  return (
    <pre class="overflow-auto rounded-xl bg-slate-900 p-4 text-sm font-mono leading-relaxed text-slate-100">
      <code dangerouslySetInnerHTML={{ __html: html }} />
    </pre>
  );
}
