export default function Home() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-6 text-slate-950 dark:bg-slate-950 dark:text-white">
      <section>
        <p className="mb-8 flex items-end gap-1 font-semibold">
          <span aria-hidden className="flex items-end gap-1 pr-2 text-teal-500">
            <i className="h-3 w-1.5 bg-current" />
            <i className="h-5 w-1.5 bg-current" />
            <i className="h-7 w-1.5 bg-current" />
          </span>
          FinSight AI
        </p>
        <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">
          See Beyond
          <br />
          the Numbers.
        </h1>
        <p className="mt-6 text-slate-600 dark:text-slate-300">
          Financial intelligence and decision support · Development preview
        </p>
      </section>
    </main>
  );
}
