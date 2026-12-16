interface AuthShellProps {
  children: React.ReactNode;
}

export default function AuthShell({ children }: AuthShellProps) {
  return (
    <main className="auth-canvas relative min-h-screen overflow-hidden bg-canvas">
      <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-16">
        <section className="hidden lg:block">
          <p className="eyebrow flex items-center gap-2 text-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
            Storybook Studio
          </p>

          <h1 className="mt-6 text-[clamp(2.5rem,4.2vw,3.75rem)] font-semibold leading-[1.06] tracking-[-0.035em]">
            把今天的单词,
            <br />
            变成<span className="text-accent">今晚的故事</span>。
          </h1>

          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-soft">
            输入 3–5 个英文单词,AI 写一篇短故事、画一套插画,还能读给孩子听。
          </p>

          <ul className="mt-9 flex flex-wrap gap-2">
            {['AI 故事', '角色一致插画', '点词发音', '一键成书'].map((label) => (
              <li key={label} className="chip bg-surface px-3.5 py-1.5">
                {label}
              </li>
            ))}
          </ul>

          <div className="relative mt-12 max-w-sm">
            <div
              aria-hidden
              className="absolute -inset-6 rounded-[40px] bg-gradient-to-tr from-accent/10 via-transparent to-gold/10 blur-2xl"
            />
            <div className="relative rotate-[-2.5deg] rounded-[26px] border border-line-soft bg-surface p-3 shadow-card">
              <div className="flex aspect-[4/3] items-end rounded-2xl bg-gradient-to-br from-[#ffe8c7] via-[#ffd7ae] to-[#c9e6ff] p-5">
                <span className="text-7xl" aria-hidden>
                  🦊
                </span>
              </div>
              <div className="px-2 pb-1 pt-4">
                <p className="font-serif text-[24px] leading-tight">The Little Red Fox</p>
                <p className="mt-1 text-[12px] text-faint">
                  apple · forest · friend · bright
                </p>
              </div>
            </div>
            <div className="absolute -right-3 top-10 rotate-3 rounded-2xl border border-line-soft bg-surface px-3 py-2 shadow-card">
              <p className="text-[13px] font-semibold">apple</p>
              <p className="text-[10px] text-faint">苹果 · /ˈæpəl/</p>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center justify-center gap-2.5 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-gradient-to-br from-accent to-[#46a6ff] text-white shadow-soft">
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5V5.5Z" />
                <path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20" />
              </svg>
            </span>
            <span className="text-[16px] font-semibold tracking-tight">单词绘本</span>
          </div>

          {children}

          <p className="mt-6 text-center text-[11px] text-faint">
            为 6–12 岁孩子设计的英文绘本工坊
          </p>
        </section>
      </div>
    </main>
  );
}
