import { registrarAuditoria } from '../../services/auditService';
import { useState, useMemo } from 'react';
import { Ticket } from '@/types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';
import {
  TrendingUp,
  Clock,
  CheckCircle2,
  Star,
  Download,
  Layers,
} from 'lucide-react';
import { useGestorTheme } from './GestorSidebar';

interface GestorDashboardProps {
  tickets: Ticket[];
  onNavigate?: (page: any) => void;
}

const COLORS = [
  '#00A896',
  '#06b6d4',
  '#3b82f6',
  '#f59e0b',
  '#ec4899',
  '#8b5cf6',
];

export default function GestorDashboard({
  tickets,
}: GestorDashboardProps) {
  const { isDark } = useGestorTheme();

  const [period, setPeriod] = useState<
    '7d' | '30d' | 'ano'
  >('30d');

  const colors = {
    text: isDark
      ? 'text-white'
      : 'text-slate-900',

    textSecondary: isDark
      ? 'text-slate-300'
      : 'text-slate-600',

    textMuted: isDark
      ? 'text-slate-400'
      : 'text-slate-500',

    textFaint: isDark
      ? 'text-slate-500'
      : 'text-slate-400',

    border: isDark
      ? 'border-white/10'
      : 'border-slate-200',

    borderSoft: isDark
      ? 'border-white/5'
      : 'border-slate-200',

    card: isDark
      ? 'bg-[#0b1624]'
      : 'bg-white',

    cardSecondary: isDark
      ? 'bg-slate-900/80'
      : 'bg-slate-100',

    button: isDark
      ? 'bg-white/5 hover:bg-white/10 border-white/10'
      : 'bg-white hover:bg-slate-100 border-slate-200',

    tooltip: isDark
      ? '#070e17'
      : '#ffffff',

    tooltipBorder: isDark
      ? '#334155'
      : '#cbd5e1',

    grid: isDark
      ? '#ffffff10'
      : '#e2e8f0',

    axis: isDark
      ? '#94a3b8'
      : '#64748b',
  };

  const timelineData = useMemo(() => {
    const hoje = new Date();
    const inicio = new Date(hoje);

    if (period === '7d') {
      inicio.setDate(hoje.getDate() - 6);
    } else if (period === '30d') {
      inicio.setDate(hoje.getDate() - 29);
    } else {
      inicio.setMonth(0, 1);
    }

    inicio.setHours(0, 0, 0, 0);

    const dias: {
      chave: string;
      dia: string;
      abertos: number;
      resolvidos: number;
    }[] = [];

    const cursor = new Date(inicio);

    while (cursor <= hoje) {
      const chave = [
        cursor.getFullYear(),
        String(cursor.getMonth() + 1).padStart(2, '0'),
        String(cursor.getDate()).padStart(2, '0'),
      ].join('-');

      dias.push({
        chave,
        dia: cursor.toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
        }),
        abertos: 0,
        resolvidos: 0,
      });

      cursor.setDate(cursor.getDate() + 1);
    }

    const porDia = new Map(
      dias.map((d) => [d.chave, d])
    );

    for (const ticket of tickets) {
      const criado = new Date(ticket.createdAt);

      if (!Number.isNaN(criado.getTime())) {
        const chave = [
          criado.getFullYear(),
          String(criado.getMonth() + 1).padStart(2, '0'),
          String(criado.getDate()).padStart(2, '0'),
        ].join('-');

        const dia = porDia.get(chave);

        if (dia) dia.abertos++;
      }

      if (ticket.resolvedAt) {
        const resolvido = new Date(ticket.resolvedAt);

        if (!Number.isNaN(resolvido.getTime())) {
          const chave = [
            resolvido.getFullYear(),
            String(resolvido.getMonth() + 1).padStart(2, '0'),
            String(resolvido.getDate()).padStart(2, '0'),
          ].join('-');

          const dia = porDia.get(chave);

          if (dia) dia.resolvidos++;
        }
      }
    }

    return dias;
  }, [tickets, period]);

  const total = tickets.length;

  const resolvidos = tickets.filter(
    (t) =>
      t.status === 'resolvido' ||
      t.status === 'fechado'
  ).length;

  const percentualResolvido =
    total > 0
      ? Math.round((resolvidos / total) * 100)
      : 0;

  const ticketsAvaliados = tickets.filter(
    (t) =>
      typeof t.rating === 'number' &&
      t.rating > 0
  );

  const mediaCSAT =
    ticketsAvaliados.length > 0
      ? (
          ticketsAvaliados.reduce(
            (soma, t) => soma + (t.rating || 0),
            0
          ) / ticketsAvaliados.length
        ).toFixed(1)
      : null;

  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};

    tickets.forEach((ticket) => {
      const categoria =
        ticket.category || 'Sem categoria';

      counts[categoria] =
        (counts[categoria] || 0) + 1;
    });

    return Object.entries(counts).map(
      ([name, value]) => ({
        name,
        value,
      })
    );
  }, [tickets]);

  const departmentData = useMemo(() => {
    const counts: Record<string, number> = {};

    tickets.forEach((ticket) => {
      const setor =
        ticket.requesterDepartment ||
        'Setor não informado';

      counts[setor] =
        (counts[setor] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([name, chamados]) => ({
        name,
        chamados,
      }))
      .sort((a, b) => b.chamados - a.chamados)
      .slice(0, 5);
  }, [tickets]);

  const handleExportCSV = () => {
    const headers = [
      'ID',
      'Titulo',
      'Categoria',
      'Setor',
      'Solicitante',
      'Tecnico',
      'Status',
      'Prioridade',
      'Patrimonio',
      'Pecas',
    ];

    const escapeCSV = (value: unknown) =>
      `"${String(value ?? '').replace(/"/g, '""')}"`;

    const rows = tickets.map((ticket) =>
      [
        ticket.id,
        ticket.title,
        ticket.category,
        ticket.requesterDepartment,
        ticket.requesterName,
        ticket.assignee || 'Não atribuído',
        ticket.status,
        ticket.priority,
        ticket.assetTag || 'Não informado',
        ticket.replacedParts || '',
      ]
        .map(escapeCSV)
        .join(',')
    );

    const csvContent =
      '\uFEFF' +
      [
        headers.map(escapeCSV).join(','),
        ...rows,
      ].join('\r\n');

    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `relatorio_chamados_sti_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    registrarAuditoria({
      entidade: 'RELATORIO',
      idEntidade: 'BI_TICKETS_CSV',
      tipoOperacao: 'EXPORTACAO_RELATORIO',
      autor: (() => {
        try {
          const raw =
            localStorage.getItem('sti_user') ||
            localStorage.getItem(
              'sti_active_user'
            );

          return raw
            ? JSON.parse(raw).email
            : 'gestor@sti.chamados.com';
        } catch {
          return 'gestor@sti.chamados.com';
        }
      })(),
      estadoAtual: {
        totalRegistros: tickets.length,
        formato: 'CSV',
      },
      metadados: {
        motivo:
          'Exportação de relatório de chamados',
        exportadoEm: new Date().toISOString(),
      },
    }).catch((err) =>
      console.error(
        '[Auditoria] Falha ao registrar exportação:',
        err
      )
    );
  };

  const periodoSelecionado =
    period === '7d'
      ? 'Últimos 7 dias'
      : period === '30d'
        ? 'Últimos 30 dias'
        : 'Ano de 2026';

  return (
    <div className="w-full space-y-5 overflow-x-hidden sm:space-y-6">
      {/* Cabeçalho */}
      <div
        className={`flex flex-col gap-4 border-b pb-5 md:flex-row md:items-center md:justify-between ${colors.borderSoft}`}
      >
        <div className="min-w-0">
          <h1
            className={`flex flex-wrap items-center gap-2 text-xl font-bold tracking-tight sm:text-2xl ${colors.text}`}
          >
            Painel de Acompanhamento de Chamados

            <span
              className={`rounded-md border border-teal-500/20 bg-teal-500/10 px-2 py-0.5 font-mono text-xs text-teal-500 dark:text-teal-400`}
            >
              Indicadores STI
            </span>
          </h1>

          <p
            className={`mt-1 text-xs sm:text-sm ${colors.textMuted}`}
          >
            Acompanhe os chamados, os prazos e as
            solicitações dos setores.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <div
            className={`grid w-full grid-cols-3 rounded-xl border p-1 text-xs sm:inline-flex sm:w-auto ${colors.border} ${colors.cardSecondary}`}
            aria-label="Selecionar período"
          >
            <button
              type="button"
              onClick={() => setPeriod('7d')}
              aria-pressed={period === '7d'}
              className={`min-h-[40px] rounded-lg px-2.5 py-1.5 font-medium transition-colors sm:px-3 ${
                period === '7d'
                  ? 'bg-cyan-500 font-bold text-slate-950'
                  : `${colors.textMuted} ${
                      isDark
                        ? 'hover:text-white'
                        : 'hover:text-slate-900'
                    }`
              }`}
            >
              7 dias
            </button>

            <button
              type="button"
              onClick={() => setPeriod('30d')}
              aria-pressed={period === '30d'}
              className={`min-h-[40px] rounded-lg px-2.5 py-1.5 font-medium transition-colors sm:px-3 ${
                period === '30d'
                  ? 'bg-cyan-500 font-bold text-slate-950'
                  : `${colors.textMuted} ${
                      isDark
                        ? 'hover:text-white'
                        : 'hover:text-slate-900'
                    }`
              }`}
            >
              30 dias
            </button>

            <button
              type="button"
              onClick={() => setPeriod('ano')}
              aria-pressed={period === 'ano'}
              className={`min-h-[40px] rounded-lg px-2.5 py-1.5 font-medium transition-colors sm:px-3 ${
                period === 'ano'
                  ? 'bg-cyan-500 font-bold text-slate-950'
                  : `${colors.textMuted} ${
                      isDark
                        ? 'hover:text-white'
                        : 'hover:text-slate-900'
                    }`
              }`}
            >
              Ano 2026
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors sm:w-auto ${colors.button} ${colors.textSecondary}`}
          >
            <Download className="h-4 w-4 shrink-0 text-cyan-500 dark:text-cyan-400" />
            Baixar relatório
          </button>
        </div>
      </div>

      {/* Indicadores */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        <div
          className={`min-w-0 rounded-2xl border p-4 shadow-sm sm:p-5 ${colors.border} ${colors.card}`}
        >
          <div
            className={`mb-2 flex items-center justify-between gap-2 text-xs ${colors.textMuted}`}
          >
            <span>Total de Chamados</span>
            <Layers className="h-4 w-4 shrink-0 text-cyan-500 dark:text-cyan-400" />
          </div>

          <p
            className={`text-2xl font-bold tabular-nums ${colors.text}`}
          >
            {total}
          </p>

          <span
            className={`mt-1 flex items-center gap-1 text-[11px] ${colors.textMuted}`}
          >
            <TrendingUp className="h-3 w-3 shrink-0" />
            Chamados registrados no sistema
          </span>
        </div>

        <div
          className={`min-w-0 rounded-2xl border p-4 shadow-sm sm:p-5 ${colors.border} ${colors.card}`}
        >
          <div
            className={`mb-2 flex items-center justify-between gap-2 text-xs ${colors.textMuted}`}
          >
            <span>Tempo Médio para Resolver</span>
            <Clock className="h-4 w-4 shrink-0 text-teal-500 dark:text-teal-400" />
          </div>

          <p
            className={`text-2xl font-bold ${colors.text}`}
          >
            —
          </p>

          <span
            className={`mt-1 block text-[11px] ${colors.textMuted}`}
          >
            Não disponível: falta calcular com os
            horários dos chamados
          </span>
        </div>

        <div
          className={`min-w-0 rounded-2xl border p-4 shadow-sm sm:p-5 ${colors.border} ${colors.card}`}
        >
          <div
            className={`mb-2 flex items-center justify-between gap-2 text-xs ${colors.textMuted}`}
          >
            <span>Avaliação dos Solicitantes</span>
            <Star className="h-4 w-4 shrink-0 text-amber-400" />
          </div>

          {mediaCSAT !== null ? (
            <>
              <p
                className={`text-2xl font-bold tabular-nums ${colors.text}`}
              >
                {mediaCSAT}{' '}
                <span
                  className={`text-xs font-normal ${colors.textMuted}`}
                >
                  / 5
                </span>
              </p>

              <span
                className={`mt-1 block text-[11px] ${colors.textMuted}`}
              >
                {ticketsAvaliados.length}{' '}
                {ticketsAvaliados.length === 1
                  ? 'avaliação recebida'
                  : 'avaliações recebidas'}
              </span>
            </>
          ) : (
            <>
              <p
                className={`text-xl font-bold ${colors.text}`}
              >
                Sem avaliações
              </p>

              <span
                className={`mt-1 block text-[11px] ${colors.textMuted}`}
              >
                Ainda não há notas registradas
              </span>
            </>
          )}
        </div>

        <div
          className={`min-w-0 rounded-2xl border p-4 shadow-sm sm:p-5 ${colors.border} ${colors.card}`}
        >
          <div
            className={`mb-2 flex items-center justify-between gap-2 text-xs ${colors.textMuted}`}
          >
            <span>Chamados Resolvidos</span>
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          </div>

          <p className="text-2xl font-bold tabular-nums text-emerald-500 dark:text-emerald-400">
            {percentualResolvido}%
          </p>

          <span
            className={`mt-1 block text-[11px] ${colors.textMuted}`}
          >
            {resolvidos} de {total} chamados registrados
          </span>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
        {/* Categorias */}
        <div
          className={`min-w-0 rounded-2xl border p-4 sm:p-5 ${colors.border} ${colors.card}`}
        >
          <h3
            className={`mb-1 text-sm font-bold ${colors.text}`}
          >
            Chamados por Categoria
          </h3>

          <p
            className={`mb-4 text-xs ${colors.textMuted}`}
          >
            Veja quais tipos de solicitação aparecem no
            sistema.
          </p>

          {categoryData.length > 0 ? (
            <>
              <div className="h-52 w-full sm:h-56">
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={76}
                      paddingAngle={4}
                      dataKey="value"
                      nameKey="name"
                    >
                      {categoryData.map(
                        (item, index) => (
                          <Cell
                            key={item.name}
                            fill={
                              COLORS[
                                index % COLORS.length
                              ]
                            }
                          />
                        )
                      )}
                    </Pie>

                    <Tooltip
                      formatter={(
                        value,
                        name
                      ) => [
                        `${value} chamados`,
                        name,
                      ]}
                      contentStyle={{
                        backgroundColor:
                          colors.tooltip,
                        borderColor:
                          colors.tooltipBorder,
                        borderRadius: '12px',
                        fontSize: '11px',
                        color: isDark
                          ? '#fff'
                          : '#0f172a',
                      }}
                      itemStyle={{
                        color: isDark
                          ? '#fff'
                          : '#0f172a',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div
                className={`mt-2 grid grid-cols-1 gap-2 border-t pt-3 sm:grid-cols-2 ${colors.borderSoft}`}
              >
                {categoryData.map(
                  (item, index) => (
                    <div
                      key={item.name}
                      className={`flex min-w-0 items-center gap-2 text-xs sm:text-[11px] ${colors.textSecondary}`}
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            COLORS[
                              index %
                                COLORS.length
                            ],
                        }}
                      />

                      <span className="truncate">
                        {item.name} ({item.value})
                      </span>
                    </div>
                  )
                )}
              </div>
            </>
          ) : (
            <div
              className={`flex h-56 items-center justify-center text-center text-sm ${colors.textMuted}`}
            >
              Nenhum chamado registrado para exibir.
            </div>
          )}
        </div>

        {/* Criados e resolvidos */}
        <div
          className={`min-w-0 rounded-2xl border p-4 sm:p-5 lg:col-span-2 ${colors.border} ${colors.card}`}
        >
          <h3
            className={`mb-1 text-sm font-bold ${colors.text}`}
          >
            Chamados Criados e Resolvidos
          </h3>

          <p
            className={`mb-4 text-xs ${colors.textMuted}`}
          >
            Quantidade de chamados criados e resolvidos
            por dia.
          </p>

          <div className="h-56 w-full sm:h-64">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <AreaChart
                data={timelineData}
                margin={{
                  top: 8,
                  right: 8,
                  left: -18,
                  bottom: 0,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={colors.grid}
                />

                <XAxis
                  dataKey="dia"
                  stroke={colors.axis}
                  fontSize={10}
                  minTickGap={
                    period === 'ano' ? 25 : 14
                  }
                />

                <YAxis
                  allowDecimals={false}
                  stroke={colors.axis}
                  fontSize={11}
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor:
                      colors.tooltip,
                    borderColor:
                      colors.tooltipBorder,
                    borderRadius: '12px',
                    fontSize: '11px',
                    color: isDark
                      ? '#fff'
                      : '#0f172a',
                  }}
                  itemStyle={{
                    color: isDark
                      ? '#fff'
                      : '#0f172a',
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="abertos"
                  name="Criados"
                  stroke="#06b6d4"
                  fill="#06b6d4"
                  fillOpacity={0.15}
                />

                <Area
                  type="monotone"
                  dataKey="resolvidos"
                  name="Resolvidos"
                  stroke="#00A896"
                  fill="#00A896"
                  fillOpacity={0.15}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Setores */}
        <div
          className={`min-w-0 rounded-2xl border p-4 sm:p-5 lg:col-span-3 ${colors.border} ${colors.card}`}
        >
          <h3
            className={`mb-1 text-sm font-bold ${colors.text}`}
          >
            Setores com Mais Chamados
          </h3>

          <p
            className={`mb-4 text-xs ${colors.textMuted}`}
          >
            Veja quais setores registraram mais
            solicitações.
          </p>

          {departmentData.length > 0 ? (
            <div className="h-52 w-full sm:h-56">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart
                  data={departmentData}
                  layout="vertical"
                  margin={{
                    top: 4,
                    right: 12,
                    left: 0,
                    bottom: 0,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={colors.grid}
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    allowDecimals={false}
                    stroke={colors.axis}
                    fontSize={11}
                  />

                  <YAxis
                    dataKey="name"
                    type="category"
                    stroke={colors.axis}
                    fontSize={10}
                    width={95}
                  />

                  <Tooltip
                    formatter={(value) => [
                      `${value} chamados`,
                      'Total',
                    ]}
                    contentStyle={{
                      backgroundColor:
                        colors.tooltip,
                      borderColor:
                        colors.tooltipBorder,
                      borderRadius: '12px',
                      fontSize: '11px',
                      color: isDark
                        ? '#fff'
                        : '#0f172a',
                    }}
                    itemStyle={{
                      color: isDark
                        ? '#fff'
                        : '#0f172a',
                    }}
                  />

                  <Bar
                    dataKey="chamados"
                    name="Chamados"
                    fill="#00A896"
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div
              className={`flex h-44 items-center justify-center text-center text-sm ${colors.textMuted}`}
            >
              Nenhum chamado registrado por setor.
            </div>
          )}
        </div>
      </div>

      <p
        className={`text-xs leading-relaxed ${colors.textFaint}`}
      >
        Período selecionado: {periodoSelecionado}. O
        gráfico apresenta os chamados criados e resolvidos
        dentro do período selecionado.
      </p>
    </div>
  );
}