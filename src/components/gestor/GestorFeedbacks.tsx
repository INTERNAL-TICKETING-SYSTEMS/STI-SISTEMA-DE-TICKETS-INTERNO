import React, { useMemo, useState, useEffect } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  ClipboardList,
  Filter,
  Lightbulb,
  Search,
  ShieldAlert,
  User,
  X,
  CalendarDays,
} from 'lucide-react';

import { useGestorTheme } from '@/components/gestor/GestorSidebar';
import { listarFeedbacks } from '@/services/chamadoService';

/*
|--------------------------------------------------------------------------
| TIPOS
|--------------------------------------------------------------------------
*/

type FeedbackType = 'falha' | 'sugestao' | 'demanda_gerencial';

type FeedbackStatus = 'Novo' | 'Em análise' | 'Concluído' | 'Descartado';

type FeedbackPriority = 'alta' | 'media' | 'baixa';

interface FeedbackRecord {
  id: string;
  type: FeedbackType;
  date: string;
  title: string;
  description: string;
  requester: string;
  department: string;
  profile: 'Servidor' | 'Gestor';
  priority: FeedbackPriority;
  status: FeedbackStatus;
}

const typeConfig: Record<
  FeedbackType,
  { label: string; icon: React.ElementType }
> = {
  falha: { label: 'Falha', icon: AlertCircle },
  sugestao: { label: 'Sugestão', icon: Lightbulb },
  demanda_gerencial: { label: 'Demanda gerencial', icon: BarChart3 },
};

const statuses: FeedbackStatus[] = [
  'Novo',
  'Em análise',
  'Concluído',
  'Descartado',
];

interface GestorFeedbacksProps {
  currentRole?: string;
  activeUserName?: string;
  activeUserDepartment?: string;
}

function mapTipoBackend(tipo?: string): FeedbackType {
  const t = String(tipo || '').toLowerCase();
  if (t.includes('falha')) return 'falha';
  if (t.includes('sugest')) return 'sugestao';
  return 'demanda_gerencial';
}

