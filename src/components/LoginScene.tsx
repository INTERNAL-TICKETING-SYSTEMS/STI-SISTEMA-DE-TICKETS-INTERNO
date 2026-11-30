import LoginThreeBackground from './LoginThreeBackground';

interface LoginSceneProps {
  isDark: boolean;
}

export default function LoginScene({ isDark }: LoginSceneProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      <LoginThreeBackground isDark={isDark} />

      <div
        className={`pointer-events-none absolute inset-0 ${
          isDark
            ? 'bg-gradient-to-br from-[#06111d]/65 via-[#071421]/25 to-[#0b3b45]/45'
            : 'bg-gradient-to-br from-white/25 via-[#eaf2f7]/10 to-cyan-100/20'
        }`}
      />

      <div
        className="pointer-events-none absolute -right-24 top-[22%] h-56 w-56 rounded-full blur-3xl sm:h-72 sm:w-72"
        style={{
          background: isDark
            ? 'rgba(13, 148, 136, 0.10)'
            : 'rgba(6, 182, 212, 0.08)',
        }}
      />

      <div
        className="pointer-events-none absolute -left-24 bottom-[15%] h-48 w-48 rounded-full blur-3xl sm:h-64 sm:w-64"
        style={{
          background: isDark
            ? 'rgba(56, 189, 248, 0.06)'
            : 'rgba(14, 116, 144, 0.06)',
        }}
      />

      <div className="absolute left-6 right-6 top-8 flex max-w-[370px] flex-col items-start text-left sm:left-[12%] sm:right-8 sm:top-[25%] lg:left-[14%]">
        <span
          className={`mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] sm:mb-4 sm:tracking-[0.28em] ${
            isDark ? 'text-teal-300/75' : 'text-cyan-800/70'
          }`}
        >
          Atendimento inteligente
        </span>

        <h2
          className={`max-w-sm break-words text-xl font-semibold leading-snug sm:text-2xl lg:text-3xl ${
            isDark ? 'text-white/90' : 'text-slate-800'
          }`}
        >
          Suporte interno
          <span
            className={`mt-1 block ${
              isDark ? 'text-teal-300' : 'text-cyan-800'
            }`}
          >
            mais simples e organizado.
          </span>
        </h2>

        <p
          className={`mt-3 max-w-xs break-words text-xs leading-relaxed sm:mt-4 sm:text-sm ${
            isDark ? 'text-slate-400' : 'text-slate-600'
          }`}
        >
          Acompanhe solicitações e mantenha a equipe conectada.
        </p>
      </div>
    </div>
  );
}