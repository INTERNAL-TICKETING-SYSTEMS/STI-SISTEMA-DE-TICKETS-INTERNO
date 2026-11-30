import React, { useState, useRef, useEffect } from 'react';
import DOMPurify from 'dompurify';
import './ticket-detail-theme.css';
import { useTechTheme } from '@/components/tech/techTheme';
import { Ticket, TicketUpdate } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import Button from '@/components/ui/Button';
import { formatDate } from '@/data';
import { Page } from '@/components/Sidebar';
import {
  ArrowLeft,
  Send,
  Star,
  CheckCircle,
  Headphones,
  Clock,
  Paperclip,
  X,
  Maximize2,
  ShieldCheck,
  Hourglass,
  Layers,
} from 'lucide-react';

interface TicketDetailProps {
  onRateTicket?: (
    id: string,
    rating: number,
    comment?: string
  ) => void;
  ticket: Ticket;
  onNavigate: (p: Page) => void;
  onReply: (message: string, replyToId?: string, files?: File[]) => void;
}

export default function TicketDetail({
  ticket,
  onNavigate,
  onReply,
  onRateTicket,
}: TicketDetailProps) {
  const { isDark } = useTechTheme();

  const [reply, setReply] = useState('');
  const [selectedReply, setSelectedReply] =
    useState<TicketUpdate | null>(null);

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const [userRating, setUserRating] = useState(ticket.rating ?? 5);
  const [hoverRating, setHoverRating] = useState(0);
  const [ratingComment, setRatingComment] = useState(
    ticket.ratingComment ?? ''
  );
  const [submittedRating, setSubmittedRating] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const container = chatScrollRef.current;

    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [ticket.id, ticket.updates.length]);

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;

    if (!files || files.length === 0) return;

    const selected = Array.from(files).filter(
      (f) => f.type.startsWith('image/') && f.size <= 10 * 1024 * 1024
    );

    if (selected.length !== files.length) {
      window.alert('Escolha apenas imagens de até 10 MB.');
    }

    setPendingFiles((prev) => [...prev, ...selected]);
    setPreviewUrls((prev) => [
      ...prev,
      ...selected.map((file) => URL.createObjectURL(file)),
    ]);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviewUrls((prev) => {
      const urlToRevoke = prev[index];
      if (urlToRevoke) URL.revokeObjectURL(urlToRevoke);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSend = () => {
    if (!reply.trim() && pendingFiles.length === 0) return;

    onReply(reply.trim(), selectedReply?.id, [...pendingFiles]);

    previewUrls.forEach((url) => URL.revokeObjectURL(url));
    setReply('');
    setPendingFiles([]);
    setPreviewUrls([]);
    setSelectedReply(null);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const renderMessageContent = (update: TicketUpdate) => {
    const rawText = update.message || '';
    const attachmentRegex = /\[ATTACHMENT:(.*?)\]/g;
    const images: string[] = [];
    let match;

    while ((match = attachmentRegex.exec(rawText)) !== null) {
      images.push(match[1]);
    }

    if (update.attachments && update.attachments.length > 0) {
      update.attachments.forEach((att) => {
        if (att.url && !images.includes(att.url)) {
          images.push(att.url);
        }
      });
    }

    const cleanText = rawText.replace(attachmentRegex, '').trim();

    return (
      <div className="space-y-2">
        {cleanText && (
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
            {cleanText}
          </p>
        )}

        {images.length > 0 && (
          <div className="flex flex-wrap justify-end gap-2 pt-1">
            {images.map((src, i) => (
              <div
                key={i}
                className="group relative aspect-video w-52 max-w-full cursor-pointer overflow-hidden rounded-lg border border-black/10 bg-black/5"
                onClick={() => setSelectedImage(src)}
              >
                <img
                  src={src}
                  alt="Evidência"
                  className="h-full w-full object-cover"
                />

                <div className="absolute inset-0 flex items-center justify-center bg-black/30 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <Maximize2 className="h-4 w-4" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="ticket-detail mx-auto w-full max-w-5xl">
      {/* Botão de retorno */}
      <button
        type="button"
        onClick={() => onNavigate('meus-chamados')}
        className={`mb-5 inline-flex min-h-[44px] items-center gap-1.5 px-1 text-sm font-medium transition-colors ${isDark
          ? 'text-slate-400 hover:text-white'
          : 'text-slate-500 hover:text-slate-800'
          }`}
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para meus chamados
      </button>

      {/* Cabeçalho do chamado */}
      <div
        className={`ticket-chat-header mb-0 rounded-t-xl rounded-b-none border px-4 py-5 shadow-none sm:px-6 ${isDark
          ? 'border-slate-700 bg-[#075e54]'
          : 'border-[#d5ddd7] bg-[#075e54]'
          }`}
      >
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-start gap-3 sm:items-center">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-sm font-bold text-white">
              <Headphones size={21} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium text-white/75">
                {ticket.protocol}
              </p>

              <h1 className="mt-1 break-words text-lg font-semibold text-white sm:text-xl">
                {ticket.title}
              </h1>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/75">
                <span className="inline-flex items-center gap-1.5">
                  <Layers size={14} className="shrink-0" />
                  {ticket.category}
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <Clock size={14} className="shrink-0" />
                  Aberto em {formatDate(ticket.createdAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="shrink-0 rounded-full bg-white/15 px-3 py-1.5 text-white">
            <StatusBadge status={ticket.status} />
          </div>
        </div>
      </div>

      {/* Organização do chat e da barra lateral */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:mt-6 lg:grid-cols-3 lg:gap-6">
        {/* Painel central: chat e mensagens */}
        <div className="space-y-6 lg:col-span-2">
          <div
            className={`flex h-[72dvh] min-h-[480px] max-h-[800px] flex-col overflow-hidden rounded-xl border shadow-sm ${isDark
              ? 'border-slate-700 bg-[#0b141a]'
              : 'border-[#d5ddd7] bg-[#efeae2]'
              }`}
          >
            {/* Banner de atendimento técnico */}
            <div className="m-3 mb-0">
              {ticket.assignee ? (
                <div
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 ${isDark
                    ? 'border-emerald-500/30 bg-emerald-500/10'
                    : 'border-emerald-200 bg-emerald-50/70'
                    }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                      <Headphones className="h-4 w-4" />
                    </div>

                    <div className="min-w-0">
                      <p className={`text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-emerald-300' : 'text-emerald-900'}`}>
                        Atendimento Técnico em Andamento
                      </p>

                      <p className={`break-words text-sm font-medium ${isDark ? 'text-emerald-200' : 'text-emerald-800'}`}>
                        Responsável: <strong>{ticket.assignee}</strong>{' '}
                        (DTI - Suporte Técnico)
                      </p>
                    </div>
                  </div>

                  <span className="hidden shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 sm:inline-flex">
                    <ShieldCheck className="h-3 w-3" />
                    Vinculado
                  </span>
                </div>
              ) : (
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 sm:items-center">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                    <Hourglass className="h-4 w-4" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-amber-900">
                      Chamado em Fila de Triagem
                    </p>

                    <p className="text-xs text-amber-800">
                      Aguardando distribuição para um técnico da DTI.
                      Você já pode registrar observações ou anexar
                      prints adicionais abaixo.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Histórico de mensagens */}
            <div
              ref={chatScrollRef}
              className={`min-h-0 flex-1 space-y-4 overflow-x-hidden overflow-y-auto px-3 py-5 sm:px-6 ${isDark ? 'bg-[#0b141a]' : 'bg-[#efeae2]'
                }`}
              style={{
                backgroundImage: isDark
                  ? 'radial-gradient(circle, rgba(255,255,255,.035) 1px, transparent 1px)'
                  : 'radial-gradient(circle, rgba(70,90,75,.07) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            >
              {/* Relato inicial */}
              <div className="flex flex-col items-end">
                <div
                  className={`max-w-[90%] rounded-lg rounded-tr-none px-3 py-2 shadow-sm sm:max-w-[78%] ${isDark
                    ? 'bg-[#005c4b] text-slate-100'
                    : 'bg-[#d9fdd3] text-[#172b20]'
                    }`}
                >
                  <p className={`mb-1 text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                    Relato Inicial
                  </p>

                  {/<\/?(?:div|p|strong|b|em|i|u|ul|ol|li|span|br)\b/i.test(
                    ticket.description ?? '',
                  ) ? (
                    <div
                      className="ticket-description-content break-words text-sm leading-relaxed"
                      dangerouslySetInnerHTML={{
                        __html: DOMPurify.sanitize(ticket.description ?? '', {
                          USE_PROFILES: { html: true },
                        }),
                      }}
                    />
                  ) : (
                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                      {ticket.description}
                    </p>
                  )}

                  {ticket.attachments &&
                    ticket.attachments.length > 0 && (
                      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-700 pt-2">
                        {ticket.attachments.map((src, i) => (
                          <div
                            key={i}
                            className="group relative aspect-video cursor-pointer overflow-hidden rounded-lg border border-slate-700 bg-slate-800"
                            onClick={() => setSelectedImage(src)}
                          >
                            <img
                              src={src}
                              alt="Evidência inicial"
                              className="h-full w-full object-cover"
                            />

                            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                              <Maximize2 className="h-4 w-4 text-white" />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                </div>

                <span className="mt-1 text-[11px] text-slate-400">
                  Você &bull; {formatDate(ticket.createdAt)}
                </span>
              </div>

              {/* Respostas e atualizações */}
              {ticket.updates.map((u) => {
                const isUser = u.author === 'usuario';
                const originalMessage = u.replyToId
                  ? ticket.updates.find((item) => item.id === u.replyToId)
                  : null;

                return (
                  <div
                    key={u.id}
                    id={`message-${u.id}`}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'
                      }`}
                  >
                    <div
                      className={`flex max-w-[90%] sm:max-w-[78%] ${isUser ? 'justify-end' : 'justify-start'
                        }`}
                    >
                      <div
                        className={`min-w-0 rounded-lg px-3 py-2 shadow-sm ${isUser
                          ? 'rounded-tr-none bg-[#d9fdd3] text-[#172b20] dark:bg-[#005c4b] dark:text-slate-100'
                          : isDark
                            ? 'rounded-tl-none bg-[#202c33] text-slate-100'
                            : 'rounded-tl-none bg-white text-slate-800'
                          }`}
                      >
                        <p
                          className={`mb-1 text-[11px] font-semibold ${isUser
                            ? 'text-emerald-800 dark:text-emerald-200'
                            : 'text-slate-500 dark:text-slate-300'
                            }`}
                        >
                          {isUser ? 'Você' : u.authorName}
                        </p>
                        {!isUser && (
                          <p
                            className={`mb-1 flex flex-wrap items-center gap-1 text-[11px] font-bold ${isDark
                              ? 'text-slate-200'
                              : 'text-slate-600'
                              }`}
                          >
                            {u.authorName}
                            <span className="font-normal text-slate-400">
                              &bull; Suporte Técnico
                            </span>
                          </p>
                        )}

                        {originalMessage && (
                          <button
                            type="button"
                            onClick={() => {
                              document
                                .getElementById(`message-${originalMessage.id}`)
                                ?.scrollIntoView({
                                  behavior: 'smooth',
                                  block: 'center',
                                });
                            }}
                            className={`mb-2 block w-full rounded-lg border-l-4 px-3 py-2 text-left text-xs ${isDark
                              ? 'border-sky-400 bg-slate-900/70 text-slate-300'
                              : 'border-sky-600 bg-white/80 text-slate-600'
                              }`}
                          >
                            <span className="mb-1 block font-bold">
                              Respondendo a {
                                originalMessage.author === 'usuario'
                                  ? 'Você'
                                  : originalMessage.authorName
                              }
                            </span>
                            <span className="block truncate">
                              {originalMessage.message.split('[ATTACHMENT:')[0]}
                            </span>
                          </button>
                        )}

                        {renderMessageContent(u)}

                        <button
                          type="button"
                          onClick={() => setSelectedReply(u)}
                          className={`mt-2 inline-flex min-h-[36px] items-center text-xs font-semibold transition-colors ${isDark
                            ? 'text-sky-300 hover:text-sky-200'
                            : 'text-sky-700 hover:text-sky-900'
                            }`}
                        >
                          Responder
                        </button>
                      </div>
                    </div>

                    <span
                      className={`mt-1 text-[11px] text-slate-400 ${isUser ? 'mr-1' : 'ml-2 sm:ml-10'
                        }`}
                    >
                      {isUser ? 'Você' : u.authorName} &bull;{' '}
                      {formatDate(u.createdAt)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Caixa de resposta */}
            {ticket.status !== 'fechado' &&
              ticket.status !== 'resolvido' ? (
              <div
                className={`border-t p-3 sm:px-4 ${isDark
                  ? 'border-slate-700 bg-[#202c33]'
                  : 'border-[#d5ddd7] bg-[#f0f2f5]'
                  }`}
              >
                {selectedReply && (
                  <div
                    className={`mb-3 flex items-center justify-between gap-3 rounded-xl border-l-4 px-3 py-2 ${isDark
                      ? 'border-sky-400 bg-slate-800 text-slate-200'
                      : 'border-sky-600 bg-sky-50 text-slate-700'
                      }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold">
                        Respondendo a {
                          selectedReply.author === 'usuario'
                            ? 'Você'
                            : selectedReply.authorName
                        }
                      </p>
                      <p className="truncate text-xs opacity-80">
                        {selectedReply.message.split('[ATTACHMENT:')[0]}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedReply(null)}
                      aria-label="Cancelar resposta"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-slate-500/20"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {previewUrls.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {previewUrls.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative h-16 w-20 overflow-hidden rounded-lg border border-slate-300"
                      >
                        <img
                          src={img}
                          alt="Pré-visualização do anexo"
                          className="h-full w-full object-cover"
                        />

                        <button
                          type="button"
                          onClick={() => removeAttachment(idx)}
                          aria-label="Remover anexo"
                          className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/80 text-white hover:bg-rose-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div
                  className={`relative rounded-xl border p-2 transition-all focus-within:ring-1 ${isDark
                    ? 'border-slate-600 bg-[#2a3942] focus-within:border-slate-500 focus-within:ring-slate-500'
                    : 'border-[#d5ddd7] bg-white focus-within:border-emerald-500 focus-within:ring-emerald-500'
                    }`}
                >
                  <textarea
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Digite sua mensagem para o técnico..."
                    rows={2}
                    className={`mb-1 w-full resize-none bg-transparent px-2 text-base focus:outline-none sm:text-sm ${isDark
                      ? 'text-slate-100 placeholder:text-slate-400'
                      : 'text-slate-800 placeholder:text-slate-400'
                      }`}
                  />

                  <div
                    className={`flex items-center justify-between gap-2 border-t px-1 pt-2 ${isDark
                      ? 'border-slate-700'
                      : 'border-slate-200/60'
                      }`}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept="image/*"
                      multiple
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${isDark
                        ? 'text-slate-300 hover:bg-slate-700 hover:text-white'
                        : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
                        }`}
                    >
                      <Paperclip className="h-3.5 w-3.5 shrink-0" />
                      <span>Anexar foto</span>
                    </button>

                    <Button
                      onClick={handleSend}
                      disabled={
                        !reply.trim() && pendingFiles.length === 0
                      }
                      variant="primary"
                      className="min-h-[40px] px-3.5 text-xs"
                    >
                      <Send className="mr-1 h-3.5 w-3.5" />
                      Enviar
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3 sm:p-4">
                {ticket.status === 'resolvido' &&
                  !ticket.rating &&
                  !submittedRating ? (
                  <div className="animate-fade-in rounded-2xl border-2 border-emerald-400 bg-emerald-50/90 p-4 shadow-sm sm:p-6">
                    <div className="mb-1 flex items-center gap-2.5 text-sm font-bold text-emerald-800">
                      <CheckCircle className="h-5 w-5 shrink-0 text-emerald-600" />
                      Atendimento Concluído pelo Suporte!
                    </div>

                    <p className="mb-4 text-xs text-slate-600">
                      Por favor, avalie a qualidade do atendimento técnico
                      recebido para fecharmos o chamado.
                    </p>

                    <div className="mb-4 flex flex-wrap items-center gap-1">
                      <span className="mr-2 text-xs font-semibold text-slate-700">
                        Sua nota:
                      </span>

                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setUserRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          aria-label={`Avaliar com ${star} estrelas`}
                          className="flex h-10 w-10 items-center justify-center rounded-lg transition-transform hover:scale-110 focus:outline-none"
                        >
                          <Star
                            className={`h-6 w-6 ${star <= (hoverRating || userRating)
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'
                              }`}
                          />
                        </button>
                      ))}

                      <span className="ml-1 text-xs font-medium text-amber-600">
                        {userRating === 5 && 'Excelente'}
                        {userRating === 4 && 'Muito Bom'}
                        {userRating === 3 && 'Regular'}
                        {userRating === 2 && 'Ruim'}
                        {userRating === 1 && 'Péssimo'}
                      </span>
                    </div>

                    <div className="mb-4">
                      <textarea
                        value={ratingComment}
                        onChange={(e) => setRatingComment(e.target.value)}
                        placeholder="Deixe um comentário opcional sobre a solução ou o técnico responsável..."
                        rows={2}
                        className={`w-full rounded-xl border p-3 text-base placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 sm:text-xs ${isDark
                          ? 'border-emerald-500/30 bg-slate-800 text-slate-100'
                          : 'border-emerald-200 bg-white text-slate-800'
                          }`}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (onRateTicket) {
                          onRateTicket(
                            ticket.id,
                            userRating,
                            ratingComment.trim() || undefined
                          );
                          setSubmittedRating(true);
                        }
                      }}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md transition-colors hover:bg-emerald-700 sm:w-auto"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Enviar Avaliação e Concluir Chamado
                    </button>
                  </div>
                ) : ticket.rating || submittedRating ? (
                  <div className="animate-fade-in rounded-xl border border-amber-200 bg-amber-50/90 p-4 shadow-sm">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                        <Star className="h-4 w-4 shrink-0 fill-amber-500 text-amber-500" />
                        Avaliação do Solicitante Registrada
                      </span>

                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-4 w-4 ${s <= (ticket.rating ?? userRating)
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'
                              }`}
                          />
                        ))}
                      </div>
                    </div>

                    {(ticket.ratingComment || ratingComment) && (
                      <p className="break-words rounded-lg border border-amber-100 bg-white/80 p-2.5 text-xs italic text-slate-700">
                        "{ticket.ratingComment || ratingComment}"
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
                    Este chamado está <strong>{ticket.status}</strong>.
                    O canal de mensagens está arquivado para fins de auditoria.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Barra lateral com metadados */}
        <div className="flex flex-col gap-4">
          <div
            className={`rounded-2xl border p-5 shadow-sm ${isDark
              ? 'border-slate-700 bg-slate-900'
              : 'border-slate-200 bg-white'
              }`}
          >
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Ficha do Atendimento
            </h3>

            <dl className="flex flex-col gap-3 text-xs">
              <div>
                <dt className="text-slate-400">Número de Protocolo</dt>
                <dd
                  className={`mt-0.5 break-all font-mono font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'
                    }`}
                >
                  {ticket.protocol}
                </dd>
              </div>

              <div
                className={`border-t pt-2 ${isDark ? 'border-slate-700' : 'border-slate-100'
                  }`}
              >
                <dt className="text-slate-400">Categoria Técnica</dt>
                <dd
                  className={`mt-0.5 break-words font-medium ${isDark ? 'text-slate-200' : 'text-slate-800'
                    }`}
                >
                  {ticket.category}
                </dd>
              </div>

              <div
                className={`border-t pt-2 ${isDark ? 'border-slate-700' : 'border-slate-100'
                  }`}
              >
                <dt className="text-slate-400">Prioridade</dt>
                <dd className="mt-0.5">
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold capitalize ${ticket.priority === 'alta'
                      ? 'bg-rose-100 text-rose-700'
                      : ticket.priority === 'media'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-blue-100 text-blue-700'
                      }`}
                  >
                    {ticket.priority}
                  </span>
                </dd>
              </div>

              <div
                className={`border-t pt-2 ${isDark ? 'border-slate-700' : 'border-slate-100'
                  }`}
              >
                <dt className="text-slate-400">Aberto em</dt>
                <dd
                  className={`mt-0.5 font-medium ${isDark ? 'text-slate-200' : 'text-slate-800'
                    }`}
                >
                  {formatDate(ticket.createdAt)}
                </dd>
              </div>

              <div
                className={`border-t pt-2 ${isDark ? 'border-slate-700' : 'border-slate-100'
                  }`}
              >
                <dt className="text-slate-400">Última Atualização</dt>
                <dd
                  className={`mt-0.5 font-medium ${isDark ? 'text-slate-200' : 'text-slate-800'
                    }`}
                >
                  {formatDate(ticket.updatedAt)}
                </dd>
              </div>
            </dl>
          </div>

          <div
            className={`rounded-2xl border p-5 shadow-sm ${isDark
              ? 'border-slate-700 bg-slate-900'
              : 'border-slate-200 bg-white'
              }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${isDark
                  ? 'bg-blue-950 text-blue-300'
                  : 'bg-blue-50 text-blue-600'
                  }`}
              >
                <Headphones className="h-5 w-5" />
              </div>

              <div className="min-w-0">
                <p
                  className={`text-sm font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'
                    }`}
                >
                  Suporte DTI DETRAN-TO
                </p>

                <p className="text-xs text-slate-500">
                  Horário: 08:00 às 14:00
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de ampliação da imagem */}
      {selectedImage && (
        <div
          className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative max-h-[90dvh] max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              aria-label="Fechar imagem ampliada"
              className="absolute -top-12 right-0 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 hover:text-slate-200"
            >
              <X className="h-6 w-6" />
            </button>

            <img
              src={selectedImage}
              alt="Ampliação da evidência"
              className="max-h-[82dvh] w-auto max-w-full rounded-lg object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}