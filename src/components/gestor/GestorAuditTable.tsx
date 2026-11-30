import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  KeyRound,
  Search,
  Download,
  CheckCircle2,
} from 'lucide-react';
import { useGestorTheme } from './GestorSidebar';

interface AuditEvent {
  id: number;
  origem: string;
  entidade: string;
  idEntidade: string;
  tipoOperacao: string;
  autor: string;
  dataHoraEvento: string;
  hashIntegridade: string;
  hashAnterior?: string | null;
}

const API_BASE = (import.meta.env.VITE_API_URL || 'https://data-audit-production.up.railway.app').replace(/\/$/, "");

export default function GestorAuditTable() {
  const { isDark } = useGestorTheme();

  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<
    Record<number, { valid: boolean; checking: boolean }>
  >({});
  const [batchChecking, setBatchChecking] = useState(false);

  const carregarEventos = async () => {
    setLoading(true);

    try {
      const res = await fetch(
        `${API_BASE}/api/v1/audit/events?size=100`
      );

      if (res.ok) {
        const data = await res.json();
        setEvents(data.content || []);
      }
    } catch (err) {
      console.error('Falha ao buscar eventos de auditoria:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarEventos();
  }, []);

  const verificarIntegridade = async (id: number): Promise<boolean> => {
    setVerificationStatus((prev) => ({
      ...prev,
      [id]: {
        valid: false,
        checking: true,
      },
    }));

    try {
      const res = await fetch(
        `${API_BASE}/api/v1/audit/events/${id}/verificar-integridade`
      );

      if (res.ok) {
        const result = await res.json();

        const valido =
          result.statusIntegridade === 'INTEGRO' ||
          result.integro === true ||
          (result.hashRecalculado &&
            result.hashRecalculado === result.hashArmazenado);

        setVerificationStatus((prev) => ({
          ...prev,
          [id]: {
            valid: Boolean(valido),
            checking: false,
          },
        }));

        return Boolean(valido);
      } else {
        setVerificationStatus((prev) => ({
          ...prev,
          [id]: {
            valid: false,
            checking: false,
          },
        }));

        return false;
      }
    } catch {
      setVerificationStatus((prev) => ({
        ...prev,
        [id]: {
          valid: false,
          checking: false,
        },
      }));

      return false;
    }
  };

  const verificarTodosEmLote = async () => {
    if (filteredEvents.length === 0 || batchChecking) return;

    setBatchChecking(true);

    for (const ev of filteredEvents) {
      await verificarIntegridade(ev.id);
    }

    setBatchChecking(false);
  };

  const exportarAuditoriaCSV = () => {
    const headers = [
      'ID',
      'Data_Hora',
      'Operacao',
      'Entidade',
      'ID_Entidade',
      'Autor',
      'Hash_SHA256',
    ];

    const rows = filteredEvents.map((e) => [
      e.id,
      `"${new Date(e.dataHoraEvento).toLocaleString('pt-BR')}"`,
      `"${e.tipoOperacao}"`,
      `"${e.entidade}"`,
      `"${e.idEntidade}"`,
      `"${e.autor}"`,
      `"${e.hashIntegridade}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');

    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `trilha_auditoria_sti_${new Date().toISOString().slice(0, 10)}.csv`
    );

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredEvents = events.filter(
    (e) =>
      e.tipoOperacao
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      e.autor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.entidade.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.idEntidade.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.hashIntegridade
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
  );

  const totalVerificados = Object.values(verificationStatus).filter(
    (s) => !s.checking
  ).length;

  const totalIntegro = Object.values(verificationStatus).filter(
    (s) => s.valid && !s.checking
  ).length;

  return (
    <div className="w-full min-w-0 space-y-4 overflow-x-hidden">
      {/* Cabeçalho */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2
            className={`flex flex-wrap items-center gap-2 text-lg font-bold sm:text-xl ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            <KeyRound
              className={`h-5 w-5 shrink-0 ${
                isDark ? 'text-cyan-400' : 'text-cyan-600'
              }`}
            />

            <span>Trilha Criptográfica de Auditoria (SHA-256)</span>
          </h2>

          <p
            className={`mt-1 text-xs ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            Registro imutável em PostgreSQL com verificação de integridade
            ponto a ponto.
          </p>
        </div>

        {/* Ações */}
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
          {/* Busca */}
          <div className="relative w-full sm:w-auto">
            <Search
              className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 sm:h-3.5 sm:w-3.5 ${
                isDark ? 'text-slate-500' : 'text-slate-400'
              }`}
            />

            <input
              type="text"
              placeholder="Filtrar por autor, operação, hash..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`min-h-[44px] w-full rounded-xl border py-2 pl-9 pr-3 text-base outline-none transition focus:border-cyan-500 sm:min-h-[36px] sm:w-60 sm:py-1.5 sm:pl-8 sm:text-xs ${
                isDark
                  ? 'border-white/10 bg-white/5 text-white placeholder-slate-500'
                  : 'border-slate-200 bg-white text-slate-900 placeholder-slate-400'
              }`}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            {/* Validar todos */}
            <button
              type="button"
              onClick={verificarTodosEmLote}
              disabled={batchChecking || filteredEvents.length === 0}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all disabled:opacity-50 sm:min-h-[36px] sm:py-1.5 ${
                isDark
                  ? 'border border-emerald-500/30 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                  : 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              }`}
            >
              <ShieldCheck
                className={`h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5 ${
                  batchChecking ? 'animate-bounce' : ''
                }`}
              />

              <span className="truncate">
                {batchChecking
                  ? 'Validando Lote...'
                  : 'Validar Todos (Lote)'}
              </span>
            </button>

            {/* Exportar */}
            <button
              type="button"
              onClick={exportarAuditoriaCSV}
              disabled={filteredEvents.length === 0}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all disabled:opacity-50 sm:min-h-[36px] sm:py-1.5 ${
                isDark
                  ? 'border border-cyan-500/30 bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30'
                  : 'border border-cyan-200 bg-cyan-50 text-cyan-700 hover:bg-cyan-100'
              }`}
            >
              <Download className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
              <span>Exportar CSV</span>
            </button>

            {/* Atualizar */}
            <button
              type="button"
              onClick={carregarEventos}
              disabled={loading}
              className={`col-span-2 flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all disabled:opacity-50 sm:col-span-1 sm:min-h-[36px] sm:py-1.5 ${
                isDark
                  ? 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <RefreshCw
                className={`h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5 ${
                  loading ? 'animate-spin' : ''
                }`}
              />

              <span>Atualizar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Resumo das validações */}
      {totalVerificados > 0 && (
        <div
          className={`flex flex-col gap-1.5 rounded-xl border px-4 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:py-2 ${
            isDark
              ? 'border-white/10 bg-white/5'
              : 'border-slate-200 bg-white'
          }`}
        >
          <span
            className={
              isDark ? 'text-slate-400' : 'text-slate-500'
            }
          >
            Eventos verificados:{' '}
            <strong
              className={isDark ? 'text-white' : 'text-slate-900'}
            >
              {totalVerificados}
            </strong>{' '}
            de{' '}
            <strong
              className={isDark ? 'text-white' : 'text-slate-900'}
            >
              {filteredEvents.length}
            </strong>
          </span>

          <span className="flex items-center gap-1 font-semibold text-emerald-500">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            {totalIntegro} íntegro(s)
          </span>
        </div>
      )}

      {/* Tabela */}
      <div
        className={`w-full min-w-0 overflow-x-auto rounded-2xl border p-3 sm:p-4 ${
          isDark
            ? 'border-white/10 bg-[#0b1624]'
            : 'border-slate-200 bg-white shadow-sm'
        }`}
      >
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead
            className={`border-b text-[10px] uppercase tracking-wider ${
              isDark
                ? 'border-white/10 text-slate-400'
                : 'border-slate-200 text-slate-500'
            }`}
          >
            <tr>
              <th className="px-2.5 py-2.5">ID</th>
              <th className="px-2.5">Data / Hora</th>
              <th className="px-2.5">Operação</th>
              <th className="px-2.5">Entidade</th>
              <th className="px-2.5">Autor</th>
              <th className="px-2.5">Hash SHA-256</th>
              <th className="px-2.5 text-right">Integridade</th>
            </tr>
          </thead>

          <tbody
            className={`divide-y ${
              isDark
                ? 'divide-white/5 text-slate-300'
                : 'divide-slate-100 text-slate-600'
            }`}
          >
            {filteredEvents.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className={`py-6 text-center ${
                    isDark ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  {loading
                    ? 'Consultando nós de auditoria...'
                    : 'Nenhum evento localizado.'}
                </td>
              </tr>
            ) : (
              filteredEvents.map((ev) => {
                const status = verificationStatus[ev.id];

                return (
                  <tr
                    key={ev.id}
                    className={`transition-colors ${
                      isDark
                        ? 'hover:bg-white/[0.02]'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    {/* ID */}
                    <td
                      className={`whitespace-nowrap px-2.5 py-3 font-mono font-bold ${
                        isDark
                          ? 'text-cyan-400'
                          : 'text-cyan-600'
                      }`}
                    >
                      #{ev.id}
                    </td>

                    {/* Data */}
                    <td
                      className={`whitespace-nowrap px-2.5 font-mono text-[11px] ${
                        isDark
                          ? 'text-slate-400'
                          : 'text-slate-500'
                      }`}
                    >
                      {new Date(
                        ev.dataHoraEvento
                      ).toLocaleString('pt-BR')}
                    </td>

                    {/* Operação */}
                    <td className="whitespace-nowrap px-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isDark
                            ? 'border border-cyan-500/20 bg-cyan-500/10 text-cyan-300'
                            : 'border border-cyan-200 bg-cyan-50 text-cyan-700'
                        }`}
                      >
                        {ev.tipoOperacao}
                      </span>
                    </td>

                    {/* Entidade */}
                    <td
                      className={`whitespace-nowrap px-2.5 font-medium ${
                        isDark
                          ? 'text-white'
                          : 'text-slate-900'
                      }`}
                    >
                      {ev.entidade}{' '}
                      <span
                        className={
                          isDark
                            ? 'text-slate-500'
                            : 'text-slate-400'
                        }
                      >
                        ({ev.idEntidade})
                      </span>
                    </td>

                    {/* Autor */}
                    <td
                      className={`max-w-[150px] truncate px-2.5 ${
                        isDark
                          ? 'text-slate-300'
                          : 'text-slate-600'
                      }`}
                      title={ev.autor}
                    >
                      {ev.autor}
                    </td>

                    {/* Hash */}
                    <td
                      className={`max-w-[180px] truncate px-2.5 font-mono text-[10px] ${
                        isDark
                          ? 'text-slate-400'
                          : 'text-slate-500'
                      }`}
                      title={ev.hashIntegridade}
                    >
                      {ev.hashIntegridade
                        ? `${ev.hashIntegridade.slice(0, 16)}...`
                        : 'N/A'}
                    </td>

                    {/* Integridade */}
                    <td className="whitespace-nowrap px-2.5 text-right">
                      {status?.checking ? (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-500">
                          <RefreshCw className="h-3 w-3 animate-spin" />
                          Verificando...
                        </span>
                      ) : status?.valid === true ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-600">
                          <ShieldCheck className="h-3 w-3" />
                          Íntegro
                        </span>
                      ) : status?.valid === false ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/20 px-2 py-0.5 text-[10px] font-semibold text-rose-600">
                          <ShieldAlert className="h-3 w-3" />
                          Adulterado
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            verificarIntegridade(ev.id)
                          }
                          className={`min-h-[36px] rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors sm:min-h-0 sm:px-2 sm:py-1 ${
                            isDark
                              ? 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                              : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          Checar Hash
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}