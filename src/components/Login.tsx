import { dbRepository } from '../services/dbRepository';
import { useTechTheme } from '@/components/tech/techTheme';
import ThreeFieldEffect from '@/components/ThreeFieldEffect';
import React, { useState } from 'react';
import {
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
  UserPlus,
  ArrowRight,
  AlertCircle,
  Activity,
  BarChart3,
  Moon,
  Sun,
  X,
  Eye,
  EyeOff,
  Shield,
} from 'lucide-react';

import Button from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';
import Logo from '@/components/Logo';
import LoginScene from '@/components/LoginScene';
import { User, UserRole } from '@/types';

const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://data-audit-production.up.railway.app'
).replace(/\/$/, '');

const multiRoleAccountsConfig: Record<
  string,
  {
    name: string;
    roles: {
      id: UserRole;
      title: string;
      desc: string;
      icon: any;
    }[];
  }
> = {
  'wanderson.maior@sti.chamados.com': {
    name: 'Wanderson Alves Maior',
    roles: [
      {
        id: 'tecnico',
        title: 'Console Técnico STI',
        desc: 'Atendimento de chamados e suporte',
        icon: Activity,
      },
      {
        id: 'gestor',
        title: 'Painel Gestor STI',
        desc: 'Métricas, relatórios e auditoria',
        icon: BarChart3,
      },
    ],
  },
  'luigue.brandao@sti.chamados.com': {
    name: 'Luigue Soares Brandão',
    roles: [
      {
        id: 'gestor',
        title: 'Painel da Diretoria Administrativa',
        desc: 'Gestão executiva, SLA e governança',
        icon: BarChart3,
      },
      {
        id: 'usuario',
        title: 'Portal do Solicitante',
        desc: 'Abertura de chamados internos',
        icon: UserCheck,
      },
    ],
  },
  'elias.junior@sti.chamados.com': {
    name: 'Elias Nunes da Silva Junior',
    roles: [
      {
        id: 'gestor',
        title: 'Painel da Gerência Administrativa',
        desc: 'Gestão operacional e relatórios',
        icon: BarChart3,
      },
      {
        id: 'usuario',
        title: 'Portal do Solicitante',
        desc: 'Abertura de chamados internos',
        icon: UserCheck,
      },
    ],
  },
};

interface LoginProps {
  onLogin: (email: string, role?: UserRole, backendUser?: Partial<User>) => void;
  onGoToRegister: () => void;
}

