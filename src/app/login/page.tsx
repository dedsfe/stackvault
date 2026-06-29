export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[#f5f5ee] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-md rounded-[12px] border border-[#d8d8cc] bg-white p-6">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[#7a7a70]">
          StackVault
        </p>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#1f1f1f]">
          Entrar
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#55554f]">
          Tela simples para login quando a autenticação for adicionada.
        </p>

        <form className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-[#55554f]">Email</span>
            <input
              type="email"
              placeholder="voce@exemplo.com"
              className="mt-2 h-11 w-full rounded-md border border-[#d8d8cc] bg-white px-3 text-sm text-[#1f1f1f] outline-none transition placeholder:text-[#7a7a70] focus:border-[#ff5a1f] focus:ring-2 focus:ring-[#ffcab3]"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-[#55554f]">Senha</span>
            <input
              type="password"
              placeholder="Sua senha"
              className="mt-2 h-11 w-full rounded-md border border-[#d8d8cc] bg-white px-3 text-sm text-[#1f1f1f] outline-none transition placeholder:text-[#7a7a70] focus:border-[#ff5a1f] focus:ring-2 focus:ring-[#ffcab3]"
            />
          </label>
          <button
            type="button"
            className="inline-flex h-11 w-full items-center justify-center rounded-md bg-[#ff5a1f] px-4 text-sm font-semibold text-white transition hover:bg-[#e64d19]"
          >
            Entrar
          </button>
        </form>
      </div>
    </main>
  );
}
