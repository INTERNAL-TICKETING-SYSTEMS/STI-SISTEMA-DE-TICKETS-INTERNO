import { useState, useEffect } from 'react';
import { Ticket, TicketStatus } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import Button from '@/components/ui/Button';
import { TechPage } from '@/components/tech/TechSidebar';
import { useTechTheme } from '@/components/tech/techTheme';
import {
  Search,
  Inbox,
  ArrowRight,
  UserCheck,
  ArrowRightLeft,
  Filter,
  ClipboardList,
  Clock3,
  CheckCircle2,
  CircleAlert,
  X,
} from 'lucide-react';
import { mockTechnicians } from '@/data';

interface TechTicketsProps {
  tickets: Ticket[];
  onNavigate: (p: TechPage) => void;
  onOpenTicket: (id: string) => void;
  onAssume: (id: string) => void;
  techName?: string;
  initialStatus?: TicketStatus | 'todos';
}

const statusFilters: {
  id: TicketStatus | 'todos';
  label: string;
}[] = [
    { id: 'todos', label: 'Todos os status' },
    { id: 'aberto', label: 'Abertos' },
    { id: 'em_andamento', label: 'Em atendimento' },
    { id: 'aguardando', label: 'Aguardando usuário' },
    { id: 'resolvido', label: 'Resolvidos' },
    { id: 'fechado', label: 'Fechados' },
  ];

