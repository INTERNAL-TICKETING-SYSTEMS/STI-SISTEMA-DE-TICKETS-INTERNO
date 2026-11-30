import React, { useEffect, useState } from 'react';
import { dataAuditService, AuditEventResponse, DataViolationResponse } from '../../services/dataAuditService';

export const AuditCompliancePanel: React.FC = () => {
  const [eventos, setEventos] = useState<AuditEventResponse[]>([]);
  const [violacoes, setViolacoes] = useState<DataViolationResponse[]>([]);
  const [abaAtiva, setAbaAtiva] = useState<'LOGS' | 'VIOLACOES'>('LOGS');
  const [carregando, setCarregando] = useState(false);
  const [validandoId, setValidandoId] = useState<number | null>(null);
  const [resultadoIntegridade, setResultadoIntegridade] = useState<{ id: number; status: string } | null>(null);

  const carregarDados = async () => {
    setCarregando(true);
    const [ev, vi] = await Promise.all([
      dataAuditService.listarEventos(0, 30),
      dataAuditService.listarViolacoes()
    ]);
    setEventos(ev);
    setViolacoes(vi);
    setCarregando(false);
  };

  useEffect(() => {
    carregarDados();
  }, []);

  const handleVerificarHash = async (id: number) => {
    setValidandoId(id);
    const resp = await dataAuditService.verificarIntegridade(id);
    if (resp) {
      setResultadoIntegridade({ id, status: resp.statusIntegridade });
    }
    setValidandoId(null);
  };

  const handleResolver = async (id: number) => {
    const ok = await dataAuditService.resolverViolacao(id, 'Resolvido pelo Gestor via Painel STI.');
    if (ok) carregarDados();
  };

  const violacoesPendentes = violacoes.filter((v) => v.statusResolucao === 'PENDENTE').length;

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-900 p-4 text-slate-100 sm:p-6">
      <div className="mx-auto w-full max-w-7xl min-w-0">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-800 pb-5 sm:pb-6 md:flex-row md:items-center">
          <div className="min-w-0">
            <h1 className="flex flex-wrap items-center gap-2 text-xl font-bold tracking-tight text-white sm:text-2xl">
              <span aria-hidden="true">🛡️</span>
              <span>Trilha de Auditoria &amp; Conformidade Forense</span>
            </h1>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Integrado ao microsserviço Spring Boot DATA-AUDIT (PostgreSQL / SHA-256)
            </p>
          </div>

          <div className="flex w-full items-center gap-3 md:w-auto">
            <button
              type="button"
              onClick={carregarDados}
              disabled={carregando}
              className="min-h-[44px] w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50 md:w-auto"
            >
              {carregando ? 'Atualizando...' : '🔄 Atualizar Dados'}
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="my-5 flex flex-col gap-2.5 sm:my-6 sm:flex-row sm:flex-wrap sm:gap-4">
          <button
            type="button"
            onClick={() => setAbaAtiva('LOGS')}
            className={`min-h-[44px] w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:w-auto sm:py-2 ${
              abaAtiva === 'LOGS'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            Trilha de Eventos ({eventos.length})
          </button>
          <button
            type="button"
            onClick={() => setAbaAtiva('VIOLACOES')}
            className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:w-auto sm:justify-start sm:py-2 ${
              abaAtiva === 'VIOLACOES'
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-500/30'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <span>Inconformidades / Violações</span>
            {violacoesPendentes > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" />
                <span className="rounded-full bg-red-500/20 px-1.5 py-0.5 text-[11px] font-bold text-red-200">
                  {violacoesPendentes}
                </span>
              </span>
            )}
          </button>
        </div>

        {/* Tabela de Eventos */}
        {abaAtiva === 'LOGS' && (
          <div className="min-w-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-800/50 shadow-xl">
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm text-slate-300">
                <thead className="bg-slate-800 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Data/Hora</th>
                    <th className="px-4 py-3">Operação</th>
                    <th className="px-4 py-3">Entidade</th>
                    <th className="px-4 py-3">Autor</th>
                    <th className="px-4 py-3">Hash SHA-256</th>
                    <th className="px-4 py-3 text-center">Forense</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {eventos.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                        Nenhum evento registrado ainda no DATA-AUDIT ou backend offline.
                      </td>
                    </tr>
                  ) : (
                    eventos.map((ev) => (
                      <tr key={ev.id} className="transition hover:bg-slate-800/60">
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-blue-400">#{ev.id}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs">{new Date(ev.dataHoraEvento).toLocaleString()}</td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <span className="rounded bg-slate-700 px-2 py-0.5 text-xs font-semibold text-slate-200">
                            {ev.tipoOperacao}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-300">
                          {ev.entidade} ({ev.idEntidade})
                        </td>
                        <td className="max-w-[180px] truncate px-4 py-3 text-xs" title={ev.autor}>
                          {ev.autor}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-400" title={ev.hashIntegridade}>
                          {ev.hashIntegridade ? `${ev.hashIntegridade.slice(0, 16)}...` : 'N/A'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleVerificarHash(ev.id)}
                            disabled={validandoId === ev.id}
                            className="min-h-[36px] rounded bg-slate-700 px-3 py-1.5 text-xs text-slate-100 transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {validandoId === ev.id
                              ? 'Checando...'
                              : resultadoIntegridade?.id === ev.id
                              ? resultadoIntegridade.status === 'VALIDO'
                                ? '✅ Válido'
                                : '❌ Adulterado'
                              : '🔍 Checar'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tabela de Violações */}
        {abaAtiva === 'VIOLACOES' && (
          <div className="min-w-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-800/50 shadow-xl">
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm text-slate-300">
                <thead className="bg-slate-800 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Entidade Afetada</th>
                    <th className="px-4 py-3">Regra</th>
                    <th className="px-4 py-3">Severidade</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {violacoes.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                        Nenhuma inconformidade detectada pelo AuditRuleValidator.
                      </td>
                    </tr>
                  ) : (
                    violacoes.map((v) => (
                      <tr key={v.id} className="transition hover:bg-slate-800/60">
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-amber-400">#{v.id}</td>
                        <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-200">
                          Chamado {v.idEntidadeAfetada}
                        </td>
                        <td className="max-w-[260px] px-4 py-3 text-xs leading-relaxed">
                          {v.tipoRegraViolada} - {v.descricaoInconformidade}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <span
                            className={`rounded px-2 py-0.5 text-xs font-semibold ${
                              v.severidade === 'CRITICA' || v.severidade === 'ALTA'
                                ? 'border border-red-500/30 bg-red-500/20 text-red-400'
                                : 'border border-amber-500/30 bg-amber-500/20 text-amber-400'
                            }`}
                          >
                            {v.severidade}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold">
                          {v.statusResolucao === 'PENDENTE' ? (
                            <span className="text-red-400">Pendente</span>
                          ) : (
                            <span className="text-emerald-400">Resolvido</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          {v.statusResolucao === 'PENDENTE' && (
                            <button
                              type="button"
                              onClick={() => handleResolver(v.id)}
                              className="min-h-[36px] rounded bg-amber-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-amber-500"
                            >
                              Resolver Ocorrência
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};