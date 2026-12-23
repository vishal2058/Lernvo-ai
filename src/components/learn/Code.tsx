const WORD = /^(def|return|class|if|elif|else|for|while|in|and|or|not|import|from|as|with|try|except|finally|raise|pass|yield|True|False|None|break|continue|lambda)$/;
const TOOL = /^(print|input|int|float|str|bool|type|len|range|open|next|list|set|dict|sum|max|min|sorted|enumerate|isinstance|super)$/;
const PARTS = /(#.*$)|([fr]?"(?:\\.|[^"\\\n])*"?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|([^A-Za-z_\d#"]+|[^])/gm;

/** Python with coloured words. */
export function Paint({ code }: { code: string }) {
  return (
    <>
      {[...code.matchAll(PARTS)].map((m, i) => {
        const c = m[1] ? "c" : m[2] ? "s" : m[3] ? "n" : m[4] && WORD.test(m[4]) ? "k" : m[4] && TOOL.test(m[4]) ? "f" : "";
        return c ? <span key={i} className={`lk-${c}`}>{m[0]}</span> : m[0];
      })}
    </>
  );
}
export function CodeBox({ code, out, label }: { code: string; out?: string; label?: string }) {
  return (
    <div className="lk-code">
      <pre tabIndex={0}><code><Paint code={code} /></code></pre>
      {out !== undefined && out !== "" && (
        <div className="lk-out"><span>{label}</span><pre tabIndex={0}>{out}</pre></div>
      )}
    </div>
  );
}
