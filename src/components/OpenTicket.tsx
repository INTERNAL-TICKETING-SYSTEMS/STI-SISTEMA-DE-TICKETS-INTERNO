import React, { useEffect, useState, useRef } from 'react';
import { User } from '@/types';
import Button from '@/components/ui/Button';
import RichTextEditor from './RichTextEditor';
import { preencherDescricao } from './helpArticles';
import './open-ticket-theme.css';
import { SETORES_DETRAN } from '@/data/setores';
import { Input, Select } from '@/components/ui/Field';
import {
  Check,
  ChevronRight,
  ChevronLeft,
  Send,
  CheckCircle2,
  Monitor,
  Printer,
  Wifi,
  KeyRound,
  HelpCircle,
  Search,
  Server,
  Phone,
  Building2,
  Paperclip,
  X,
  Copy,
  Clock,
  ExternalLink,
  ShieldCheck,
  FileCheck2,
} from 'lucide-react';
import { Page } from '@/components/Sidebar';

export interface OpenTicketSubmitData {
  title: string;
  category: string;
  description: string;
  urgency: string;
  startDate: string;
  blocking: string;
  attachments: string[];
  files?: File[];
}

interface OpenTicketProps {
  user?: User;
  onNavigate: (p: Page) => void;
  onSubmit: (
    data: OpenTicketSubmitData
  ) => Promise<{ protocolo: string }>;
}

const categories = [
  {
    id: 'rede',
    label: 'Redes e Internet (Wi-Fi, Cabeamento, VPN)',
    icon: Wifi,
  },
  {
    id: 'hardware',
    label: 'Equipamentos (Computador, Monitor, Nobreak)',
    icon: Server,
  },
  {
    id: 'impressora',
    label: 'Impressão (Impressora, Scanner, Toner)',
    icon: Printer,
  },
  {
    id: 'telefonia',
    label: 'Telefonia e Comunicação (Ramal mudo, E-mail)',
    icon: Phone,
  },
  {
    id: 'acesso',
    label: 'Acessos e Senhas (Desbloqueio, Permissões)',
    icon: KeyRound,
  },
  {
    id: 'outro',
    label: 'Outro problema / Dúvida geral',
    icon: HelpCircle,
  },
];

function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function textoParaHtml(texto: string): string {
  return texto
    .split(/\r?\n/)
    .map((linha) =>
      linha.trim()
        ? `<div>${escaparHtml(linha)}</div>`
        : '<div><br></div>',
    )
    .join('');
}

function htmlParaTexto(html: string): string {
  const elemento = document.createElement('div');
  elemento.innerHTML = html;

  return (elemento.textContent || '')
    .replace(/\u00a0/g, ' ')
    .trim();
}

