import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f5f5ee]">
      <div className="mx-auto flex min-h-screen max-w-[1120px] items-center px-4 py-10 sm:px-6">
        <section className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[#7a7a70]">
            StackVault
          </p>
          <h1 className="mt-4 text-[32px] font-bold tracking-tight text-[#1f1f1f] sm:text-[44px]">
            Uma biblioteca pessoal para ferramentas, sites e software.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-[#55554f]">
            Guarde links uteis, revise os metadados extraidos e mantenha sua
            curadoria organizada.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="inline-flex h-11 items-center justify-center rounded-md bg-[#ff5a1f] px-4 text-sm font-semibold text-white transition hover:bg-[#e64d19] focus:outline-none focus:ring-2 focus:ring-[#ffcab3]"
            >
              Ir para o dashboard
            </Link>
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-md border border-[#d8d8cc] bg-white px-4 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee]"
            >
              Entrar
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
