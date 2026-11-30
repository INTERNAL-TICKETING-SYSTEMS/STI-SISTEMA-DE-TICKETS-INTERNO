import { useMemo, useState } from 'react';
import { X, Printer, FileText } from 'lucide-react';
import type { Ticket } from '../../types';

interface MemorandoAtividadesModalProps {
  isOpen: boolean;
  onClose: () => void;
  tickets: Ticket[];
  gestorName: string;
}

const hoje = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const primeiroDiaDoMes = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`;
};

const formatarData = (value: string) => {
  if (!value) return 'Não informado';
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? 'Não informado'
    : date.toLocaleDateString('pt-BR');
};

const escapar = (value: unknown) =>
  String(value ?? '').replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });

const statusLabel: Record<string, string> = {
  aberto: 'Aberto',
  em_andamento: 'Em andamento',
  resolvido: 'Resolvido',
  fechado: 'Fechado',
  aguardando: 'Aguardando',
};

export default function MemorandoAtividadesModal({
  isOpen,
  onClose,
  tickets,
  gestorName,
}: MemorandoAtividadesModalProps) {
  const [numero, setNumero] = useState('');
  const [sgd, setSgd] = useState('');
  const [dataDocumento, setDataDocumento] = useState(hoje);
  const [inicio, setInicio] = useState(primeiroDiaDoMes);
  const [fim, setFim] = useState(hoje);
  const [cargo, setCargo] = useState('Gestor(a) do Sistema de Tickets Interno');
  const [atividades, setAtividades] = useState(
    '1. Atendimento e acompanhamento das solicitações registradas no Sistema de Tickets Interno (STI).\n' +
    '2. Apoio à infraestrutura de tecnologia da informação, incluindo organização de cabeamento lógico e instalação ou remanejamento de equipamentos.\n' +
    '3. Manutenção preventiva e corretiva de computadores e equipamentos de informática.\n' +
    '4. Suporte técnico remoto e presencial aos setores e unidades atendidas.\n' +
    '5. Orientação aos usuários quanto à utilização dos sistemas institucionais e ferramentas de trabalho.'
  );

  const chamados = useMemo(() => {
    if (!inicio || !fim || inicio > fim) return [];

    const start = new Date(`${inicio}T00:00:00`);
    const end = new Date(`${fim}T23:59:59.999`);

    return tickets
      .filter((ticket) => {
        const date = new Date(ticket.createdAt);
        return !Number.isNaN(date.getTime()) && date >= start && date <= end;
      })
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
  }, [tickets, inicio, fim]);

  if (!isOpen) return null;

  const fieldInputClass =
    'mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 sm:text-sm';

  const handlePrint = () => {
    if (inicio > fim) {
      alert('A data inicial do período não pode ser posterior à data final.');
      return;
    }

    const janela = window.open('', '_blank');
    if (!janela) {
      alert('O navegador bloqueou a janela de impressão. Permita pop-ups para este site.');
      return;
    }

    const linhas = chamados.map((ticket) => `
      <tr>
        <td>${escapar(ticket.protocol || ticket.id)}</td>
        <td>${escapar(ticket.title)}</td>
        <td>${escapar(statusLabel[ticket.status] || ticket.status)}</td>
        <td>${escapar(formatarData(ticket.createdAt.slice(0, 10)))}</td>
        <td>${escapar(ticket.requesterName)}</td>
        <td>${escapar(ticket.requesterDepartment || "Não informado")}</td>
        <td>${escapar(ticket.assignee || "Não atribuído")}</td>
      </tr>
    `).join('');

    const html = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <title>Memorando de Atividades da Gestão de TI</title>
        <style>
          * { box-sizing: border-box; }
          body { font-family: Arial, Helvetica, sans-serif; color: #1e293b; margin: 22mm; font-size: 11pt; line-height: 1.5; }
          .cabecalho { text-align: center; border-bottom: 2px solid #0f766e; padding-bottom: 14px; margin-bottom: 24px; }
          .orgao { font-size: 12pt; font-weight: bold; letter-spacing: 1px; }
          .sub { color: #475569; font-size: 10pt; }
          h1 { font-size: 16pt; text-align: center; margin: 24px 0; }
          .meta p { margin: 5px 0; }
          .assunto { margin: 22px 0; }
          .texto { text-align: justify; white-space: pre-line; }
          h2 { font-size: 13pt; margin-top: 32px; text-align: center; }
          table { width: 100%; border-collapse: collapse; font-size: 8.5pt; margin-top: 14px; }
          th, td { border: 1px solid #94a3b8; padding: 6px; text-align: left; vertical-align: top; }
          th { background: #e2e8f0; }
          .total { text-align: right; font-weight: bold; margin-top: 12px; }
          .observacao { font-size: 9pt; margin-top: 16px; }
          .assinatura { margin: 56px auto 0; text-align: center; max-width: 360px; }
          .linha { border-top: 1px solid #334155; padding-top: 8px; }
          .rodape { margin-top: 30px; border-top: 1px solid #cbd5e1; padding-top: 8px; font-size: 8pt; color: #64748b; }
          tr { break-inside: avoid; }
          @media print { body { margin: 15mm; } }
        </style>
      </head>
      <body>
        <header class="cabecalho">
          <div class="orgao">DETRAN-TO · SISTEMA DE TICKETS INTERNO</div>
          <div class="sub">Gestão e suporte de Tecnologia da Informação</div>
        </header>

        <h1>MEMORANDO Nº ${escapar(numero || 'A preencher')}/____</h1>

        <div class="meta">
          <p><strong>Referência SGD:</strong> ${escapar(sgd || 'A preencher')}</p>
          <p><strong>Local e data:</strong> Palmas-TO, ${escapar(formatarData(dataDocumento))}</p>
        </div>

        <div class="assunto">
          <p><strong>Assunto:</strong> Relatório das atividades realizadas pela gestão e pelos serviços de manutenção de Tecnologia da Informação.</p>
        </div>

        <p>Senhor(a),</p>
        <p class="texto">Encaminha-se o relatório das atividades de suporte, manutenção e atendimento de Tecnologia da Informação realizadas no período de ${escapar(formatarData(inicio))} a ${escapar(formatarData(fim))}, conforme registros disponíveis no Sistema de Tickets Interno (STI).</p>

        <div class="texto">${escapar(atividades)}</div>

        <p class="texto">As solicitações registradas no STI encontram-se relacionadas no Anexo I deste documento, para fins de acompanhamento e comprovação dos atendimentos registrados.</p>

        <p class="texto">Ressalta-se que não é possível quantificar, por meio deste anexo, atendimentos realizados fora do sistema ou que não tenham sido formalmente registrados pelos usuários.</p>

        <p>Atenciosamente,</p>

        <div class="assinatura">
          <div class="linha">
            <strong>${escapar(gestorName || 'Responsável pela emissão')}</strong><br>
            ${escapar(cargo)}
          </div>
        </div>

        <div class="rodape">Documento elaborado com base nos registros disponíveis no STI. Confira os dados antes de protocolar ou encaminhar oficialmente.</div>

        <div style="page-break-before: always;"></div>
        <h2>ANEXO I</h2>
        <h2 style="margin-top: 8px;">RELAÇÃO DE CHAMADOS REGISTRADOS NO STI — TODOS OS TÉCNICOS</h2>
        <p><strong>Período:</strong> ${escapar(formatarData(inicio))} a ${escapar(formatarData(fim))}</p>

        <table>
          <thead>
            <tr>
              <th>Protocolo</th>
              <th>Título</th>
              <th>Status</th>
              <th>Abertura</th>
              <th>Solicitante</th>
              <th>Setor</th>
              <th>Técnico responsável</th>
            </tr>
          </thead>
          <tbody>
            ${linhas || '<tr><td colspan="7">Nenhum chamado encontrado no período informado.</td></tr>'}
          </tbody>
        </table>

        <p class="total">Total de chamados registrados no período: ${chamados.length}</p>
        <p class="observacao">Este quantitativo considera exclusivamente os chamados disponíveis no STI e filtrados pelo período informado.</p>

        <script>window.onload = () => window.print();</script>
      </body>
      </html>
    `;

    janela.document.open();
    janela.document.write(html);
    janela.document.close();
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-x-hidden bg-slate-950/70 p-3 backdrop-blur-sm sm:p-6">
      <div className="flex max-h-[92dvh] w-full max-w-5xl min-w-0 flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="shrink-0 rounded-xl bg-teal-50 p-2.5 text-teal-700">
              <FileText size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold text-slate-800 sm:text-base">
                Memorando de Atividades da Gestão de TI
              </h2>
              <p className="truncate text-xs text-slate-500">Memorando administrativo + Anexo I</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </header>

        <div className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden bg-slate-100 p-3 sm:p-6">
          <div className="mx-auto max-w-4xl min-w-0 space-y-4 sm:space-y-5">
            <section className="grid min-w-0 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 sm:p-5">
              <label className="min-w-0 text-sm font-medium text-slate-700">
                Número do memorando
                <input
                  value={numero}
                  onChange={(e) => setNumero(e.target.value)}
                  placeholder="Ex.: 012/2026"
                  className={fieldInputClass}
                />
              </label>
              <label className="min-w-0 text-sm font-medium text-slate-700">
                Referência SGD
                <input
                  value={sgd}
                  onChange={(e) => setSgd(e.target.value)}
                  placeholder="Número do processo SGD"
                  className={fieldInputClass}
                />
              </label>
              <label className="min-w-0 text-sm font-medium text-slate-700">
                Data do documento
                <input
                  type="date"
                  value={dataDocumento}
                  onChange={(e) => setDataDocumento(e.target.value)}
                  className={fieldInputClass}
                />
              </label>
              <label className="min-w-0 text-sm font-medium text-slate-700">
                Cargo / função do responsável
                <input
                  value={cargo}
                  onChange={(e) => setCargo(e.target.value)}
                  className={fieldInputClass}
                />
              </label>
              <label className="min-w-0 text-sm font-medium text-slate-700">
                Início do período
                <input
                  type="date"
                  value={inicio}
                  onChange={(e) => setInicio(e.target.value)}
                  className={fieldInputClass}
                />
              </label>
              <label className="min-w-0 text-sm font-medium text-slate-700">
                Fim do período
                <input
                  type="date"
                  value={fim}
                  onChange={(e) => setFim(e.target.value)}
                  className={fieldInputClass}
                />
              </label>
              <label className="min-w-0 text-sm font-medium text-slate-700 sm:col-span-2">
                Descrição das atividades
                <textarea
                  value={atividades}
                  onChange={(e) => setAtividades(e.target.value)}
                  rows={7}
                  className={`${fieldInputClass} min-h-[160px] leading-relaxed`}
                />
              </label>
            </section>

            <article className="min-w-0 overflow-hidden rounded-xl bg-white p-4 shadow-sm sm:p-10">
              <div className="border-b-2 border-teal-700 pb-4 text-center">
                <p className="font-bold tracking-wide text-slate-800">DETRAN-TO · SISTEMA DE TICKETS INTERNO</p>
                <p className="text-xs text-slate-500">Gestão e suporte de Tecnologia da Informação</p>
              </div>
              <h2 className="my-5 break-words text-center text-lg font-bold text-slate-900 sm:my-6 sm:text-xl">
                MEMORANDO Nº {numero || 'A preencher'}/____
              </h2>
              <p className="break-words text-xs text-slate-700 sm:text-sm">
                <strong>Referência SGD:</strong> {sgd || 'A preencher'}
              </p>
              <p className="mt-1 break-words text-xs text-slate-700 sm:text-sm">
                <strong>Local e data:</strong> Palmas-TO, {formatarData(dataDocumento)}
              </p>
              <p className="mt-4 break-words text-xs text-slate-700 sm:mt-5 sm:text-sm">
                <strong>Assunto:</strong> Relatório das atividades realizadas pela gestão e pelos serviços de manutenção de Tecnologia da Informação.
              </p>
              <p className="mt-4 break-words text-xs leading-6 text-slate-700 sm:mt-5 sm:text-sm sm:leading-7">
                Encaminha-se o relatório das atividades de suporte, manutenção e atendimento de Tecnologia da Informação realizadas no período de {formatarData(inicio)} a {formatarData(fim)}, conforme registros disponíveis no STI.
              </p>
              <p className="mt-4 whitespace-pre-line break-words text-xs leading-6 text-slate-700 sm:text-sm sm:leading-7">
                {atividades}
              </p>
              <p className="mt-4 break-words text-xs leading-6 text-slate-700 sm:text-sm sm:leading-7">
                As solicitações registradas no STI encontram-se relacionadas no Anexo I. Atendimentos realizados fora do sistema ou sem registro formal não podem ser quantificados por este documento.
              </p>
              <div className="mt-10 break-words text-center text-xs text-slate-700 sm:mt-12 sm:text-sm">
                <p>Atenciosamente,</p>
                <p className="mx-auto mt-10 max-w-xs border-t border-slate-400 pt-2 font-semibold">
                  {gestorName || 'Responsável pela emissão'}
                </p>
                <p className="mt-0.5">{cargo}</p>
              </div>

              <div className="mt-10 min-w-0 border-t border-slate-200 pt-6 sm:mt-12 sm:pt-8">
                <h3 className="text-center text-sm font-bold text-slate-900 sm:text-base">ANEXO I</h3>
                <h4 className="mt-2 break-words text-center text-xs font-bold text-slate-800 sm:text-sm">
                  RELAÇÃO DE CHAMADOS REGISTRADOS NO STI — TODOS OS TÉCNICOS
                </h4>
                <p className="mt-4 text-xs text-slate-600">
                  Período: {formatarData(inicio)} a {formatarData(fim)}
                </p>
                <p className="mt-1 text-xs font-semibold text-teal-700">
                  Total no período: {chamados.length} chamados
                </p>
                <div className="mt-3 w-full overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                    <thead className="bg-slate-100 text-slate-700">
                      <tr>
                        <th className="border border-slate-300 p-2">Protocolo</th>
                        <th className="border border-slate-300 p-2">Título</th>
                        <th className="border border-slate-300 p-2">Status</th>
                        <th className="border border-slate-300 p-2">Abertura</th>
                        <th className="border border-slate-300 p-2">Solicitante</th>
                        <th className="border border-slate-300 p-2">Setor</th>
                        <th className="border border-slate-300 p-2">Técnico responsável</th>
                      </tr>
                    </thead>
                    <tbody>
                      {chamados.map((ticket) => (
                        <tr key={ticket.id}>
                          <td className="border border-slate-200 p-2">{ticket.protocol || ticket.id}</td>
                          <td className="border border-slate-200 p-2">{ticket.title}</td>
                          <td className="border border-slate-200 p-2">{statusLabel[ticket.status] || ticket.status}</td>
                          <td className="border border-slate-200 p-2">{formatarData(ticket.createdAt.slice(0, 10))}</td>
                          <td className="border border-slate-200 p-2">{ticket.requesterName || 'Não informado'}</td>
                          <td className="border border-slate-200 p-2">{ticket.requesterDepartment || 'Não informado'}</td>
                          <td className="border border-slate-200 p-2">{ticket.assignee || 'Não atribuído'}</td>
                        </tr>
                      ))}
                      {chamados.length === 0 && (
                        <tr>
                          <td colSpan={7} className="border border-slate-200 p-4 text-center text-slate-500">
                            Nenhum chamado encontrado no período.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <p className="mt-4 text-xs leading-relaxed text-slate-500">
                  O quantitativo considera exclusivamente os chamados disponíveis no STI e filtrados pelo período informado.
                </p>
              </div>
            </article>
          </div>
        </div>

        <footer className="flex flex-col-reverse gap-2.5 border-t border-slate-200 bg-white px-4 py-3.5 sm:flex-row sm:justify-end sm:gap-3 sm:px-5 sm:py-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] w-full rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 sm:w-auto"
          >
            Fechar
          </button>
          <button
            type="button"
            onClick={handlePrint}
            disabled={!inicio || !fim || inicio > fim}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            <Printer size={17} />
            Imprimir / Salvar PDF
          </button>
        </footer>
      </div>
    </div>
  );
}