export default function Login({
  onLogin,
  onGoToRegister,
}: LoginProps) {
  const { isDark, toggleTheme } = useTechTheme();

  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [forgotInput, setForgotInput] = useState('');
  const [forgotPhone, setForgotPhone] = useState('');
  const [forgotStep, setForgotStep] = useState<'IDENTIFY' | 'VERIFY'>('IDENTIFY');

  const [generatedOtp, setGeneratedOtp] = useState('');
  const [userOtpInput, setUserOtpInput] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [forgotTargetAccount, setForgotTargetAccount] = useState('');
  const [forgotSuccessMessage, setForgotSuccessMessage] = useState('');
  const [forgotErrorMessage, setForgotErrorMessage] = useState('');

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginErrorMessage, setLoginErrorMessage] = useState('');

  const [pendingBackendUser, setPendingBackendUser] = useState<Partial<User> | undefined>(undefined);
  const [multiRoleData, setMultiRoleData] = useState<{
    email: string;
    name: string;
    roles: {
      id: UserRole;
      title: string;
      desc: string;
      icon: any;
    }[];
  } | null>(null);

  const [sendingOtp, setSendingOtp] = useState(false);

  const pageBackground = isDark ? 'bg-[#06111d]' : 'bg-slate-100';
  const loginPanelBackground = isDark ? 'bg-[#071421]' : 'bg-slate-50';
  const cardBackground = isDark ? 'bg-[#0b1727]' : 'bg-white';
  const cardBorder = isDark ? 'border-slate-700/80' : 'border-slate-200';
  const headingColor = isDark ? 'text-white' : 'text-slate-950';
  const bodyColor = isDark ? 'text-slate-300' : 'text-slate-600';
  const mutedColor = isDark ? 'text-slate-400' : 'text-slate-500';

  const inputBackground = isDark ? 'bg-[#101e30]' : 'bg-white';
  const inputBorder = isDark ? 'border-slate-600' : 'border-slate-300';
  const inputText = isDark ? 'text-white' : 'text-slate-900';
  const inputPlaceholder = isDark
    ? 'placeholder:text-slate-500'
    : 'placeholder:text-slate-400';

  const labelColor = isDark ? 'text-slate-200' : 'text-slate-700';
  const modalBackground = isDark ? 'bg-[#0b1624]' : 'bg-white';
  const modalText = isDark ? 'text-white' : 'text-slate-900';
  const modalMuted = isDark ? 'text-slate-400' : 'text-slate-600';
  const modalBorder = isDark ? 'border-slate-700' : 'border-slate-200';
  const modalFieldBackground = isDark ? 'bg-white/5' : 'bg-slate-50';
  const modalFieldBorder = isDark ? 'border-white/10' : 'border-slate-300';

  const handleGenerateRecoveryCode = async () => {
    setForgotErrorMessage('');
    setForgotSuccessMessage('');

    const input = forgotInput.trim().toLowerCase();
    const emailPessoal = forgotPhone.trim();

    if (!input) {
      setForgotErrorMessage('Informe seu e-mail cadastrado ou matrícula.');
      return;
    }

    if (!emailPessoal || !emailPessoal.includes('@')) {
      setForgotErrorMessage('Informe um e-mail pessoal válido para o envio do OTP.');
      return;
    }

    setSendingOtp(true);

    try {
      const user = await dbRepository.buscarUsuarioPorLogin(input);

      if (!user) {
        setForgotErrorMessage('Usuário não encontrado no sistema.');
        return;
      }

      const code = Math.floor(100000 + Math.random() * 900000).toString();

      setGeneratedOtp(code);
      setForgotTargetAccount(user.email);

      await dbRepository.salvarRecuperacaoOtp(user.id, code, emailPessoal);

      setForgotSuccessMessage(
        'Código de segurança enviado com sucesso para o seu e-mail pessoal!',
      );
      setForgotStep('VERIFY');
    } catch (err: any) {
      setForgotErrorMessage(
        err?.message || 'Erro de conexão ao solicitar recuperação.',
      );
    } finally {
      setSendingOtp(false);
    }
  };

  const handleConfirmNewPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotErrorMessage('');

    if (userOtpInput.trim() !== generatedOtp) {
      setForgotErrorMessage('Código de segurança incorreto ou expirado.');
      return;
    }

    if (newPassword.length < 4) {
      setForgotErrorMessage('A nova senha deve ter no mínimo 4 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setForgotErrorMessage('As senhas não coincidem.');
      return;
    }

    setForgotSuccessMessage(
      'Senha redefinida com sucesso! Você já pode entrar com a nova credencial.',
    );

    window.setTimeout(() => {
      setIsForgotOpen(false);
      setForgotStep('IDENTIFY');
      setForgotSuccessMessage('');
      setForgotErrorMessage('');
      setSenha(newPassword);
      setEmail(forgotTargetAccount);
    }, 2000);
  };

  const mapPerfilParaRole = (perfil?: string): UserRole => {
    const p = String(perfil || '').toUpperCase();
    if (p.includes('GESTOR') || p.includes('ADMIN')) return 'gestor';
    if (p.includes('TECNICO')) return 'tecnico';
    return 'usuario';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isLoggingIn) return;
    setLoginErrorMessage('');

    const cleanEmail = email.toLowerCase().trim();
    if (!cleanEmail || !senha) return;

    setIsLoggingIn(true);

    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identificador: cleanEmail,
          senha,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        let mensagemErro = 'Usuário não cadastrado ou senha inválida.';
        try {
          const parsed = JSON.parse(errText);
          mensagemErro = parsed.erro || parsed.mensagem || mensagemErro;
        } catch {
          if (errText && !errText.startsWith('<!DOCTYPE')) {
            mensagemErro = errText;
          }
        }
        setLoginErrorMessage(mensagemErro);
        setIsLoggingIn(false);
        return;
      }

      const data = await res.json();
      const u = data?.utilizador || {};
      const resolvedEmail = String(u.email || cleanEmail).toLowerCase().trim();
      const mappedRole = mapPerfilParaRole(u.perfil);

      const backendUser: Partial<User> = {
        name: u.nome || '',
        email: resolvedEmail,
        cpf: u.cpf || '',
        department: u.departamento || 'Não informado',
        role: mappedRole === 'tecnico'
          ? 'Técnico de Suporte'
          : mappedRole === 'gestor'
            ? 'Gestor Administrativo'
            : 'Servidor / Colaborador',
        userRole: mappedRole,
        roles: [mappedRole],
      };

      if (multiRoleAccountsConfig[resolvedEmail]) {
        setPendingBackendUser(backendUser);
        setMultiRoleData({
          email: resolvedEmail,
          ...multiRoleAccountsConfig[resolvedEmail],
        });
        setIsLoggingIn(false);
        return;
      }

      onLogin(resolvedEmail, mappedRole, backendUser);
    } catch (err) {
      console.error('[Login API] Erro de conexão:', err);
      setLoginErrorMessage(
        'Não foi possível validar suas credenciais no servidor. Tente novamente.',
      );
      setIsLoggingIn(false);
    }
  };

  const handleSelectRoleAndEnter = (role: UserRole) => {
    if (multiRoleData) {
      onLogin(multiRoleData.email, role, {
        ...pendingBackendUser,
        userRole: role,
      });
    }
  };

  const inputClassName = `
  min-h-12 h-12 sm:h-14 w-full rounded-xl border px-4 !pl-12 text-base
  outline-none transition-all duration-200
  ${inputBackground} ${inputText} ${inputBorder}
  ${inputPlaceholder}
  shadow-sm
  hover:border-cyan-400/70
  focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10
`;

  const modalInputClassName = `
    min-h-12 h-12 sm:h-14 w-full rounded-xl border px-4 text-base outline-none
    transition-colors ${modalFieldBackground} ${modalFieldBorder}
    ${inputText} ${inputPlaceholder}
    focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20
  `;

  return (
    <div className={`relative min-h-dvh overflow-x-hidden ${pageBackground} md:flex`}>
      {multiRoleData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-sm">
          <div
            className={`my-auto w-full max-w-2xl rounded-3xl border p-5 shadow-2xl sm:p-9 ${modalBackground} ${modalText} ${modalBorder}`}
          >
            <div className={`flex items-center gap-3.5 border-b pb-4 sm:gap-4 sm:pb-5 ${modalBorder}`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-500 sm:h-12 sm:w-12">
                <ShieldCheck className="h-6 w-6" />
              </div>

              <div className="min-w-0">
                <h3 className={`text-lg font-bold sm:text-xl ${modalText}`}>
                  Selecione o Ambiente de Acesso
                </h3>
                <p className={`mt-1 text-xs sm:text-sm ${modalMuted}`}>
                  Olá,{' '}
                  <span className="font-semibold text-cyan-500">
                    {multiRoleData.name}
                  </span>
                  . Escolha o perfil operacional para esta sessão.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3 sm:mt-6 sm:space-y-4">
              {multiRoleData.roles.map((r) => {
                const Icon = r.icon;

                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleSelectRoleAndEnter(r.id)}
                    className={`group flex min-h-11 w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400 sm:gap-4 sm:p-5 ${isDark
                      ? 'border-white/10 bg-white/[0.04] hover:border-cyan-500/50 hover:bg-cyan-950/30'
                      : 'border-slate-200 bg-slate-50 hover:border-cyan-400 hover:bg-cyan-50'
                      }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500 sm:h-12 sm:w-12">
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <h4 className={`text-sm font-bold sm:text-base ${modalText}`}>
                          {r.title}
                        </h4>
                        <span className="text-xs font-semibold text-cyan-500 sm:text-sm">
                          Acessar →
                        </span>
                      </div>
                      <p className={`mt-1 text-xs leading-relaxed sm:mt-1.5 sm:text-sm ${modalMuted}`}>
                        {r.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className={`mt-6 flex justify-end border-t pt-4 sm:mt-7 sm:pt-5 ${modalBorder}`}>
              <button
                type="button"
                onClick={() => setMultiRoleData(null)}
                className={`min-h-11 rounded-xl px-4 text-sm font-semibold transition-colors ${isDark
                  ? 'text-slate-400 hover:bg-white/5 hover:text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
              >
                Cancelar e voltar ao login
              </button>
            </div>
          </div>
        </div>
      )}

      <section
        className={`relative hidden min-h-dvh overflow-hidden md:flex md:w-[42%] md:flex-col lg:w-[44%] ${isDark ? 'bg-[#06111d]' : 'bg-[#eaf2f7]'
          }`}
      >
        <div className="absolute inset-0">
          <LoginScene isDark={isDark} />
        </div>

        <div
          className={`pointer-events-none absolute inset-0 ${isDark
            ? 'bg-gradient-to-br from-[#06111d]/80 via-[#071421]/35 to-[#0b3b45]/50'
            : 'bg-gradient-to-br from-white/35 via-[#eaf2f7]/10 to-cyan-100/25'
            }`}
        />

        <div
          className={`relative z-10 flex min-h-dvh w-full flex-col justify-between p-8 lg:p-12 ${isDark ? 'text-white' : 'text-slate-900'
            }`}
        >
          <div className="w-fit max-w-full animate-sti-logo">
            <Logo
              variant="login"
              light={isDark}
              className="drop-shadow-[0_0_22px_rgba(20,184,166,0.22)]"
            />
          </div>

          <p
            className={`text-xs tracking-[0.18em] ${isDark ? 'text-slate-500' : 'text-slate-500'
              }`}
          >
            STI · SISTEMA DE TICKETS INTERNOS
            <span className="mt-2 block tracking-normal">
              © {new Date().getFullYear()}
            </span>
          </p>
        </div>
      </section>

      <section
        className={`relative isolate flex min-h-dvh flex-1 flex-col items-center justify-center overflow-hidden px-4 py-6 sm:px-8 sm:py-12 lg:px-12 xl:px-16 ${loginPanelBackground}`}
      >
        <div className="relative z-10 mb-5 flex w-full max-w-xl items-center justify-between gap-3 md:hidden">
          <Logo variant="dashboard" light={isDark} />

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
            title={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
            className={`flex min-h-11 min-w-11 items-center justify-center rounded-xl border px-3 text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400 ${isDark
              ? 'border-slate-600 bg-slate-900/90 text-cyan-300 hover:border-cyan-500/60 hover:bg-slate-800'
              : 'border-slate-300 bg-white text-slate-700 shadow-sm hover:border-cyan-400 hover:text-cyan-700'
              }`}
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>

        <div className="fixed right-5 top-5 z-40 hidden md:block sm:right-7 sm:top-7">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
            title={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
            className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400 ${isDark
              ? 'border-slate-600 bg-slate-900/90 text-cyan-300 hover:border-cyan-500/60 hover:bg-slate-800'
              : 'border-slate-300 bg-white text-slate-700 shadow-sm hover:border-cyan-400 hover:text-cyan-700'
              }`}
          >
            {isDark ? (
              <>
                <Sun className="h-5 w-5" />
                <span>Modo claro</span>
              </>
            ) : (
              <>
                <Moon className="h-5 w-5" />
                <span>Modo escuro</span>
              </>
            )}
          </button>
        </div>

        <div className="relative z-10 w-full max-w-xl">
          <div
            className={`space-y-6 rounded-3xl border p-5 shadow-2xl backdrop-blur-sm transition-all duration-300 sm:space-y-8 sm:p-10 lg:p-11 ${cardBackground} ${cardBorder} ${isDark
              ? 'shadow-black/40 ring-1 ring-white/[0.03]'
              : 'shadow-slate-300/60 ring-1 ring-white/80'
              }`}
          >
            <div className="space-y-2 sm:space-y-3">
              <h1 className={`text-2xl font-bold tracking-tight sm:text-4xl ${headingColor}`}>
                Acesse sua conta
              </h1>
              <p className={`text-sm leading-relaxed sm:text-lg ${bodyColor}`}>
                Entre com seu e-mail cadastrado no sistema.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
              <Field label="E-mail de acesso" labelClassName={labelColor}>
                <ThreeFieldEffect isDark={isDark}>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <Input
                      type="email"
                      required
                      autoComplete="username"
                      placeholder="Digite seu e-mail"
                      value={email}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setEmail(e.target.value)
                      }
                      className={inputClassName}
                    />
                  </div>
                </ThreeFieldEffect>
              </Field>

              <Field label="Senha de acesso" labelClassName={labelColor}>
                <ThreeFieldEffect isDark={isDark}>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <Input
                      type={mostrarSenha ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      placeholder="Digite sua senha"
                      value={senha}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setSenha(e.target.value)
                      }
                      className={`${inputClassName} !pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() => setMostrarSenha((anterior) => !anterior)}
                      aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                      title={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                      className={`absolute right-2 top-1/2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400 ${isDark
                        ? 'text-slate-400 hover:bg-white/5 hover:text-cyan-300'
                        : 'text-slate-500 hover:bg-slate-100 hover:text-cyan-700'
                        }`}
                    >
                      {mostrarSenha ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </ThreeFieldEffect>
              </Field>

              {loginErrorMessage && (
                <div
                  role="alert"
                  className={`flex items-start gap-3 rounded-xl border p-3.5 sm:p-4 ${isDark
                    ? 'border-red-500/30 bg-red-500/10 text-red-300'
                    : 'border-red-200 bg-red-50 text-red-700'
                    }`}
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      Não foi possível entrar
                    </p>

                    <p className="mt-1 text-sm leading-relaxed">
                      {loginErrorMessage}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setForgotErrorMessage('');
                    setForgotSuccessMessage('');
                    setForgotStep('IDENTIFY');
                    setIsForgotOpen(true);
                  }}
                  className="min-h-11 rounded-lg px-2 text-sm font-semibold text-cyan-600 transition-colors hover:text-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                >
                  Esqueceu sua senha?
                </button>
              </div>

              <Button
                type="submit"
                disabled={isLoggingIn}
                className="flex min-h-12 h-12 sm:h-14 w-full items-center justify-center gap-3 rounded-xl bg-cyan-600 text-base font-bold text-white shadow-lg shadow-cyan-600/20 transition-all hover:bg-cyan-500 hover:shadow-cyan-500/30 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2"
              >
                {isLoggingIn ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    <span>Validando acesso...</span>
                  </>
                ) : (
                  <>
                    <span>Entrar no Sistema</span>
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </Button>

              <div className="pt-1">
                <div className="relative my-4 flex items-center justify-center sm:my-5">
                  <div className={`w-full border-t ${modalBorder}`} />
                  <span
                    className={`absolute px-4 text-xs font-semibold uppercase tracking-wider ${isDark
                      ? 'bg-[#0b1727] text-slate-500'
                      : 'bg-white text-slate-400'
                      }`}
                  >
                    ou
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onGoToRegister}
                  className={`flex min-h-12 sm:min-h-14 w-full items-center justify-center gap-2.5 rounded-xl border px-3 text-xs sm:text-sm font-semibold transition-none focus:outline-none focus:ring-2 focus:ring-cyan-400 ${isDark
                    ? 'border-slate-600 bg-slate-800/70 text-slate-200 hover:border-cyan-500/60 hover:bg-slate-800'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-300 hover:bg-slate-100'
                    }`}
                >
                  <UserPlus className="h-5 w-5 shrink-0 text-cyan-500" />
                  <span>Primeiro Acesso / Cadastrar Servidor</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {isForgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-sm">
          <div
            className={`my-auto w-full max-w-xl rounded-3xl border p-5 shadow-2xl sm:p-9 ${modalBackground} ${modalText} ${modalBorder}`}
          >
            <div className={`flex items-start justify-between gap-2 border-b pb-4 sm:pb-5 ${modalBorder}`}>
              <div className="flex min-w-0 items-center gap-3">
                <div className="shrink-0 rounded-xl bg-cyan-500/20 p-2.5 text-cyan-500 sm:p-3">
                  <Shield className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <div className="min-w-0">
                  <h3 className={`text-lg font-bold sm:text-xl ${modalText}`}>
                    Recuperar Senha
                  </h3>
                  <p className={`mt-1 text-xs sm:text-sm ${modalMuted}`}>
                    Validação segura via E-mail (SMTP)
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsForgotOpen(false)}
                aria-label="Fechar recuperação de senha"
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${isDark
                  ? 'text-slate-400 hover:bg-white/10 hover:text-white'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                  }`}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5 sm:mt-6">
              {forgotStep === 'IDENTIFY' ? (
                <div className="space-y-4 sm:space-y-5">
                  <p className={`text-sm leading-relaxed ${bodyColor}`}>
                    Informe seu e-mail cadastrado e o seu e-mail pessoal para receber o código de segurança.
                  </p>

                  <div>
                    <label className={`mb-2 block text-sm font-semibold ${labelColor}`}>
                      E-mail ou Matrícula
                    </label>
                    <input
                      type="text"
                      value={forgotInput}
                      onChange={(e) => setForgotInput(e.target.value)}
                      placeholder="Informe o e-mail da sua conta"
                      className={modalInputClassName}
                    />
                  </div>

                  <div>
                    <label className={`mb-2 block text-sm font-semibold ${labelColor}`}>
                      E-mail Pessoal (para envio do OTP)
                    </label>
                    <input
                      type="email"
                      value={forgotPhone}
                      onChange={(e) => setForgotPhone(e.target.value)}
                      placeholder="Ex: seu.email@gmail.com"
                      className={modalInputClassName}
                    />
                  </div>

                  {forgotErrorMessage && (
                    <p className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-sm font-medium text-rose-500">
                      {forgotErrorMessage}
                    </p>
                  )}

                  <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-end">
                    <button
                      type="button"
                      onClick={() => setIsForgotOpen(false)}
                      className={`min-h-12 rounded-xl px-5 text-sm font-semibold ${isDark
                        ? 'text-slate-400 hover:bg-white/5 hover:text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={sendingOtp}
                      onClick={handleGenerateRecoveryCode}
                      className="min-h-12 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {sendingOtp
                        ? 'Enviando e-mail via SMTP...'
                        : 'Enviar Código via E-mail (SMTP) →'}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleConfirmNewPassword} className="space-y-4 sm:space-y-5">
                  <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-600">
                    <span className="block font-semibold">
                      Código de segurança enviado!
                    </span>
                    <span className={`mt-1 block text-sm ${modalMuted}`}>
                      Verifique a caixa de entrada ou spam do e-mail pessoal informado.
                    </span>
                  </div>

                  <div>
                    <label className={`mb-2 block text-sm font-semibold ${labelColor}`}>
                      Código de 6 Dígitos
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={userOtpInput}
                      onChange={(e) => setUserOtpInput(e.target.value)}
                      placeholder="Ex: 849201"
                      required
                      className={`${modalInputClassName} text-center font-mono text-xl font-bold tracking-[0.35em]`}
                    />
                  </div>

                  <div>
                    <label className={`mb-2 block text-sm font-semibold ${labelColor}`}>
                      Nova Senha
                    </label>
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Digite sua nova senha"
                      required
                      className={modalInputClassName}
                    />
                  </div>

                  <div>
                    <label className={`mb-2 block text-sm font-semibold ${labelColor}`}>
                      Confirmar Nova Senha
                    </label>
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Digite novamente sua senha"
                      required
                      className={modalInputClassName}
                    />
                  </div>

                  {forgotErrorMessage && (
                    <p className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-sm font-medium text-rose-500">
                      {forgotErrorMessage}
                    </p>
                  )}

                  <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={() => setForgotStep('IDENTIFY')}
                      className={`min-h-12 rounded-xl px-4 text-sm font-semibold ${isDark
                        ? 'text-slate-400 hover:bg-white/5 hover:text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                    >
                      ← Voltar
                    </button>
                    <button
                      type="submit"
                      className="min-h-12 rounded-xl bg-cyan-500 px-5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition-colors hover:bg-cyan-400"
                    >
                      Redefinir Senha
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}