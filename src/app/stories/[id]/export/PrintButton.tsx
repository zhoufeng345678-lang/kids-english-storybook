'use client';

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-lg bg-amber-500 px-5 py-2 font-medium text-white transition-colors hover:bg-amber-600"
    >
      打印 / 保存为 PDF
    </button>
  );
}
