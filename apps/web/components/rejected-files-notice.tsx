import { FORMAT_SENTENCE } from "@/lib/accepted-files";

/** Stays mounted while empty so screen readers hear the message arrive. */
export function RejectedFilesNotice({ names }: { names: string[] }) {
  return (
    <div role="alert" className="empty:hidden">
      {names.length > 0 ? (
        <p className="break-words rounded-[var(--radius)] border border-[var(--danger)] bg-[var(--background)] px-3 py-2 text-xs text-[var(--danger)]">
          Not added: {names.join(", ")}. Supported formats are {FORMAT_SENTENCE}.
        </p>
      ) : null}
    </div>
  );
}
