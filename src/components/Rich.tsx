import { Fragment, type ReactNode } from "react";
import "./rich.css";

// Draws the simple writing marks from the admin panel: ## heading, ### small heading, - list, 1. list, > quote,
// ``` code, **bold**, *italic*, `code`, [words](link) and ![photo](address). It builds real elements and never
// inserts raw HTML, so nothing typed or pasted in the panel can run as code.

const LINK = /^(https?:\/\/|\/(?!\/)|#|mailto:|tel:)/;
const INLINE = /(!\[[^\]]*\]\([^)\s]+\)|\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`)/;

function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((s, i) => {
    const link = /^(!?)\[([^\]]*)\]\(([^)\s]+)\)$/.exec(s);
    if (link && LINK.test(link[3])) {
      // eslint-disable-next-line @next/next/no-img-element
      if (link[1]) return <img key={i} src={link[3]} alt={link[2]} loading="lazy" />;
      const out = link[3].startsWith("http");
      return (
        <a key={i} href={link[3]} {...(out ? { target: "_blank", rel: "noopener" } : {})}>
          {link[2]}
        </a>
      );
    }
    if (/^\*\*[^*]+\*\*$/.test(s)) return <strong key={i}>{s.slice(2, -2)}</strong>;
    if (/^\*[^*\s][^*]*\*$/.test(s)) return <em key={i}>{s.slice(1, -1)}</em>;
    if (/^`[^`]+`$/.test(s)) return <code key={i}>{s.slice(1, -1)}</code>;
    return <Fragment key={i}>{s}</Fragment>;
  });
}

const START = /^(#{1,3} |[-*] |\d+[.)] |> |```)/;

const plain = (s: string) => s.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*`]/g, "");
export const slug = (s: string) => plain(s).toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "part";
/** The ## headings of a text, for a list of contents. */
export function headings(text: string) {
  let code = false;
  return text.split("\n").flatMap((l) => {
    if (l.startsWith("```")) code = !code;
    return !code && l.startsWith("## ") ? [{ id: slug(l.slice(3)), name: plain(l.slice(3)) }] : [];
  });
}
const PICTURE = /^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/;

export default function Rich({ text }: { text: string }) {
  const lines = text.split("\n");
  const out: ReactNode[] = [];
  const take = (mark: RegExp) => {
    const items: string[] = [];
    while (i < lines.length && mark.test(lines[i])) items.push(lines[i++].replace(mark, ""));
    return items;
  };
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const key = i;
    if (!line.trim()) i++;
    else if (line.startsWith("```")) {
      const code: string[] = [];
      for (i++; i < lines.length && !lines[i].startsWith("```"); i++) code.push(lines[i]);
      i++;
      out.push(<pre key={key}><code>{code.join("\n")}</code></pre>);
    } else if (/^#{1,3} /.test(line)) {
      i++;
      const words = inline(line.replace(/^#+ /, ""));
      out.push(line.startsWith("### ") ? <h3 key={key}>{words}</h3> : <h2 key={key} id={slug(line.replace(/^#+ /, ""))}>{words}</h2>);
    } else if (PICTURE.test(line) && LINK.test(PICTURE.exec(line)![2])) {
      i++;
      const [, alt, src] = PICTURE.exec(line)!;
      out.push(
        <figure key={key} className={src.startsWith("/front/articles/") ? "drawn" : undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} loading="lazy" />
          {alt && <figcaption>{alt}</figcaption>}
        </figure>
      );
    } else if (/^[-*] /.test(line)) out.push(<ul key={key}>{take(/^[-*] /).map((t, n) => <li key={n}>{inline(t)}</li>)}</ul>);
    else if (/^\d+[.)] /.test(line)) out.push(<ol key={key} start={parseInt(line, 10)}>{take(/^\d+[.)] /).map((t, n) => <li key={n}>{inline(t)}</li>)}</ol>);
    else if (/^> /.test(line)) out.push(<blockquote key={key}>{inline(take(/^> /).join(" "))}</blockquote>);
    else {
      const words = [line];
      for (i++; i < lines.length && lines[i].trim() && !START.test(lines[i]); i++) words.push(lines[i]);
      out.push(
        <p key={key}>
          {words.map((w, n) => (
            <Fragment key={n}>
              {n > 0 && <br />}
              {inline(w)}
            </Fragment>
          ))}
        </p>
      );
    }
  }
  return <div className="rich">{out}</div>;
}