export default function GestorFeedbacks({
  currentRole,
  activeUserName,
  activeUserDepartment,
}: GestorFeedbacksProps) {
  const { isDark } = useGestorTheme();

  const [records, setRecords] = useState<FeedbackRecord[]>([]);
  const [selectedType, setSelectedType] = useState<'todos' | FeedbackType>('todos');
  const [search, setSearch] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<FeedbackRecord | null>(null);

  useEffect(() => {
    let ativo = true;

    const carregar = async () => {
      try {
        const lista = await listarFeedbacks();
        if (!ativo) return;

        const mapeados: FeedbackRecord[] = lista.map((item) => {
          const tipo = mapTipoBackend(item.tipo);
          return {
            id: `FB-${item.id}`,
            type: tipo,
            date: item.criado_em
              ? new Date(item.criado_em).toLocaleString('pt-BR')
              : new Date().toLocaleString('pt-BR'),
            title: item.nota
              ? `${typeConfig[tipo].label} — Avaliação ${item.nota}/5`
              : typeConfig[tipo].label,
            description: item.comentario || '',
            requester: item.usuario_email || 'Usuário',
            department: activeUserDepartment || 'DETRAN-TO',
            profile: currentRole === 'gestor' ? 'Gestor' : 'Servidor',
            priority: item.nota && item.nota <= 2 ? 'alta' : 'media',
            status: 'Novo',
          };
        });

        setRecords((prev) => {
          const statusPorId = new Map(prev.map((r) => [r.id, r.status]));
          return mapeados.map((item) => ({
            ...item,
            status: statusPorId.get(item.id) || item.status,
          }));
        });
      } catch (err) {
        console.error('[GestorFeedbacks] Erro ao carregar feedbacks:', err);
      }
    };

    void carregar();
    const timer = window.setInterval(() => {
      void carregar();
    }, 6000);

    return () => {
      ativo = false;
      window.clearInterval(timer);
    };
  }, [activeUserDepartment, currentRole]);

  useEffect(() => {
    if (!selectedRecord) return;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedRecord(null);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedRecord]);

  const failureCount = records.filter((record) => record.type === 'falha').length;
  const suggestionCount = records.filter((record) => record.type === 'sugestao').length;
  const managementCount = records.filter(
    (record) => record.type === 'demanda_gerencial'
  ).length;

  const filteredRecords = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return records.filter((record) => {
      const matchesType =
        selectedType === 'todos' || record.type === selectedType;

      const matchesSearch =
        !normalizedSearch ||
        record.id.toLowerCase().includes(normalizedSearch) ||
        record.title.toLowerCase().includes(normalizedSearch) ||
        record.description.toLowerCase().includes(normalizedSearch) ||
        record.requester.toLowerCase().includes(normalizedSearch) ||
        record.department.toLowerCase().includes(normalizedSearch);

      return matchesType && matchesSearch;
    });
  }, [records, selectedType, search]);

  const updateStatus = (id: string, status: FeedbackStatus) => {
    setRecords((current) =>
      current.map((record) =>
        record.id === id ? { ...record, status } : record
      )
    );
    setSelectedRecord((current) =>
      current?.id === id ? { ...current, status } : current,
    );
  };

  const getTypeClasses = (type: FeedbackType) => {
    if (type === 'falha') {
      return isDark
        ? 'border-red-500/20 bg-red-500/10 text-red-300'
        : 'border-red-200 bg-red-50 text-red-700';
    }

    if (type === 'sugestao') {
      return isDark
        ? 'border-amber-500/20 bg-amber-500/10 text-amber-300'
        : 'border-amber-200 bg-amber-50 text-amber-700';
    }

    return isDark
      ? 'border-violet-500/20 bg-violet-500/10 text-violet-300'
      : 'border-violet-200 bg-violet-50 text-violet-700';
  };

  const getStatusClasses = (status: FeedbackStatus) => {
    switch (status) {
      case 'Novo':
        return isDark
          ? 'border-blue-500/20 bg-blue-500/10 text-blue-300'
          : 'border-blue-200 bg-blue-50 text-blue-700';
      case 'Em análise':
        return isDark
          ? 'border-amber-500/20 bg-amber-500/10 text-amber-300'
          : 'border-amber-200 bg-amber-50 text-amber-700';
      case 'Concluído':
        return isDark
          ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300'
          : 'border-emerald-200 bg-emerald-50 text-emerald-700';
      case 'Descartado':
        return isDark
          ? 'border-slate-500/20 bg-slate-500/10 text-slate-300'
          : 'border-slate-200 bg-slate-50 text-slate-600';
    }
  };

  const getPriorityClasses = (priority: FeedbackPriority) => {
    switch (priority) {
      case 'alta':
        return isDark ? 'text-red-300' : 'text-red-600';
      case 'media':
        return isDark ? 'text-amber-300' : 'text-amber-600';
      case 'baixa':
        return isDark ? 'text-emerald-300' : 'text-emerald-600';
    }
  };

  const priorityLabel = (priority: FeedbackPriority) => {
    if (priority === 'alta') return 'alta';
    if (priority === 'media') return 'média';
    return 'baixa';
  };

  const panelClass = isDark
    ? 'border-white/10 bg-[#0b1624]'
    : 'border-slate-200 bg-white';

  const titleClass = isDark ? 'text-white' : 'text-slate-900';
  const mutedClass = isDark ? 'text-slate-400' : 'text-slate-600';
  const labelClass = isDark ? 'text-slate-500' : 'text-slate-400';
  const valueClass = isDark ? 'text-slate-300' : 'text-slate-700';

  return (
    <div className={`w-full min-w-0 overflow-x-hidden ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
      <div className="mx-auto w-full max-w-[1400px] min-w-0 space-y-5 sm:space-y-6">
        <section className={`min-w-0 rounded-2xl border p-4 shadow-sm sm:p-5 ${panelClass}`}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-start gap-3.5 sm:gap-4">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${isDark
                    ? 'bg-teal-500/10 text-teal-300'
                    : 'bg-teal-50 text-teal-600'
                  }`}
              >
                <MessageSquareIcon />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h1 className={`text-xl font-bold tracking-tight sm:text-2xl ${titleClass}`}>
                    Central de Feedbacks &amp; Demandas
                  </h1>
                  <span
                    className={`rounded-lg border px-2.5 py-1 text-xs font-bold tabular-nums lg:hidden ${isDark
                        ? 'border-white/10 bg-white/[0.03] text-slate-200'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                  >
                    {records.length} ativos
                  </span>
                </div>
                <p className={`mt-1 text-xs font-medium sm:text-sm ${mutedClass}`}>
                  Console Técnico
                </p>
                <p className={`mt-1 text-xs leading-relaxed sm:text-sm ${mutedClass}`}>
                  Acompanhe problemas, sugestões de aprimoramento e solicitações
                  de relatórios em um único lugar.
                </p>
              </div>
            </div>

            <div
              className={`hidden shrink-0 rounded-xl border px-4 py-3 text-right lg:block ${isDark
                  ? 'border-white/10 bg-white/[0.03]'
                  : 'border-slate-200 bg-slate-50'
                }`}
            >
              <p className={`text-[10px] font-bold uppercase tracking-wider ${labelClass}`}>
                Registros ativos
              </p>
              <p className={`mt-1 text-2xl font-bold tabular-nums ${titleClass}`}>
                {records.length}
              </p>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-3">
          <SummaryCard
            icon={AlertCircle}
            title="Falha"
            description="Ocorrências reportadas"
            count={failureCount}
            isDark={isDark}
            iconClass={isDark ? 'bg-red-500/10 text-red-300' : 'bg-red-50 text-red-600'}
            onClick={() => setSelectedType('falha')}
          />

          <SummaryCard
            icon={Lightbulb}
            title="Sugestão"
            description="Propostas de melhoria"
            count={suggestionCount}
            isDark={isDark}
            iconClass={isDark ? 'bg-amber-500/10 text-amber-300' : 'bg-amber-50 text-amber-600'}
            onClick={() => setSelectedType('sugestao')}
          />

          <SummaryCard
            icon={BarChart3}
            title="Demanda gerencial"
            description="Solicitações institucionais"
            count={managementCount}
            isDark={isDark}
            iconClass={isDark ? 'bg-violet-500/10 text-violet-300' : 'bg-violet-50 text-violet-600'}
            onClick={() => setSelectedType('demanda_gerencial')}
          />
        </div>

        <section className={`min-w-0 rounded-2xl border p-4 ${panelClass}`}>
          <div className="flex flex-col gap-3.5 sm:gap-4">
            <div className="flex items-center gap-2">
              <Filter className={`h-4 w-4 shrink-0 ${mutedClass}`} />
              <span className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                Filtrar registros
              </span>
            </div>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {[
                  { key: 'todos' as const, label: `Todos (${records.length})` },
                  { key: 'falha' as const, label: 'Falha' },
                  { key: 'sugestao' as const, label: 'Sugestão' },
                  { key: 'demanda_gerencial' as const, label: 'Demanda gerencial' },
                ].map((filter) => {
                  const active = selectedType === filter.key;

                  return (
                    <button
                      key={filter.key}
                      type="button"
                      onClick={() => setSelectedType(filter.key)}
                      className={[
                        'min-h-[44px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors sm:min-h-[38px]',
                        active
                          ? 'border-teal-500 bg-teal-500 text-white shadow-sm'
                          : isDark
                            ? 'border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/[0.06] hover:text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                      ].join(' ')}
                    >
                      <span className="truncate">{filter.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:max-w-xs">
                <Search className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${labelClass}`} />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar registro..."
                  className={[
                    'min-h-[44px] w-full rounded-lg border pl-9 pr-3 text-base outline-none focus:ring-2 focus:ring-teal-500/30 sm:h-10 sm:min-h-0 sm:text-sm',
                    isDark
                      ? 'border-white/10 bg-white/[0.03] text-white placeholder:text-slate-500 focus:border-teal-500/50'
                      : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-teal-500',
                  ].join(' ')}
                />
              </div>
            </div>
          </div>
        </section>

        <section className={`min-w-0 overflow-hidden rounded-2xl border ${panelClass}`}>
          <div className={`flex items-center justify-between border-b px-4 py-3.5 sm:px-5 sm:py-4 ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
            <div className="min-w-0">
              <h2 className={`text-base font-bold ${titleClass}`}>Registros</h2>
              <p className={`mt-0.5 text-xs ${labelClass}`}>
                {filteredRecords.length}{' '}
                {filteredRecords.length === 1
                  ? 'registro encontrado'
                  : 'registros encontrados'}
              </p>
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-14 text-center sm:py-16">
              <div className={`flex h-14 w-14 items-center justify-center rounded-full ${isDark ? 'bg-slate-500/10 text-slate-400' : 'bg-slate-100 text-slate-400'}`}>
                <Search className="h-6 w-6" />
              </div>
              <p className={`mt-4 font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                Nenhum registro encontrado
              </p>
              <p className={`mt-1 text-sm ${labelClass}`}>
                Tente alterar o filtro ou a busca.
              </p>
            </div>
          ) : (
            <div className={`divide-y ${isDark ? 'divide-white/10' : 'divide-slate-200'}`}>
              {filteredRecords.map((record) => {
                const TypeIcon = typeConfig[record.type].icon;

                return (
                  <article
                    key={record.id}
                    className={`min-w-0 p-4 sm:p-5 ${isDark ? 'hover:bg-white/[0.02]' : 'hover:bg-slate-50'}`}
                  >
                    <div className="flex min-w-0 flex-col gap-4 sm:gap-5">
                      <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div className="flex min-w-0 items-start gap-3">
                          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${getTypeClasses(record.type)}`}>
                            <TypeIcon className="h-5 w-5" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`rounded-md border px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${getTypeClasses(record.type)}`}>
                                {typeConfig[record.type].label}
                              </span>
                              <span className={`font-mono text-xs font-bold ${mutedClass}`}>
                                {record.id}
                              </span>
                              <span className={`text-xs ${labelClass}`}>
                                {record.date}
                              </span>
                            </div>

                            <h3 className={`mt-3 break-words text-base font-bold ${titleClass}`}>
                              {record.title}
                            </h3>
                            <p className={`mt-2 max-w-4xl break-words text-sm leading-6 ${mutedClass}`}>
                              {record.description}
                            </p>
                          </div>
                        </div>

                        <select
                          value={record.status}
                          onChange={(event) =>
                            updateStatus(record.id, event.target.value as FeedbackStatus)
                          }
                          className={`min-h-[44px] w-full rounded-lg border px-3 py-2 text-sm font-semibold outline-none focus:ring-2 focus:ring-teal-500/30 sm:min-h-0 sm:w-auto sm:text-xs ${getStatusClasses(record.status)} ${isDark ? 'bg-[#0b1624]' : 'bg-white'}`}
                          aria-label={`Status do registro ${record.id}`}
                        >
                          {statuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className={`flex flex-col gap-4 border-t pt-4 lg:flex-row lg:items-center lg:justify-between ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
                        <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:gap-x-8 sm:gap-y-3">
                          <InfoItem
                            icon={User}
                            label="Solicitante"
                            value={record.requester}
                            labelClass={labelClass}
                            valueClass={valueClass}
                          />
                          <InfoItem
                            icon={ClipboardList}
                            label="Setor"
                            value={record.department}
                            labelClass={labelClass}
                            valueClass={valueClass}
                          />
                          <InfoItem
                            icon={ShieldAlert}
                            label="Perfil"
                            value={record.profile}
                            labelClass={labelClass}
                            valueClass={valueClass}
                          />
                          <div>
                            <p className={`text-[10px] font-bold uppercase tracking-wide ${labelClass}`}>
                              Prioridade
                            </p>
                            <p className={`text-xs font-bold capitalize ${getPriorityClasses(record.priority)}`}>
                              {record.priority}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedRecord(record)}
                          className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors sm:min-h-0 sm:w-auto sm:self-start sm:border-transparent sm:px-3 ${isDark
                              ? 'border-white/10 text-teal-300 hover:bg-teal-500/10'
                              : 'border-slate-200 text-teal-600 hover:bg-teal-50'
                            }`}
                        >
                          Ver detalhes
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>


      {selectedRecord && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-slate-950/70 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedRecord(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-detail-title"
            className={[
              'my-auto w-full max-w-2xl overflow-hidden rounded-3xl border shadow-2xl',
              'animate-in fade-in zoom-in-95 duration-200',
              isDark
                ? 'border-white/10 bg-[#0b1624] text-slate-100 shadow-black/50'
                : 'border-white/70 bg-white text-slate-900 shadow-slate-900/20',
            ].join(' ')}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-teal-700 via-teal-600 to-cyan-700 px-5 py-6 text-white sm:px-7 sm:py-7">
              <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
              <div className="relative flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-inner">
                    {React.createElement(typeConfig[selectedRecord.type].icon, { className: 'h-6 w-6' })}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-50/80">Detalhes do registro</p>
                    <h2 id="feedback-detail-title" className="mt-1 break-words text-xl font-extrabold tracking-tight sm:text-2xl">
                      {selectedRecord.title}
                    </h2>
                    <p className="mt-2 font-mono text-xs font-semibold text-white/75">{selectedRecord.id}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRecord(null)}
                  aria-label="Fechar detalhes"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/70"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="max-h-[min(68vh,620px)] space-y-5 overflow-y-auto p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full border px-3 py-1.5 text-xs font-bold ${getTypeClasses(selectedRecord.type)}`}>
                  {typeConfig[selectedRecord.type].label}
                </span>
                <span className={`rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusClasses(selectedRecord.status)}`}>
                  {selectedRecord.status}
                </span>
                <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${getPriorityClasses(selectedRecord.priority)} ${isDark ? 'bg-white/[0.05]' : 'bg-slate-100'}`}>
                  Prioridade {priorityLabel(selectedRecord.priority)}
                </span>
              </div>

              <div className={`rounded-2xl border p-4 sm:p-5 ${isDark ? 'border-white/10 bg-white/[0.03]' : 'border-slate-200 bg-slate-50'}`}>
                <div className="flex items-center gap-2">
                  <MessageSquareIcon />
                  <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Descrição completa</h3>
                </div>
                <p className={`mt-3 whitespace-pre-wrap break-words text-sm leading-7 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  {selectedRecord.description || 'Nenhuma descrição foi informada.'}
                </p>
              </div>

              <div>
                <h3 className={`mb-3 text-xs font-bold uppercase tracking-[0.14em] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Informações do registro</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    { label: 'Solicitante', value: selectedRecord.requester, icon: User },
                    { label: 'Setor', value: selectedRecord.department, icon: ClipboardList },
                    { label: 'Perfil', value: selectedRecord.profile, icon: ShieldAlert },
                    { label: 'Data de registro', value: selectedRecord.date, icon: CalendarDays },
                  ].map((item) => (
                    <div key={item.label} className={`flex min-w-0 items-start gap-3 rounded-xl border p-3.5 ${isDark ? 'border-white/10 bg-white/[0.02]' : 'border-slate-200 bg-white'}`}>
                      <item.icon className={`mt-0.5 h-4 w-4 shrink-0 ${isDark ? 'text-teal-300' : 'text-teal-700'}`} />
                      <div className="min-w-0">
                        <p className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{item.label}</p>
                        <p className={`mt-1 break-words text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{item.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className={`flex justify-end border-t px-5 py-4 sm:px-7 ${isDark ? 'border-white/10 bg-white/[0.02]' : 'border-slate-100 bg-slate-50/80'}`}>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-teal-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-teal-900/15 transition hover:bg-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
              >
                Fechar detalhes
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function MessageSquareIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 8h10M7 12h6m-9 7 2.5-3H18a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h.5L4 19Z"
      />
    </svg>
  );
}

interface SummaryCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
  count: number;
  isDark: boolean;
  iconClass: string;
  onClick: () => void;
}

function SummaryCard({
  icon: Icon,
  title,
  description,
  count,
  isDark,
  iconClass,
  onClick,
}: SummaryCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'group flex min-h-[108px] w-full min-w-0 items-center justify-between gap-3 rounded-2xl border p-4 text-left shadow-sm transition-all sm:min-h-[130px] sm:p-5',
        isDark
          ? 'border-white/10 bg-[#0b1624] hover:border-teal-500/30 hover:bg-[#102033]'
          : 'border-slate-200 bg-white hover:border-teal-300 hover:bg-slate-50',
        'hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-teal-500/40',
      ].join(' ')}
    >
      <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${iconClass}`}>
          <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
        </div>

        <div className="min-w-0">
          <p className={`text-2xl font-bold tabular-nums sm:text-3xl ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {count}
          </p>
          <p className={`mt-0.5 truncate text-sm font-bold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
            {title}
          </p>
          <p className={`mt-0.5 truncate text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
            {description}
          </p>
        </div>
      </div>

      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${isDark ? 'bg-white/5 text-slate-400 group-hover:bg-teal-500/10 group-hover:text-teal-300' : 'bg-slate-50 text-slate-400 group-hover:bg-teal-50 group-hover:text-teal-600'}`}>
        <ArrowRight className="h-4 w-4" />
      </span>
    </button>
  );
}

interface InfoItemProps {
  icon: React.ElementType;
  label: string;
  value: string;
  labelClass: string;
  valueClass: string;
}

function InfoItem({
  icon: Icon,
  label,
  value,
  labelClass,
  valueClass,
}: InfoItemProps) {
  return (
    <div className="flex min-w-0 items-start gap-2 sm:items-center">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 sm:mt-0" />
      <div className="min-w-0">
        <p className={`text-[10px] font-bold uppercase tracking-wide ${labelClass}`}>
          {label}
        </p>
        <p className={`break-all text-xs font-semibold sm:break-words ${valueClass}`}>
          {value}
        </p>
      </div>
    </div>
  );
}