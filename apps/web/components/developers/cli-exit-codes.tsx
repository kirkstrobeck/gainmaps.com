export function CliExitCodes() {
  return (
    <>
      <h3 className="mt-8 font-display text-lg font-semibold tracking-normal">Exit codes</h3>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[320px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border)]">
              <th className="pb-2 pr-4 font-medium uppercase tracking-[0.08em] text-[var(--muted)]">Code</th>
              <th className="pb-2 font-medium uppercase tracking-[0.08em] text-[var(--muted)]">Meaning</th>
            </tr>
          </thead>
          <tbody className="text-[var(--muted)]">
            <tr className="border-b border-[var(--border)]">
              <td className="py-2 pr-4 font-mono font-semibold text-[var(--foreground)]">0</td>
              <td className="py-2 leading-6">Success</td>
            </tr>
            <tr className="border-b border-[var(--border)]">
              <td className="py-2 pr-4 font-mono font-semibold text-[var(--foreground)]">1</td>
              <td className="py-2 leading-6">Conversion error</td>
            </tr>
            <tr>
              <td className="py-2 pr-4 font-mono font-semibold text-[var(--foreground)]">2</td>
              <td className="py-2 leading-6">Usage / missing / empty input</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
