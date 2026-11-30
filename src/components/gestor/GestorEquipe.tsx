import { useEffect, useState } from 'react';
import { Ticket } from '@/types';
import { mockTechnicians } from '@/data';
import { listarEquipe } from '@/services/chamadoService';
import { useGestorTheme } from './GestorSidebar';

interface GestorEquipeProps {
  tickets: Ticket[];
}

export default function GestorEquipe({ tickets }: GestorEquipeProps) {
  const { isDark } = useGestorTheme();
  const [equipe, setEquipe] = useState(mockTechnicians);

  useEffect(() => {
    let ativo = true;

    listarEquipe()
      .then((lista) => {
        if (!ativo || !Array.isArray(lista) || lista.length === 0) return;
        setEquipe(
          lista.map((m) => ({
            id: String(m.id),
            name: m.nome,
            email: m.email,
            role: m.perfil || 'Técnico de Suporte',
            department: m.departamento || 'Suporte Técnico STI',
            status: m.disponivel ? 'disponivel' : 'indisponivel',
            available: m.disponivel,
          })) as any,
        );
      })
      .catch(() => {
        // Mantém fallback local
      });

    return () => {
      ativo = false;
    };
  }, []);

  return (
    <div className="w-full min-w-0 space-y-4 overflow-x-hidden">
      <div className="min-w-0">
        <h2
          className={`text-lg font-bold sm:text-xl ${
            isDark ? 'text-white' : 'text-slate-900'
          }`}
        >
          Produtividade da Equipe de TI
        </h2>

        <p
          className={`mt-1 text-xs sm:text-sm ${
            isDark ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          Distribuição de chamados atendidos e tempo de resposta por técnico.
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
        {equipe.map((t) => {
          const techTickets = tickets.filter(
            (tk) => tk.assignee === t.name
          );

          const concluidos = techTickets.filter(
            (tk) =>
              tk.status === 'resolvido' ||
              tk.status === 'fechado'
          ).length;

          return (
            <div
              key={t.email}
              className={`min-w-0 rounded-2xl border p-4 sm:p-5 ${
                isDark
                  ? 'border-white/10 bg-[#0b1624]'
                  : 'border-slate-200 bg-white shadow-sm'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                    isDark
                      ? 'bg-cyan-500/10 text-cyan-400'
                      : 'bg-cyan-50 text-cyan-600'
                  }`}
                >
                  {t.name.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-sm font-bold ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}
                    title={t.name}
                  >
                    {t.name}
                  </p>

                  <p
                    className={`truncate text-xs ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                    title={t.role}
                  >
                    {t.role}
                  </p>
                </div>
              </div>

              <div
                className={`mt-4 grid grid-cols-2 gap-2.5 border-t pt-4 text-center ${
                  isDark ? 'border-white/5' : 'border-slate-100'
                }`}
              >
                <div
                  className={`min-w-0 rounded-xl p-2.5 ${
                    isDark ? 'bg-black/20' : 'bg-slate-50'
                  }`}
                >
                  <span
                    className={`block text-lg font-bold tabular-nums sm:text-base ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {techTickets.length}
                  </span>

                  <span
                    className={`mt-0.5 block text-[11px] ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    Atribuídos
                  </span>
                </div>

                <div
                  className={`min-w-0 rounded-xl p-2.5 ${
                    isDark ? 'bg-black/20' : 'bg-slate-50'
                  }`}
                >
                  <span className="block text-lg font-bold tabular-nums text-emerald-500 sm:text-base">
                    {concluidos}
                  </span>

                  <span
                    className={`mt-0.5 block text-[11px] ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    Concluídos
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}