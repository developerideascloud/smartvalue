const DIGITS = "0\n1\n2\n3\n4\n5\n6\n7\n8\n9";
/** Digits that roll to their new value. Screen readers get the plain text. */
export function Roll({ value, className = "" }: { value: string; className?: string }) {
  return (
    <span className={`roll ${className}`}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="roll-row">
        {[...value].map((c, i) => /\d/.test(c)
          ? <span key={i} className="digit" data-digit={c}><span style={{ transform: `translateY(${-10 * Number(c)}%)`, transitionDelay: `${i * 60}ms` }}>{DIGITS}</span></span>
          : <span key={i}>{c}</span>)}
      </span>
    </span>
  );
}
