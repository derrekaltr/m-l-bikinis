"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center justify-center rounded-md bg-honey px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-honey-dark print:hidden"
    >
      Print pick list
    </button>
  );
}
