import React from 'react';
import {
  FileText,
  CalendarDays,
  MonitorCog,
  Download,
} from 'lucide-react';

import OfficialReportModal from '@/components/gestor/OfficialReportModal';
import MemorandoAtividadesModal from '@/components/gestor/MemorandoAtividadesModal';
import { useGestorTheme } from '@/components/gestor/GestorSidebar';
import { Ticket } from '@/types';

type ReportType = 'SEMANAL' | 'MENSAL' | 'PATRIMONIO' | 'MEMORANDO';

interface GestorRelatoriosProps {
  tickets: Ticket[];
  gestorName: string;
  reportModalOpen: boolean;
  selectedReportType: ReportType;
  onReportModalOpenChange: (open: boolean) => void;
  onSelectedReportTypeChange: (type: ReportType) => void;
}

export default function GestorRelatorios({
  tickets,
  gestorName,
  reportModalOpen,
  selectedReportType,
  onReportModalOpenChange,
  onSelectedReportTypeChange,
}: GestorRelatoriosProps) {
  const { isDark } = useGestorTheme();

  const panelClass = isDark
    ? 'border-white/10 bg-[#0b1624]'
    : 'border-slate-200 bg-white';

  const titleClass = isDark
    ? 'text-white'
    : 'text-slate-900';

  const descriptionClass = isDark
    ? 'text-slate-400'
    : 'text-slate-600';

  const reports = [
    {
      type: 'SEMANAL' as const,
      title: 'Relatório Semanal de Atendimentos',
      description:
        'Consolidado das demandas e tempos de resolução da semana corrente.',
      buttonLabel: 'Gerar PDF Semanal',
      icon: CalendarDays,
      buttonClass:
        'bg-cyan-500 text-slate-950 hover:bg-cyan-400',
    },
    {
      type: 'MENSAL' as const,
      title: 'Relatório Mensal de Produtividade',
      description:
        'Balanço mensal de horas gastas por técnico e peças substituídas.',
      buttonLabel: 'Gerar PDF Mensal',
      icon: MonitorCog,
      buttonClass:
        'bg-[#00A896] text-white hover:bg-teal-500',
    },
    {
      type: 'PATRIMONIO' as const,
      title: 'Auditoria Anual de Patrimônio',
      description:
        'Histórico completo de equipamentos intervencionados.',
      buttonLabel: 'Exportar Auditoria Patrimonial',
      icon: Download,
      buttonClass: isDark
        ? 'border border-white/15 bg-white/5 text-white hover:bg-white/10'
        : 'border border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200',
    },
    {
      type: 'MEMORANDO' as const,
      title: 'Relatório de Atividades da Gestão de TI',
      description:
        'Memorando administrativo com descrição das atividades e Anexo I dos chamados registrados no período.',
      buttonLabel: 'Gerar Memorando e Anexo em PDF',
      icon: FileText,
      buttonClass: isDark
        ? 'bg-teal-500/15 text-teal-300 hover:bg-teal-500/25'
        : 'bg-teal-700 text-white hover:bg-teal-800',
    },
  ];

  const abrirRelatorio = (type: ReportType) => {
    onSelectedReportTypeChange(type);
    onReportModalOpenChange(true);
  };

  return (
    <div className="w-full space-y-5 overflow-x-hidden">
      <div className="flex items-start gap-3 sm:items-center">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${isDark
              ? 'bg-cyan-500/10 text-cyan-400'
              : 'bg-cyan-100 text-cyan-700'
            }`}
        >
          <FileText className="h-5 w-5" />
        </div>

        <div className="min-w-0">
          <h2 className={`text-lg font-bold sm:text-xl ${titleClass}`}>
            Central de Relatórios Oficiais
          </h2>

          <p className={`mt-0.5 text-xs sm:text-sm ${descriptionClass}`}>
            Emissão de relatórios consolidados em PDF e CSV.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reports.map((report) => {
          const Icon = report.icon;

          return (
            <section
              key={report.type}
              className={`flex min-w-0 flex-col rounded-2xl border p-4 shadow-sm sm:p-5 ${panelClass}`}
            >
              <div
                className={`mb-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isDark
                    ? 'bg-white/5 text-cyan-300'
                    : 'bg-slate-100 text-cyan-700'
                  }`}
              >
                <Icon className="h-5 w-5" />
              </div>

              <h3 className={`break-words text-sm font-bold sm:text-base ${titleClass}`}>
                {report.title}
              </h3>

              <p
                className={`mt-2 flex-1 break-words text-xs leading-relaxed sm:text-sm ${descriptionClass}`}
              >
                {report.description}
              </p>

              <button
                type="button"
                onClick={() => abrirRelatorio(report.type)}
                className={`mt-5 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl px-4 py-2.5 text-center text-xs font-bold transition-colors sm:text-sm ${report.buttonClass}`}
              >
                {report.buttonLabel}
              </button>
            </section>
          );
        })}
      </div>

      <OfficialReportModal
        isOpen={reportModalOpen && selectedReportType !== 'MEMORANDO'}
        onClose={() => onReportModalOpenChange(false)}
        type={selectedReportType === 'MEMORANDO' ? 'SEMANAL' : selectedReportType}
        tickets={tickets}
        gestorName={gestorName}
      />

      <MemorandoAtividadesModal
        isOpen={reportModalOpen && selectedReportType === 'MEMORANDO'}
        onClose={() => onReportModalOpenChange(false)}
        tickets={tickets}
        gestorName={gestorName}
      />
    </div>
  );
}