export default function OpenTicket({
  user,
  onNavigate,
  onSubmit,
}: OpenTicketProps) {
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [pesquisaModelo, setPesquisaModelo] = useState('');
  const historyEntryActive = useRef(false);

  const [showRecipientChoice, setShowRecipientChoice] = useState(false);
  const [recipientType, setRecipientType] = useState<'self' | 'other' | null>(null);
  const [baseDescription, setBaseDescription] = useState('');
  const [description, setDescription] = useState('');

  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [beneficiaryCpf, setBeneficiaryCpf] = useState('');
  const [beneficiaryEmail, setBeneficiaryEmail] = useState('');
  const [beneficiaryDepartment, setBeneficiaryDepartment] = useState(
    user?.department?.trim() || ''
  );
  const [sameDepartment, setSameDepartment] = useState(true);
  const [beneficiaryError, setBeneficiaryError] = useState('');

  useEffect(() => {
    const handlePopState = () => {
      if (historyEntryActive.current) {
        historyEntryActive.current = false;
        setShowSuggestions(true);
        setShowRecipientChoice(false);
        setRecipientType(null);
        setStep(0);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const raw = sessionStorage.getItem('sti_help_prefill_ticket');
    if (!raw) return;

    setShowSuggestions(false);

    try {
      const data = JSON.parse(raw) as {
        category?: unknown;
        title?: unknown;
        descriptionTemplate?: unknown;
      };

      if (typeof data.category === 'string') setCategory(data.category);
      if (typeof data.title === 'string') setTitle(data.title);
      if (typeof data.descriptionTemplate === 'string') {
        setDescription(
          textoParaHtml(preencherDescricao(data.descriptionTemplate, user)),
        );
      }

      setStep(0);
    } catch {
      // Ignora dados inválidos armazenados.
    } finally {
      sessionStorage.removeItem('sti_help_prefill_ticket');
    }
  }, [user]);

  const [startDate] = useState('');
  const [blocking] = useState('');
  const [urgency] = useState('media');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [protocol, setProtocol] = useState('');
  const [copied, setCopied] = useState(false);
  const [timestamp, setTimestamp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const modelosSolicitacao = [
    {
      id: 'reset_senha',
      titulo: 'Reset de senha do computador',
      descricao: 'Redefinição de senha do domínio TOCANTINS.',
      categoria: 'acesso',
      icone: KeyRound,
    },
    {
      id: 'pasta_compartilhada',
      titulo: 'Liberar acesso a pasta compartilhada',
      descricao: 'Solicitar permissão para acessar uma pasta da rede.',
      categoria: 'acesso',
      icone: Server,
    },
    {
      id: 'zimbra_detran',
      titulo: 'Criar acesso ao e-mail Zimbra',
      descricao: 'Solicitar criação de acesso ao e-mail institucional do DETRAN.',
      categoria: 'acesso',
      icone: ShieldCheck,
    },
    {
      id: 'acesso_computador',
      titulo: 'Criar acesso ao computador',
      descricao: 'Solicitar criação ou configuração de acesso ao computador.',
      categoria: 'acesso',
      icone: Monitor,
    },
    {
      id: 'acesso_completo',
      titulo: 'Criar acessos completos',
      descricao: 'Computador, e-mail Zimbra e pasta compartilhada.',
      categoria: 'acesso',
      icone: Building2,
    },
    {
      id: 'impressora_acesso',
      titulo: 'Liberar acesso à impressora',
      descricao: 'Solicitar permissão para utilizar uma impressora institucional.',
      categoria: 'impressora',
      icone: Printer,
    },
    {
      id: 'outro',
      titulo: 'Outro problema ou solicitação',
      descricao: 'Abrir um chamado para uma necessidade diferente das opções anteriores.',
      categoria: 'outro',
      icone: HelpCircle,
    },
  ];

  function selecionarModelo(modeloId: string) {
    const modelo = modelosSolicitacao.find((item) => item.id === modeloId);
    if (!modelo) return;

    if (!historyEntryActive.current) {
      window.history.pushState(
        { ...window.history.state, stiOpenTicketStep: 'formulario' },
        '',
        window.location.href
      );
      historyEntryActive.current = true;
    }

    const nome = user?.name?.trim() || '[Preencher nome completo]';
    const cpf = user?.cpf?.trim() || '[Conferir CPF, se necessário]';
    const email = user?.email?.trim() || '[Preencher e-mail]';
    const setor = user?.department?.trim() || '[Preencher setor/lotação]';

    let novoTitulo = modelo.titulo;
    let novaDescricao = '';

    switch (modeloId) {
      case 'reset_senha':
        novoTitulo = 'Reset de senha do computador — Domínio TOCANTINS';
        novaDescricao = `Bom dia,
Solicito a redefinição da senha de acesso ao computador no domínio TOCANTINS.

Atenciosamente,
${nome}`;
        break;
      case 'pasta_compartilhada':
        novoTitulo = 'Liberar acesso a pasta compartilhada';
        novaDescricao = `Bom dia,

Solicito acesso a uma pasta compartilhada da rede para realizar atividades correlacionadas.


Nome: ${nome}
CPF: ${cpf}
E-mail: ${email}
Setor/Lotação: ${setor}


Atenciosamente,
${nome}`;
        break;
      case 'zimbra_detran':
        novoTitulo = 'Criar acesso ao e-mail Zimbra do DETRAN';
        novaDescricao = `Bom dia,
Solicito a criação e configuração de acesso ao e-mail institucional Zimbra do DETRAN.

DADOS DO SOLICITANTE
Nome: ${nome}
CPF: ${cpf}
E-mail: ${email}
Setor/Lotação: ${setor}

Atenciosamente,
${nome}`;
        break;
      case 'acesso_computador':
        novoTitulo = 'Criar acesso ao computador — Domínio TOCANTINS';
        novaDescricao = `Bom dia,

Solicito a criação ou configuração de acesso ao computador no domínio TOCANTINS.

DADOS DO SOLICITANTE
Nome: ${nome}
CPF: ${cpf}
E-mail: ${email}
Setor/Lotação: ${setor}

Atenciosamente,
${nome}`;
        break;
      case 'acesso_completo':
        novoTitulo = 'Criar acesso ao computador, e-mail Zimbra e liberar acesso a pasta compartilhada';
        novaDescricao = `Bom dia,

Solicito a criação dos seguintes acessos institucionais:
- Acesso ao computador no domínio TOCANTINS;
- Acesso ao e-mail institucional Zimbra do DETRAN;
- Acesso a pasta compartilhada da rede.

DADOS DO SOLICITANTE
Nome: ${nome}
CPF: ${cpf}
E-mail: ${email}
Setor/Lotação: ${setor}


Atenciosamente,
${nome}`;
        break;
      case 'impressora_acesso':
        novoTitulo = 'Liberar acesso à impressora — Domínio TOCANTINS';
        novaDescricao = `Bom dia,

Solicito a liberação de acesso à impressora institucional no domínio TOCANTINS.

DADOS DO SOLICITANTE
Nome: ${nome}
CPF: ${cpf}
E-mail: ${email}
Setor/Lotação: ${setor}


Atenciosamente,
${nome}`;
        break;
      case 'outro':
      default:
        novoTitulo = 'Solicitação de suporte técnico';
        novaDescricao = `Bom dia,

Solicito suporte técnico para a seguinte situação:
[Descreva o problema ou a necessidade.]

DADOS DO SOLICITANTE
Nome: ${nome}
CPF: ${cpf}
E-mail: ${email}
Setor/Lotação: ${setor}



Atenciosamente,
${nome}`;
        break;
    }

    const horaAtual = new Date().getHours();
    const saudacao = horaAtual < 12 ? 'Bom dia,' : 'Boa tarde,';
    novaDescricao = novaDescricao.replace(/^Bom dia,/i, saudacao);

    setCategory(modelo.categoria);
    setTitle(novoTitulo);
    setBaseDescription(novaDescricao);
    setRecipientType(null);
    setBeneficiaryError('');
    setBeneficiaryName('');
    setBeneficiaryCpf('');
    setBeneficiaryEmail('');
    setSameDepartment(true);
    setBeneficiaryDepartment(user?.department?.trim() || '');
    setShowRecipientChoice(true);
    setStep(0);
    setShowSuggestions(false);
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const validFiles = Array.from(files).filter(
      (file) => file.type.startsWith('image/') && file.size <= 10 * 1024 * 1024
    );

    if (validFiles.length !== files.length) {
      window.alert('Escolha apenas imagens de até 10 MB.');
    }

    setPendingFiles((prev) => [...prev, ...validFiles]);

    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setAttachments((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (indexToRemove: number) => {
    setAttachments((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    setPendingFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleCopyProtocol = () => {
    navigator.clipboard.writeText(protocol);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const continuarComoOutraPessoa = () => {
    const nome = beneficiaryName.trim();
    const cpf = beneficiaryCpf.trim();
    const email = beneficiaryEmail.trim();
    const setor = beneficiaryDepartment.trim();

    if (!nome || !cpf || !email || !setor) {
      setBeneficiaryError('Preencha o nome, CPF, e-mail e setor da pessoa que será atendida.');
      return;
    }

    if (!/^\d{11}$/.test(cpf.replace(/\D/g, ''))) {
      setBeneficiaryError('Informe um CPF válido com 11 dígitos.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setBeneficiaryError('Informe um endereço de e-mail válido.');
      return;
    }

    const solicitanteNome = user?.name?.trim() || 'Não informado';
    const solicitanteCpf = user?.cpf?.trim() || 'Não informado';
    const solicitanteEmail = user?.email?.trim() || 'Não informado';
    const solicitanteSetor = user?.department?.trim() || 'Não informado';

    const corpoModelo = baseDescription
      .replace(/^\s*(?:Bom dia|Boa tarde),\s*/i, '')
      .replace(
        /DADOS DO SOLICITANTE\s*\r?\n\s*Nome:[^\r\n]*\r?\n\s*CPF:[^\r\n]*\r?\n\s*E-mail:[^\r\n]*\r?\n\s*Setor\/Lotação:[^\r\n]*/i,
        ''
      )
      .replace(/\r?\n?\s*Atenciosamente,\s*\r?\n[\s\S]*$/i, '')
      .trim();

    const saudacao = new Date().getHours() < 12 ? 'Bom dia,' : 'Boa tarde,';

    const descricaoFinal = [
      saudacao,
      '',
      corpoModelo,
      '',
      'DADOS DE QUEM ABRIU O CHAMADO',
      `Nome: ${solicitanteNome}`,
      `CPF: ${solicitanteCpf}`,
      `E-mail: ${solicitanteEmail}`,
      `Setor/Lotação: ${solicitanteSetor}`,
      '',
      'DADOS DA PESSOA QUE SERÁ ATENDIDA',
      `Nome: ${nome}`,
      `CPF: ${cpf}`,
      `E-mail: ${email}`,
      `Setor/Lotação: ${setor}`,
      '',
      'Atenciosamente,',
      solicitanteNome,
    ].join('\n');

    setDescription(textoParaHtml(descricaoFinal));
    setBeneficiaryError('');
    setShowRecipientChoice(false);
  };

  const handleSubmit = async () => {
    if (submitting) return;

    setSubmitting(true);
    setSubmitError('');

    try {
      const ticketData: OpenTicketSubmitData = {
        title,
        category: categories.find((c) => c.id === category)?.label ?? 'Outro problema',
        description,
        urgency,
        startDate,
        blocking,
        attachments,
        files: pendingFiles,
      };

      const resultado = await onSubmit(ticketData);

      setProtocol(resultado.protocolo);
      setTimestamp(new Date().toLocaleString('pt-BR'));
      setSubmitted(true);
    } catch (error) {
      console.error('[STI] Erro ao abrir chamado:', error);
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Não foi possível registrar o chamado. Tente novamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="open-ticket mx-auto w-full max-w-2xl overflow-x-hidden px-3 py-6 sm:px-4 sm:py-10 animate-fade-in">
        <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 text-center shadow-lg sm:p-10 dark:border-slate-700 dark:bg-slate-900">
          <div className="absolute left-0 right-0 top-0 h-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600" />

          <div className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center sm:mb-6 sm:h-24 sm:w-24">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-20" />

            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 shadow-inner sm:h-20 sm:w-20">
              <CheckCircle2
                className="h-10 w-10 animate-bounce text-emerald-600 sm:h-12 sm:w-12"
                style={{ animationIterationCount: '2' }}
              />
            </div>
          </div>

          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            Registro Oficial Homologado
          </div>

          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
            Chamado Aberto com Sucesso!
          </h2>

          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500 dark:text-slate-300">
            Sua solicitação foi registrada no STI e encaminhada para a triagem da equipe técnica da Diretoria de Tecnologia da Informação.
          </p>

          <div className="relative mt-6 rounded-2xl bg-slate-900 p-4 text-white shadow-md sm:mt-8 sm:p-6">
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              <div className="min-w-0 text-center sm:text-left">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Número de Protocolo
                </span>

                <p className="mt-0.5 break-all font-mono text-xl font-extrabold tracking-tight text-emerald-400 sm:text-3xl">
                  {protocol}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyProtocol}
                className="flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-medium text-white transition-all hover:bg-slate-700 active:scale-95 sm:w-auto"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    <span className="font-semibold text-emerald-400">Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-slate-300" />
                    <span>Copiar Protocolo</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-left text-xs sm:p-5 dark:border-slate-700 dark:bg-slate-800/80">
            <div className="flex flex-col gap-1 border-b border-slate-200 pb-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 dark:border-slate-700">
              <span className="shrink-0 font-medium text-slate-500">Assunto:</span>
              <span className="min-w-0 break-words font-semibold text-slate-800 sm:max-w-xs sm:text-right dark:text-slate-100">
                {title}
              </span>
            </div>

            <div className="flex flex-col gap-1 border-b border-slate-200 pb-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 dark:border-slate-700">
              <span className="shrink-0 font-medium text-slate-500">Categoria:</span>
              <span className="min-w-0 break-words font-semibold text-slate-800 sm:text-right dark:text-slate-100">
                {categories.find((c) => c.id === category)?.label}
              </span>
            </div>

            <div className="flex flex-col gap-1 border-b border-slate-200 pb-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 dark:border-slate-700">
              <span className="shrink-0 font-medium text-slate-500">Evidências Anexadas:</span>
              <span className="min-w-0 font-semibold text-slate-800 sm:text-right dark:text-slate-100">
                {pendingFiles.length > 0
                  ? `${pendingFiles.length} foto(s) anexada(s)`
                  : 'Nenhuma imagem'}
              </span>
            </div>

            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="flex shrink-0 items-center gap-1 font-medium text-slate-500">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                Data e Hora do Registro:
              </span>
              <span className="min-w-0 font-semibold text-slate-800 sm:text-right dark:text-slate-100">
                {timestamp}
              </span>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-left dark:border-blue-900 dark:bg-blue-950/40">
            <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
            <p className="text-xs leading-relaxed text-blue-900 dark:text-blue-200">
              O chamado já está disponível na lista de atendimentos. Você pode acompanhar a interação técnica, adicionar mensagens ou enviar mais fotos a qualquer momento através do chat de acompanhamento.
            </p>
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              variant="secondary"
              className="min-h-[44px] w-full sm:w-auto"
              onClick={() => onNavigate('inicio')}
            >
              Voltar ao Início
            </Button>
            <Button
              variant="primary"
              className="flex min-h-[44px] w-full items-center justify-center gap-1.5 sm:w-auto"
              onClick={() => onNavigate('meus-chamados')}
            >
              <ExternalLink className="h-4 w-4" />
              Ver Meus Chamados
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (showSuggestions) {
    return (
      <div className="min-h-dvh w-full overflow-x-hidden bg-slate-50 px-3 py-6 dark:bg-slate-950 sm:px-6 sm:py-8 lg:px-8">
        <div className="mx-auto w-full max-w-5xl">
          <button
            type="button"
            onClick={() => onNavigate('inicio')}
            className="mb-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ChevronLeft size={18} />
            Voltar ao início
          </button>

          <div className="mb-8">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-200">
              <ShieldCheck size={16} />
              Central de solicitações
            </span>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Como podemos ajudar?
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7 dark:text-slate-400">
              Selecione o tipo de solicitação. Vamos preparar o formulário com as informações iniciais para facilitar a abertura do seu chamado.
            </p>
          </div>

          <div className="mb-8">
            <label
              htmlFor="pesquisa-modelo"
              className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Encontre sua solicitação
            </label>

            <div className="relative">
              <Search
                size={20}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="pesquisa-modelo"
                type="search"
                value={pesquisaModelo}
                onChange={(e) => setPesquisaModelo(e.target.value)}
                placeholder="Ex.: senha, impressora, e-mail..."
                className="min-h-[44px] h-12 w-full rounded-xl border border-slate-200 bg-white pl-12 pr-4 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          {[
            {
              titulo: 'Acessos e contas',
              descricao: 'Solicitações relacionadas a contas, senhas e permissões institucionais.',
              modelos: modelosSolicitacao.filter(
                (modelo) =>
                  modelo.categoria === 'acesso' &&
                  `${modelo.titulo} ${modelo.descricao}`
                    .toLowerCase()
                    .includes(pesquisaModelo.trim().toLowerCase()),
              ),
            },
            {
              titulo: 'Equipamentos e periféricos',
              descricao: 'Acesso e utilização dos equipamentos institucionais.',
              modelos: modelosSolicitacao.filter(
                (modelo) =>
                  modelo.categoria === 'impressora' &&
                  `${modelo.titulo} ${modelo.descricao}`
                    .toLowerCase()
                    .includes(pesquisaModelo.trim().toLowerCase()),
              ),
            },
            {
              titulo: 'Outras solicitações',
              descricao: 'Para situações que não se encaixam nas opções anteriores.',
              modelos: modelosSolicitacao.filter(
                (modelo) =>
                  modelo.categoria === 'outro' &&
                  `${modelo.titulo} ${modelo.descricao}`
                    .toLowerCase()
                    .includes(
                      pesquisaModelo.trim().length < 2
                        ? ''
                        : pesquisaModelo.trim().toLowerCase(),
                    ),
              ),
            },
          ]
            .filter((grupo) => grupo.modelos.length > 0)
            .map((grupo) => (
              <section key={grupo.titulo} className="mb-9">
                <div className="mb-4">
                  <h2 className="text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
                    {grupo.titulo}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {grupo.descricao}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {grupo.modelos.map((modelo) => {
                    const Icone = modelo.icone;

                    return (
                      <button
                        key={modelo.id}
                        type="button"
                        onClick={() => selecionarModelo(modelo.id)}
                        className="group flex h-auto min-w-0 w-full flex-col items-start rounded-2xl border border-slate-200 bg-white px-4 pb-3 pt-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-teal-500 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 sm:px-5 sm:pt-5 dark:border-slate-800 dark:bg-slate-900 dark:focus:ring-offset-slate-950"
                      >
                        <span
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors ${modelo.categoria === 'acesso'
                            ? 'bg-blue-50 text-blue-700 group-hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300 dark:group-hover:bg-blue-900'
                            : modelo.categoria === 'impressora'
                              ? 'bg-purple-50 text-purple-700 group-hover:bg-purple-100 dark:bg-purple-950 dark:text-purple-300 dark:group-hover:bg-purple-900'
                              : 'bg-orange-50 text-orange-700 group-hover:bg-orange-100 dark:bg-orange-950 dark:text-orange-300 dark:group-hover:bg-orange-900'
                            }`}
                        >
                          <Icone size={22} />
                        </span>

                        <span className="mt-3 line-clamp-3 text-base font-bold leading-snug text-slate-900 dark:text-white">
                          {modelo.titulo}
                        </span>

                        <span className="mt-2 line-clamp-3 text-sm leading-5 text-slate-600 dark:text-slate-400">
                          {modelo.descricao}
                        </span>

                        <span className="mt-3 flex min-h-[44px] w-full items-center justify-between rounded-lg bg-teal-50 px-3 py-2.5 text-sm font-semibold text-teal-700 transition-colors group-hover:bg-teal-100 dark:bg-teal-950/60 dark:text-teal-300 dark:group-hover:bg-teal-900/70">
                          Abrir solicitação
                          <ChevronRight
                            size={18}
                            className="shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                          />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}

          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-400">
              <strong className="text-slate-900 dark:text-white">
                Antes de enviar:
              </strong>{' '}
              confira o assunto, complete os campos pendentes e verifique se a solicitação contém as informações necessárias.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (showRecipientChoice && recipientType === null) {
    return (
      <div className="open-ticket mx-auto w-full max-w-3xl space-y-6 overflow-x-hidden px-1 sm:px-0">
        <header className="space-y-2">
          <button
            type="button"
            onClick={() => {
              if (historyEntryActive.current) {
                window.history.back();
              } else {
                setShowRecipientChoice(false);
                setShowSuggestions(true);
              }
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-sm text-muted-foreground hover:underline"
          >
            <ChevronLeft size={16} />
            Voltar aos modelos
          </button>

          <h1 className="text-xl font-bold sm:text-2xl">Para quem é este chamado?</h1>
          <p className="text-sm text-muted-foreground">
            Escolha quem precisa do atendimento. Os dados de quem abriu o chamado serão mantidos separadamente.
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              const nome = user?.name?.trim() || 'Não informado';
              const cpf = user?.cpf?.trim() || 'Não informado';
              const email = user?.email?.trim() || 'Não informado';
              const setor = user?.department?.trim() || 'Não informado';
              const saudacao = new Date().getHours() < 12 ? 'Bom dia,' : 'Boa tarde,';
              const isResetSenha = baseDescription.includes(
                'Solicito a redefinição da senha de acesso ao computador no domínio TOCANTINS.'
              );

              if (isResetSenha) {
                const corpo = baseDescription
                  .replace(/^\s*(?:Bom dia|Boa tarde),\s*/i, '')
                  .replace(/\s*Atenciosamente,[\s\S]*$/i, '')
                  .trim();

                const descricaoFinal = [
                  saudacao,
                  '',
                  corpo,
                  '',
                  'DADOS DE QUEM ABRIU O CHAMADO',
                  `Nome: ${nome}`,
                  `CPF: ${cpf}`,
                  `E-mail: ${email}`,
                  `Setor/Lotação: ${setor}`,
                  '',
                  'Atenciosamente,',
                  nome,
                ].join('\n');

                setDescription(textoParaHtml(descricaoFinal));
              } else {
                setDescription(textoParaHtml(baseDescription));
              }

              setRecipientType('self');
              setShowRecipientChoice(false);
            }}
            className="min-w-0 rounded-xl border p-5 text-left transition hover:border-primary hover:bg-primary/5 focus:outline-none focus:ring-2 focus:ring-primary sm:p-6"
          >
            <div className="mb-3 flex items-center gap-3">
              <div className="shrink-0 rounded-lg bg-primary/10 p-3">
                <CheckCircle2 size={24} />
              </div>
              <span className="text-base font-semibold sm:text-lg">Para mim</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Eu preciso do atendimento. Usar meus dados cadastrados.
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setRecipientType('other');
              setBeneficiaryError('');
            }}
            className="min-w-0 rounded-xl border p-5 text-left transition hover:border-primary hover:bg-primary/5 focus:outline-none focus:ring-2 focus:ring-primary sm:p-6"
          >
            <div className="mb-3 flex items-center gap-3">
              <div className="shrink-0 rounded-lg bg-primary/10 p-3">
                <Building2 size={24} />
              </div>
              <span className="text-base font-semibold sm:text-lg">Para outra pessoa</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Estou abrindo o chamado em nome de outra pessoa.
            </p>
          </button>
        </div>
      </div>
    );
  }

  if (showRecipientChoice && recipientType === 'other') {
    return (
      <div className="open-ticket mx-auto w-full max-w-3xl space-y-6 overflow-x-hidden px-1 sm:px-0">
        <header className="space-y-2">
          <button
            type="button"
            onClick={() => {
              setRecipientType(null);
              setBeneficiaryError('');
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-sm text-muted-foreground hover:underline"
          >
            <ChevronLeft size={16} />
            Voltar à escolha
          </button>

          <h1 className="text-xl font-bold sm:text-2xl">Dados da pessoa atendida</h1>
          <p className="text-sm text-muted-foreground">
            Informe os dados de quem precisa do serviço solicitado.
          </p>
        </header>

        <div className="space-y-5 rounded-xl border p-4 sm:p-6">
          <div className="space-y-2">
            <label htmlFor="beneficiary-name" className="text-sm font-medium">
              Nome completo *
            </label>
            <Input
              id="beneficiary-name"
              value={beneficiaryName}
              onChange={(event) => setBeneficiaryName(event.target.value)}
              placeholder="Nome completo da pessoa atendida"
              autoComplete="name"
              className="min-h-[44px] text-base sm:text-sm"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="beneficiary-cpf" className="text-sm font-medium">
              CPF *
            </label>
            <Input
              id="beneficiary-cpf"
              type="text"
              value={beneficiaryCpf}
              onChange={(event) => {
                const digitos = event.target.value.replace(/\D/g, '').slice(0, 11);
                let cpfFormatado = digitos;
                if (digitos.length > 9) {
                  cpfFormatado = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9, 11)}`;
                } else if (digitos.length > 6) {
                  cpfFormatado = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`;
                } else if (digitos.length > 3) {
                  cpfFormatado = `${digitos.slice(0, 3)}.${digitos.slice(3)}`;
                }
                setBeneficiaryCpf(cpfFormatado);
              }}
              placeholder="000.000.000-00"
              inputMode="numeric"
              maxLength={14}
              autoComplete="off"
              className="min-h-[44px] text-base sm:text-sm"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="beneficiary-email" className="text-sm font-medium">
              E-mail *
            </label>
            <Input
              id="beneficiary-email"
              type="email"
              value={beneficiaryEmail}
              onChange={(event) => setBeneficiaryEmail(event.target.value)}
              placeholder="Digite o e-mail"
              autoComplete="email"
              className="min-h-[44px] text-base sm:text-sm"
            />
          </div>

          <div className="space-y-3">
            <label className="same-department-checkbox flex min-h-[44px] w-full cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm transition-colors hover:border-teal-300 hover:bg-teal-50/50 sm:items-center dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-teal-700 dark:hover:bg-teal-950/20">
              <input
                type="checkbox"
                checked={sameDepartment}
                onChange={(event) => {
                  const marcado = event.target.checked;
                  setSameDepartment(marcado);
                  if (marcado) {
                    setBeneficiaryDepartment(user?.department?.trim() || '');
                  } else if (beneficiaryDepartment === user?.department?.trim()) {
                    setBeneficiaryDepartment('');
                  }
                }}
                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-teal-600 focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 sm:mt-0 dark:border-slate-600 dark:accent-teal-400 dark:focus:ring-offset-slate-900"
              />
              <span className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
                <span className="font-medium">Utilizar o mesmo setor do solicitante</span>
                <span className="break-words text-xs text-muted-foreground">
                  — {user?.department?.trim() || 'Sem setor definido'}
                </span>
              </span>
            </label>

            <div className="space-y-2">
              <label htmlFor="beneficiary-department" className="text-sm font-medium">
                Setor/Lotação da pessoa atendida *
              </label>

              <Select
                id="beneficiary-department"
                value={beneficiaryDepartment}
                onChange={(event) => setBeneficiaryDepartment(event.target.value)}
                disabled={sameDepartment}
                className="min-h-[44px] text-base sm:text-sm"
              >
                <option value="">Selecione o setor</option>
                {beneficiaryDepartment &&
                  !SETORES_DETRAN.some((setor) => setor.nome === beneficiaryDepartment) && (
                    <option value={beneficiaryDepartment}>{beneficiaryDepartment}</option>
                  )}
                {[...SETORES_DETRAN].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' })).map((setor) => (
                  <option key={setor.sigla} value={setor.nome}>
                    {setor.sigla} - {setor.nome}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          {beneficiaryError && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {beneficiaryError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              className="min-h-[44px] w-full sm:w-auto"
              onClick={() => {
                setRecipientType(null);
                setBeneficiaryError('');
              }}
            >
              Voltar
            </Button>
            <Button
              type="button"
              variant="primary"
              className="min-h-[44px] w-full sm:w-auto"
              onClick={continuarComoOutraPessoa}
            >
              Continuar
              <ChevronRight size={16} className="ml-2" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="open-ticket mx-auto w-full max-w-5xl space-y-6 overflow-x-hidden px-1 sm:px-0">
      <header>
        <button
          type="button"
          onClick={() => {
            setRecipientType(null);
            setShowRecipientChoice(true);
          }}
          className="mb-3 inline-flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-sm font-medium text-slate-600 transition hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-300"
        >
          <ChevronLeft size={16} />
          Voltar à escolha do destinatário
        </button>

        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-100">
          Abertura de Chamado
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Descreva sua solicitação para a equipe de Tecnologia da Informação.
        </p>
      </header>

      {user && (
        <div className="overflow-hidden rounded-xl border border-blue-200 bg-white shadow-sm dark:border-blue-900 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-blue-100 bg-blue-50/80 px-4 py-3 dark:border-blue-900 dark:bg-blue-950/40">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700 dark:bg-blue-900 dark:text-blue-200"
              aria-hidden="true"
            >
              ✓
            </span>

            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-800 dark:text-blue-200">
                Solicitante identificado
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-300">
                Dados vinculados à sua conta
              </p>
            </div>
          </div>

          <div className="grid gap-3 p-4 sm:grid-cols-2">
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Nome do solicitante
              </p>
              <p className="mt-1 break-words text-sm font-semibold text-slate-900 dark:text-slate-100">
                {user.name}
              </p>
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Lotação / Departamento
              </p>
              <p className="mt-1 break-words text-sm font-semibold text-slate-900 dark:text-slate-100">
                {user.department}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <label
          htmlFor="ticket-subject"
          className="block text-sm font-semibold text-slate-800 dark:text-slate-100"
        >
          Assunto do chamado *
        </label>

        <Input
          id="ticket-subject"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Ex.: Computador não conecta à internet"
          maxLength={100}
          required
          className="min-h-[44px] text-base sm:text-sm"
        />

        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Resuma o problema ou a solicitação em poucas palavras.
          </p>

          <p className="text-left text-xs text-slate-400 sm:text-right dark:text-slate-500">
            {title.length}/100 caracteres
          </p>
        </div>
      </div>

      <details className="group overflow-hidden rounded-xl border border-teal-200 bg-teal-50/50 dark:border-teal-900 dark:bg-teal-950/20">
        <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-teal-900 dark:text-teal-100">
              Orientações para descrever sua solicitação
            </h2>
            <p className="mt-1 text-xs text-teal-800 dark:text-teal-200">
              Veja algumas dicas para preencher sua solicitação.
            </p>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-teal-700 transition-transform group-open:rotate-90 dark:text-teal-300" />
        </summary>

        <div className="space-y-3 border-t border-teal-200 p-4 dark:border-teal-900">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
            Ao preencher a descrição, procure informar:
          </p>

          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
            <li>1. O que você estava tentando fazer?</li>
            <li>2. O que aconteceu ou qual problema foi apresentado?</li>
            <li>3. Qual sistema, equipamento ou serviço foi afetado?</li>
            <li>4. Apareceu alguma mensagem de erro? Se sim, informe qual.</li>
          </ul>

          {title.trim() && (
            <div className="border-t border-teal-200 pt-3 dark:border-teal-900">
              <button
                type="button"
                onClick={() => {
                  const sugestao =
                    `Solicito análise técnica referente ao seguinte assunto: ${title.trim()}.\n\n` +
                    'DESCRIÇÃO DO PROBLEMA\n' +
                    '[Descreva o que aconteceu e em qual sistema ou equipamento.]\n\n' +
                    'MENSAGEM DE ERRO\n' +
                    '[Informe a mensagem apresentada, se houver.]\n\n' +
                    'PROCEDIMENTOS REALIZADOS\n' +
                    '[Informe as tentativas de solução, se houver.]';

                  setDescription(textoParaHtml(sugestao));
                }}
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-teal-700 transition hover:text-teal-900 hover:underline dark:text-teal-300 dark:hover:text-teal-100"
              >
                Usar modelo de descrição
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </details>

      <div className="min-w-0">
        <label
          htmlFor="ticket-description"
          className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-100"
        >
          Texto:
        </label>

        <RichTextEditor
          value={description}
          onChange={setDescription}
          disabled={submitting}
        />

        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Informe os detalhes necessários para que a equipe técnica possa compreender e analisar sua solicitação.
        </p>
      </div>

      {attachments.length > 0 && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/40">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Imagens anexadas
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Revise os arquivos antes de abrir o chamado.
              </p>
            </div>

            <span className="shrink-0 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/50 dark:text-blue-200">
              {attachments.length} {attachments.length === 1 ? 'imagem' : 'imagens'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {attachments.map((arquivo, index) => (
              <div
                key={index}
                className="flex min-w-0 items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"
              >
                <button
                  type="button"
                  onClick={() => setPreviewImage(arquivo)}
                  className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-slate-700 dark:bg-slate-800"
                  aria-label={`Visualizar imagem ${index + 1}`}
                  title="Clique para ampliar"
                >
                  <img
                    src={arquivo}
                    alt={`Pré-visualização da imagem ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                    Imagem {index + 1}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Anexo do chamado
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeAttachment(index)}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-red-600 transition hover:bg-red-50 hover:text-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:text-red-400 dark:hover:bg-red-950/40"
                  aria-label={`Remover imagem ${index + 1}`}
                  title="Remover imagem"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Visualização da imagem anexada"
            className="relative my-auto flex max-h-[90dvh] w-full max-w-4xl flex-col items-center rounded-xl bg-white p-3 shadow-2xl dark:bg-slate-900"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 flex w-full items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                Pré-visualização do anexo
              </p>

              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                aria-label="Fechar visualização"
                title="Fechar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <img
              src={previewImage}
              alt="Imagem anexada ao chamado em tamanho ampliado"
              className="max-h-[70dvh] max-w-full rounded-lg object-contain"
            />

            <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
              Confira se esta é a imagem correta antes de enviar o chamado.
            </p>
          </div>
        </div>
      )}

      <div>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept="image/*"
          multiple
          className="hidden"
        />

        <Button
          variant="secondary"
          className="min-h-[44px] w-full sm:w-auto"
          onClick={() => fileInputRef.current?.click()}
        >
          <span className="flex items-center justify-center gap-2">
            <Paperclip className="h-4 w-4" />
            Anexar imagens
          </span>
        </Button>
      </div>

      {submitError && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {submitError}
        </div>
      )}

      <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-200 pt-5 sm:flex-row dark:border-slate-700">
        <Button
          variant="secondary"
          className="min-h-[44px] w-full sm:w-auto"
          onClick={() => onNavigate('inicio')}
        >
          Cancelar
        </Button>

        <Button
          variant="primary"
          className="min-h-[44px] w-full sm:w-auto"
          disabled={!title.trim() || !htmlParaTexto(description) || submitting}
          onClick={handleSubmit}
        >
          <span className="flex items-center justify-center gap-2">
            <Send className="h-4 w-4" />
            {submitting ? 'Registrando chamado...' : 'Abrir chamado'}
          </span>
        </Button>
      </div>
    </div>
  );
}