export default function TechTickets({
  tickets,
  onOpenTicket,
  onAssume,
  techName = 'Daniel Santos',
  initialStatus = 'todos',
}: TechTicketsProps) {
  const [statusFilter, setStatusFilter] =
    useState<TicketStatus | 'todos'>(initialStatus);

  const [techFilter, setTechFilter] =
    useState<string>('todos');

  const [search, setSearch] = useState('');

  const { isDark } = useTechTheme();

  useEffect(() => {
    setStatusFilter(initialStatus);
  }, [initialStatus]);

  const getTransferInfo = (ticket: Ticket) => {
    const transferUpdate = [...ticket.updates]
      .reverse()
      .find((u) =>
        u.message.toLowerCase().includes('transferido')
      );

    return transferUpdate ? transferUpdate.message : null;
  };

  // Lógica de filtragem blindada e normalizada
  const filtered = tickets.filter((t) => {
    const tStatus = (t.status || '').toLowerCase();
    const currentStatus = statusFilter.toLowerCase();

    if (currentStatus !== 'todos' && tStatus !== currentStatus) {
      return false;
    }

    if (
      techFilter === 'sem_tecnico' &&
      t.assignee
    ) {
      return false;
    }

    if (techFilter === 'meus') {
      const assigned = (t.assignee || '').trim().toLowerCase();
      const currentTech = techName.trim().toLowerCase();
      if (assigned !== currentTech) {
        return false;
      }
    } else if (
      techFilter !== 'todos' &&
      techFilter !== 'sem_tecnico' &&
      t.assignee !== techFilter
    ) {
      return false;
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();

      return [
        t.title,
        t.protocol,
        t.assignee,
        t.requesterName,
        t.requesterDepartment,
      ].some((value) =>
        String(value || '').toLowerCase().includes(q)
      );
    }

    return true;
  });

  const counts = tickets.reduce(
    (acc, t) => {
      if (t.status) {
        acc[t.status] = (acc[t.status] ?? 0) + 1;
      }
      return acc;
    },
    {} as Record<string, number>
  );

  const unassignedCount = tickets.filter(
    (t) =>
      !t.assignee &&
      t.status !== 'fechado' &&
      t.status !== 'resolvido'
  ).length;

  const myCount = tickets.filter(
    (t) =>
      t.assignee === techName &&
      t.status !== 'fechado' &&
      t.status !== 'resolvido'
  ).length;

  return (
    <div
      className={[
        'min-h-dvh w-full overflow-x-hidden px-3 py-4 sm:px-6 sm:py-6',
        isDark
          ? 'bg-[#07111d] text-slate-100'
          : 'bg-slate-50 text-slate-900',
      ].join(' ')}
    >
      <div className="mx-auto w-full max-w-[1400px] min-w-0 space-y-5 sm:space-y-6">

        {/* CABEÇALHO */}

        <div
          className={[
            'flex min-w-0 flex-col gap-4 rounded-2xl border p-4 shadow-sm sm:gap-5 sm:p-5',
            isDark
              ? 'border-white/10 bg-[#0b1624]'
              : 'border-slate-200 bg-white',
          ].join(' ')}
        >
          <div className="flex min-w-0 items-start gap-3 sm:items-center">
            <div
              className={[
                'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                isDark
                  ? 'bg-teal-500/10 text-teal-300'
                  : 'bg-teal-50 text-teal-600',
              ].join(' ')}
            >
              <Inbox className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h1
                className={[
                  'text-xl font-bold tracking-tight sm:text-2xl',
                  isDark ? 'text-white' : 'text-slate-900',
                ].join(' ')}
              >
                Fila Geral de Chamados
              </h1>

              <p
                className={[
                  'mt-1 text-xs sm:text-sm',
                  isDark ? 'text-slate-400' : 'text-slate-600',
                ].join(' ')}
              >
                Gestão, custódia e distribuição de demandas de
                Manutenção / TI.
              </p>
            </div>
          </div>
        </div>

        {/* INDICADORES */}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

          <button
            type="button"
            onClick={() => setStatusFilter('todos')}
            className={[
              'group min-h-[44px] min-w-0 rounded-2xl border p-4 text-left shadow-sm',
              'transition-all duration-300 hover:-translate-y-1 hover:shadow-lg',
              statusFilter === 'todos'
                ? isDark
                  ? 'border-teal-500/40 bg-teal-500/[0.08]'
                  : 'border-teal-300 bg-teal-50/70'
                : isDark
                  ? 'border-white/10 bg-[#0b1624] hover:border-teal-500/30'
                  : 'border-slate-200 bg-white hover:border-teal-200',
            ].join(' ')}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Total de chamados
              </span>
              <ClipboardList className="h-5 w-5 shrink-0 text-teal-500 transition-transform duration-300 group-hover:scale-110" />
            </div>
            <p className={`mt-3 text-2xl font-bold tabular-nums ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {tickets.length}
            </p>
            <span className="mt-1 block text-[11px] text-teal-600 dark:text-teal-400">
              Visualizar todos
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('aberto')}
            className={[
              'group min-h-[44px] min-w-0 rounded-2xl border p-4 text-left shadow-sm',
              'transition-all duration-300 hover:-translate-y-1 hover:shadow-lg',
              statusFilter === 'aberto'
                ? isDark
                  ? 'border-amber-400/50 bg-amber-500/[0.08]'
                  : 'border-amber-300 bg-amber-50/70'
                : isDark
                  ? 'border-white/10 bg-[#0b1624] hover:border-amber-500/30'
                  : 'border-slate-200 bg-white hover:border-amber-200',
            ].join(' ')}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Chamados abertos
              </span>
              <CircleAlert className="h-5 w-5 shrink-0 text-amber-500 transition-transform duration-300 group-hover:scale-110" />
            </div>
            <p className={`mt-3 text-2xl font-bold tabular-nums ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {counts['aberto'] ?? 0}
            </p>
            <span className="mt-1 block text-[11px] text-amber-600 dark:text-amber-400">
              Aguardando atendimento
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('em_andamento')}
            className={[
              'group min-h-[44px] min-w-0 rounded-2xl border p-4 text-left shadow-sm',
              'transition-all duration-300 hover:-translate-y-1 hover:shadow-lg',
              statusFilter === 'em_andamento'
                ? isDark
                  ? 'border-blue-400/50 bg-blue-500/[0.08]'
                  : 'border-blue-300 bg-blue-50/70'
                : isDark
                  ? 'border-white/10 bg-[#0b1624] hover:border-blue-500/30'
                  : 'border-slate-200 bg-white hover:border-blue-200',
            ].join(' ')}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Em atendimento
              </span>
              <Clock3 className="h-5 w-5 shrink-0 text-blue-500 transition-transform duration-300 group-hover:scale-110" />
            </div>
            <p className={`mt-3 text-2xl font-bold tabular-nums ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {counts['em_andamento'] ?? 0}
            </p>
            <span className="mt-1 block text-[11px] text-blue-600 dark:text-blue-400">
              Em execução pelos técnicos
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('aguardando')}
            className={[
              'group min-h-[44px] min-w-0 rounded-2xl border p-4 text-left shadow-sm',
              'transition-all duration-300 hover:-translate-y-1 hover:shadow-lg',
              statusFilter === 'aguardando'
                ? isDark
                  ? 'border-violet-400/50 bg-violet-500/[0.08]'
                  : 'border-violet-300 bg-violet-50/70'
                : isDark
                  ? 'border-white/10 bg-[#0b1624] hover:border-violet-500/30'
                  : 'border-slate-200 bg-white hover:border-violet-200',
            ].join(' ')}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Aguardando usuário
              </span>
              <CheckCircle2 className="h-5 w-5 shrink-0 text-violet-500 transition-transform duration-300 group-hover:scale-110" />
            </div>
            <p className={`mt-3 text-2xl font-bold tabular-nums ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {counts['aguardando'] ?? 0}
            </p>
            <span className="mt-1 block text-[11px] text-violet-600 dark:text-violet-400">
              Dependem de retorno
            </span>
          </button>

        </div>

        {/* PESQUISA */}

        <div
          className={[
            'min-w-0 rounded-2xl border p-4 shadow-sm transition-colors duration-300',
            isDark
              ? 'border-white/10 bg-[#0b1624]'
              : 'border-slate-200 bg-white',
          ].join(' ')}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-800'}`}>
                Localizar chamados
              </h2>
              <p className={`mt-0.5 text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                Pesquise por protocolo, assunto, solicitante, setor ou técnico.
              </p>
            </div>

            <span className={`text-xs font-medium tabular-nums ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {filtered.length} resultado(s)
            </span>
          </div>

          <div className="relative">
            <Search
              className={[
                'pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2',
                isDark ? 'text-slate-500' : 'text-slate-400',
              ].join(' ')}
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Digite o protocolo, assunto ou nome..."
              aria-label="Pesquisar chamados"
              className={[
                'min-h-[44px] w-full rounded-xl border py-3 pl-11 pr-12 text-base outline-none sm:h-12 sm:text-sm',
                'transition-all duration-200 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10',
                isDark
                  ? 'border-white/10 bg-white/[0.03] text-white placeholder:text-slate-500'
                  : 'border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400',
              ].join(' ')}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Limpar pesquisa"
                className={[
                  'absolute right-2.5 top-1/2 flex min-h-[36px] min-w-[36px] -translate-y-1/2 items-center justify-center rounded-lg',
                  'transition-colors duration-200',
                  isDark
                    ? 'text-slate-400 hover:bg-white/10 hover:text-white'
                    : 'text-slate-400 hover:bg-slate-200 hover:text-slate-700',
                ].join(' ')}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* FILTROS POR RESPONSÁVEL */}

        <div
          className={[
            'transition-all duration-200 ease-out',
            'flex min-w-0 flex-wrap items-center gap-1.5 rounded-xl border p-2.5 shadow-sm sm:p-2',
            isDark
              ? 'border-white/10 bg-[#0b1624]'
              : 'border-slate-200 bg-white',
          ].join(' ')}
        >
          <span
            className={[
              'transition-all duration-200 ease-out',
              'flex w-full items-center gap-1.5 px-1.5 py-1 text-xs font-semibold uppercase tracking-wider sm:w-auto sm:px-2 sm:py-0',
              isDark ? 'text-slate-400' : 'text-slate-500',
            ].join(' ')}
          >
            <Filter className="h-3.5 w-3.5 shrink-0" />
            Responsável:
          </span>

          <button
            type="button"
            onClick={() => setTechFilter('todos')}
            className={[
              'min-h-[40px] transition-all duration-200 ease-out active:scale-[0.97] sm:min-h-0',
              'rounded-lg px-3 py-1.5 text-xs font-medium',
              techFilter === 'todos'
                ? 'bg-[#00A896] text-white shadow-sm'
                : isDark
                  ? 'text-slate-300 hover:bg-white/5'
                  : 'text-slate-600 hover:bg-slate-100',
            ].join(' ')}
          >
            Todos ({tickets.length})
          </button>

          <button
            type="button"
            onClick={() => setTechFilter('sem_tecnico')}
            className={[
              'min-h-[40px] transition-all duration-200 ease-out active:scale-[0.97] sm:min-h-0',
              'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium',
              techFilter === 'sem_tecnico'
                ? 'bg-amber-600 text-white shadow-sm'
                : isDark
                  ? 'bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                  : 'bg-amber-50 text-amber-700 hover:bg-amber-100',
            ].join(' ')}
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400" />
            Livres na Fila ({unassignedCount})
          </button>

          <button
            type="button"
            onClick={() => setTechFilter('meus')}
            className={[
              'min-h-[40px] transition-all duration-200 ease-out active:scale-[0.97] sm:min-h-0',
              'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium',
              techFilter === 'meus'
                ? 'bg-[#00A896] text-white shadow-sm'
                : isDark
                  ? 'bg-teal-500/10 text-teal-300 hover:bg-teal-500/20'
                  : 'bg-teal-50 text-teal-700 hover:bg-teal-100',
            ].join(' ')}
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-teal-400" />
            Atribuídos a Mim ({myCount})
          </button>

          <div
            className={[
              'mx-1 hidden h-4 w-px sm:block',
              isDark ? 'bg-white/10' : 'bg-slate-200',
            ].join(' ')}
          />

          {mockTechnicians.map((tech) => {
            const isSelected = techFilter === tech.name;

            const techTicketCount = tickets.filter(
              (t) =>
                t.assignee === tech.name &&
                t.status !== 'fechado' &&
                t.status !== 'resolvido'
            ).length;

            return (
              <button
                type="button"
                key={tech.email}
                onClick={() => setTechFilter(tech.name)}
                className={[
                  'min-h-[40px] transition-all duration-200 ease-out active:scale-[0.97] sm:min-h-0',
                  'rounded-lg px-2.5 py-1.5 text-xs font-medium',
                  isSelected
                    ? 'bg-[#00A896] text-white shadow-sm'
                    : isDark
                      ? 'text-slate-300 hover:bg-white/5'
                      : 'text-slate-600 hover:bg-slate-100',
                ].join(' ')}
              >
                {tech.name.split(' ')[0]} ({techTicketCount})
              </button>
            );
          })}
        </div>

        {/* FILTROS POR STATUS */}

        <div className="flex flex-wrap gap-2">
          {statusFilters.map((f) => {
            const active = statusFilter === f.id;

            const count =
              f.id === 'todos'
                ? tickets.length
                : counts[f.id] ?? 0;

            return (
              <button
                type="button"
                key={f.id}
                onClick={() => setStatusFilter(f.id)}
                className={[
                  'min-h-[40px] transition-all duration-200 ease-out active:scale-[0.97] sm:min-h-0',
                  'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium',
                  active
                    ? 'border-[#00A896] bg-[#00A896] text-white shadow-sm'
                    : isDark
                      ? 'border-white/10 bg-[#0b1624] text-slate-300 hover:border-teal-500/40 hover:bg-white/5'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:bg-teal-50',
                ].join(' ')}
              >
                {f.label}

                <span
                  className={[
                    'rounded-full px-1.5 py-0.5 text-[10px] tabular-nums',
                    active
                      ? 'bg-white/20 text-white'
                      : isDark
                        ? 'bg-white/10 text-slate-400'
                        : 'bg-slate-100 text-slate-500',
                  ].join(' ')}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* TABELA / ESTADO VAZIO */}

        {filtered.length === 0 ? (
          <div
            className={[
              'flex flex-col items-center justify-center rounded-2xl border px-4 py-14 text-center shadow-sm sm:py-16',
              isDark
                ? 'border-white/10 bg-[#0b1624]'
                : 'border-slate-200 bg-white',
            ].join(' ')}
          >
            <div
              className={[
                'mb-4 flex h-14 w-14 items-center justify-center rounded-full',
                isDark ? 'bg-white/5' : 'bg-slate-100',
              ].join(' ')}
            >
              <Inbox
                className={[
                  'h-7 w-7',
                  isDark ? 'text-slate-500' : 'text-slate-400',
                ].join(' ')}
              />
            </div>

            <p
              className={[
                'text-sm font-semibold',
                isDark ? 'text-slate-100' : 'text-slate-800',
              ].join(' ')}
            >
              Nenhum chamado encontrado
            </p>

            <p
              className={[
                'mt-1 text-xs',
                isDark ? 'text-slate-400' : 'text-slate-500',
              ].join(' ')}
            >
              Tente ajustar os filtros de responsável ou a busca
              textual.
            </p>
          </div>
        ) : (
          <div
            className={[
              'min-w-0 overflow-hidden rounded-2xl border shadow-sm',
              isDark
                ? 'border-white/10 bg-[#0b1624]'
                : 'border-slate-200 bg-white',
            ].join(' ')}
          >
            <div className="w-full overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr
                    className={
                      isDark
                        ? 'border-b border-white/10 bg-white/[0.03] text-xs text-slate-400'
                        : 'border-b border-slate-200 bg-slate-50 text-xs text-slate-600'
                    }
                  >
                    <th className="px-4 py-3.5">Protocolo</th>
                    <th className="px-4 py-3.5">Assunto &amp; Contexto</th>
                    <th className="px-4 py-3.5">Solicitante</th>
                    <th className="px-4 py-3.5">Setor</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Responsável</th>
                    <th className="px-4 py-3.5 text-right">Ações</th>
                  </tr>
                </thead>

                <tbody
                  className={
                    isDark
                      ? 'divide-y divide-white/10'
                      : 'divide-y divide-slate-100'
                  }
                >
                  {filtered.map((t) => {
                    const transferMsg = getTransferInfo(t);
                    const isMine = t.assignee === techName;

                    return (
                      <tr
                        key={t.id}
                        className={[
                          'group transition-all duration-200 ease-out',
                          isDark
                            ? 'hover:bg-teal-500/[0.06]'
                            : 'hover:bg-teal-50/70',
                        ].join(' ')}
                      >
                        <td
                          className={[
                            'whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold',
                            isDark ? 'text-slate-300' : 'text-slate-700',
                          ].join(' ')}
                        >
                          {t.protocol}
                        </td>

                        <td className="max-w-[260px] px-4 py-3.5">
                          <div
                            className={[
                              'truncate font-medium',
                              isDark ? 'text-slate-100' : 'text-slate-800',
                            ].join(' ')}
                            title={t.title}
                          >
                            {t.title}
                          </div>

                          {transferMsg && (
                            <div
                              className={[
                                'mt-1 inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium',
                                isDark
                                  ? 'border-purple-400/20 bg-purple-500/10 text-purple-300'
                                  : 'border-purple-200 bg-purple-50 text-purple-700',
                              ].join(' ')}
                            >
                              <ArrowRightLeft className="h-3 w-3 shrink-0" />
                              Transferido
                            </div>
                          )}
                        </td>

                        <td
                          className={[
                            'whitespace-nowrap px-4 py-3.5 text-xs',
                            isDark ? 'text-slate-300' : 'text-slate-700',
                          ].join(' ')}
                        >
                          {t.requesterName}
                        </td>

                        <td
                          className={[
                            'whitespace-nowrap px-4 py-3.5 text-xs',
                            isDark ? 'text-slate-400' : 'text-slate-600',
                          ].join(' ')}
                        >
                          {t.requesterDepartment}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5">
                          <StatusBadge status={t.status} />
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                          {t.assignee ? (
                            <div className="flex items-center gap-1.5">
                              <span
                                className={[
                                  'h-2 w-2 shrink-0 rounded-full',
                                  isMine
                                    ? 'bg-cyan-400'
                                    : isDark
                                      ? 'bg-slate-500'
                                      : 'bg-slate-400',
                                ].join(' ')}
                              />

                              <span
                                className={[
                                  'font-medium',
                                  isMine
                                    ? isDark
                                      ? 'font-semibold text-cyan-300'
                                      : 'font-semibold text-cyan-700'
                                    : isDark
                                      ? 'text-slate-300'
                                      : 'text-slate-600',
                                ].join(' ')}
                              >
                                {t.assignee}
                              </span>
                            </div>
                          ) : (
                            <span
                              className={[
                                'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold',
                                isDark
                                  ? 'border-amber-400/20 bg-amber-500/10 text-amber-300'
                                  : 'border-amber-200 bg-amber-50 text-amber-700',
                              ].join(' ')}
                            >
                              Aguardando
                            </span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {!isMine &&
                              t.status !== 'fechado' &&
                              t.status !== 'resolvido' && (
                                <button
                                  type="button"
                                  onClick={() => onAssume(t.id)}
                                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#00A896] px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:bg-[#008f80] active:scale-[0.97] sm:min-h-0"
                                  title="Assumir este chamado para mim"
                                >
                                  <UserCheck className="h-3.5 w-3.5 shrink-0" />
                                  Assumir
                                </button>
                              )}

                            <Button
                              size="sm"
                              variant="secondary"
                              className="min-h-[36px] sm:min-h-0"
                              onClick={() => onOpenTicket(t.id)}
                            >
                              Abrir
                              <ArrowRight className="ml-1 h-3.5 w-3.5 shrink-0" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}