import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, ShieldCheck, X } from 'lucide-react';

interface CloseTicketModalProps {
  isOpen: boolean;
  ticketProtocolo: string;
  onClose: () => void;
  onConfirm: (parecerTecnico: string) => Promise<void>;
}

export const CloseTicketModal: React.FC<CloseTicketModalProps> = ({
  isOpen,
  ticketProtocolo,
  onClose,
  onConfirm,
}) => {
  const [parecer, setParecer] = useState('');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  if (!isOpen) return null;

  const trimmedLength = parecer.trim().length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (trimmedLength < 15) {
      setErro(
        'O parecer técnico deve conter pelo menos 15 caracteres para conformidade (Regra REG-001).'
      );
      return;
    }

    try {
      setLoading(true);
      setErro('');
      await onConfirm(parecer.trim());
      setParecer('');
      onClose();
    } catch (err: any) {
      setErro(err?.message || 'Falha ao registrar encerramento auditado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden bg-black/70 p-3 backdrop-blur-sm sm:p-4">
      <div className="flex max-h-[92dvh] w-full max-w-lg min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/50 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2 text-emerald-400">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" />
            <h2 className="truncate text-base font-bold text-white sm:text-lg">
              Encerramento com Parecer Técnico
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Fechar modal de encerramento"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Formulário */}
        <form
          onSubmit={handleSubmit}
          className="min-w-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6"
        >
          <div className="flex items-start gap-2.5 rounded-xl border border-blue-800/40 bg-blue-950/40 p-3 text-xs text-blue-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
            <div className="min-w-0">
              <span className="font-semibold text-blue-300">
                Conformidade e Rastreabilidade Forense:
              </span>
              <p className="mt-0.5 break-words leading-relaxed text-slate-300">
                O encerramento do chamado{' '}
                <strong className="break-all font-mono text-white">
                  {ticketProtocolo}
                </strong>{' '}
                será despachado ao microsserviço{' '}
                <strong>DATA-AUDIT</strong> e assinado criptograficamente com
                hash SHA-256.
              </p>
            </div>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="parecer-tecnico"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              Parecer Técnico / Solução Aplicada{' '}
              <span className="text-red-400">*</span>
            </label>
            <textarea
              id="parecer-tecnico"
              value={parecer}
              onChange={(e) => {
                setParecer(e.target.value);
                if (erro) setErro('');
              }}
              placeholder="Ex: Conector RJ-45 substituído no ponto de rede 04. Link testado com DHCP operando em 1Gbps full-duplex sem perda de pacotes."
              rows={4}
              className="min-h-[112px] w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base text-slate-100 transition placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 sm:text-sm"
            />
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>Mínimo 15 caracteres (Auditoria REG-001)</span>
              <span
                className={
                  trimmedLength >= 15
                    ? 'font-mono font-semibold text-emerald-400'
                    : 'font-mono text-slate-500'
                }
              >
                {trimmedLength}/15
              </span>
            </div>
          </div>

          {erro && (
            <div className="flex items-start gap-2 rounded-xl border border-red-800/60 bg-red-950/50 p-3 text-xs text-red-300 sm:items-center">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400 sm:mt-0" />
              <span className="break-words">{erro}</span>
            </div>
          )}

          {/* Botões de Ação */}
          <div className="flex flex-col-reverse gap-2.5 border-t border-slate-800 pt-3 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="min-h-[44px] w-full rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-50 sm:w-auto sm:py-2"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || trimmedLength < 15}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:py-2"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{loading ? 'Auditorando...' : 'Concluir Chamado'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};