const inline = (s: string) => s.split(/(\*\*[^*]+\*\*)/).map((p, i) => (p.startsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : p));
/** ফাঁকা লাইনে অনুচ্ছেদ, **মোটা**, "- " তালিকা */
export function Rich({ text }: { text: string }) {
  return (
    <div className="prose">
      {text.split(/\n{2,}/).map((b, i) => b.startsWith("- ")
        ? <ul key={i}>{b.split("\n").map((l, k) => <li key={k}>{inline(l.replace(/^- /, ""))}</li>)}</ul>
        : <p key={i}>{inline(b)}</p>)}
    </div>
  );
}
