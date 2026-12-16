'use client';

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn btn-primary px-5 py-2 text-[13px]"
    >
      打印 / 保存为 PDF
    </button>
  );
}
