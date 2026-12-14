import { AuditCompliancePanel } from './components/tech/AuditCompliancePanel';

import GestorAuditTable from '@/components/gestor/GestorAuditTable';
import AccessibilityPanel from '@/components/AccessibilityPanel';
import NotificationCenter from '@/components/NotificationCenter';
import {
  assinarEventosChamados,
  atualizarChamado,
  criarChamado,
  criarFeedback,
  enviarMensagemChamado,
  listarChamados,
  listarMensagensChamado,
  uploadImagemChamado,
} from '@/services/chamadoService';
import { registrarAuditoria } from './services/auditService';
import GestorSidebar, { GestorPage, GestorPageContainer } from '@/components/gestor/GestorSidebar';
import GestorDashboard from '@/components/gestor/GestorDashboard';
import { useCallback, useEffect, useRef, useState } from 'react';
import GestorEquipe from '@/components/gestor/GestorEquipe';
import Sidebar, { Page, PageContainer } from '@/components/Sidebar';
import Login from '@/components/Login';
import Register from '@/components/Register';
import Dashboard from '@/components/Dashboard';
import OpenTicket from '@/components/OpenTicket';
import MyTickets from '@/components/MyTickets';
import TicketDetail from '@/components/TicketDetail';
import GestorFeedbacks from '@/components/gestor/GestorFeedbacks';
import FeedbackCenter from '@/components/FeedbackCenter';
import Profile from '@/components/Profile';
import TechSidebar, { TechPage, TechPageContainer } from '@/components/tech/TechSidebar';
import TechDashboard from '@/components/tech/TechDashboard';
import TechTickets from '@/components/tech/TechTickets';
import TechMyAttendance from '@/components/tech/TechMyAttendance';
import TechTicketDetail from '@/components/tech/TechTicketDetail';
import GestorRelatorios from '@/components/gestor/GestorRelatorios';
import { mockTickets, currentUser, mockTechnicians } from '@/data';
import { Ticket, UserRole, TicketStatus, User, MessageAttachment } from '@/types';

type UserView = { page: Page } | { page: 'ticket-detail'; ticketId: string };
type TechView = { page: TechPage } | { page: 'tech-ticket-detail'; ticketId: string };
type AuthScreen = 'login' | 'register';

const TECH_DEFAULT_PASSWORD = '.\\ati@!#$%2020';

function shouldStartSidebarHidden(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < 1024;
}

const knownAccounts: Record<string, { role: UserRole; user: User; defaultPassword?: string; requireStrictPassword?: boolean }> = {
  'servidor@sti.chamados.com': {
    role: 'usuario',
    user: {
      ...currentUser,
      role: 'Servidor / Colaborador',
      department: 'Não informado',
    },
    requireStrictPassword: false
  },
  'carlos.daniel@sti.chamados.com': {
    role: 'tecnico',
    user: {
      name: 'Carlos Daniel Santos',
      email: 'carlos.daniel@sti.chamados.com',
      department: 'Suporte Técnico STI',
      role: 'Técnico de Suporte',
      phone: '(63) 98400-2020',
      userRole: 'tecnico',
      roles: ['tecnico'],
    },
    defaultPassword: TECH_DEFAULT_PASSWORD,
    requireStrictPassword: true
  },
  'joao.pedro@sti.chamados.com': {
    role: 'tecnico',
    user: {
      name: 'João Pedro Moreira',
      email: 'joao.pedro@sti.chamados.com',
      department: 'Suporte Técnico STI',
      role: 'Técnico de Suporte',
      phone: '(63) 98400-2021',
      userRole: 'tecnico',
      roles: ['tecnico'],
    },
    defaultPassword: TECH_DEFAULT_PASSWORD,
    requireStrictPassword: true
  },
  'guilherme.ferreira@sti.chamados.com': {
    role: 'tecnico',
    user: {
      name: 'Guilherme Ferreira',
      email: 'guilherme.ferreira@sti.chamados.com',
      department: 'Suporte Técnico STI',
      role: 'Técnico de Suporte',
      phone: '(63) 98400-2022',
      userRole: 'tecnico',
      roles: ['tecnico'],
    },
    defaultPassword: TECH_DEFAULT_PASSWORD,
    requireStrictPassword: true
  },
  'wanderson.maior@sti.chamados.com': {
    role: 'tecnico',
    user: {
      name: 'Wanderson Alves',
      email: 'wanderson.maior@sti.chamados.com',
      department: 'Infraestrutura & Gestão TI',
      role: 'Técnico / Gestor de TI',
      phone: '(63) 98400-1001',
      userRole: 'tecnico',
      roles: ['tecnico', 'gestor'],
    },
    defaultPassword: TECH_DEFAULT_PASSWORD,
    requireStrictPassword: true
  },
  'luigue.brandao@sti.chamados.com': {
    role: 'gestor',
    user: {
      name: 'Luigue Soares Brandão',
      email: 'luigue.brandao@sti.chamados.com',
      department: 'Diretoria Administrativa',
      role: 'Diretor Administrativo',
      phone: '(63) 98400-3001',
      userRole: 'gestor',
      roles: ['gestor', 'usuario'],
    },
    requireStrictPassword: false
  },
  'elias.junior@sti.chamados.com': {
    role: 'gestor',
    user: {
      name: 'Elias Nunes da Silva Junior',
      email: 'elias.junior@sti.chamados.com',
      department: 'Gerência Administrativa',
      role: 'Gerente Administrativo',
      phone: '(63) 98400-3002',
      userRole: 'gestor',
      roles: ['gestor', 'usuario'],
    },
    requireStrictPassword: false
  }
};

function detectRoleFromEmail(email: string, backendUser?: Partial<User>): { role: UserRole; user: User } {
  const normalizedEmail = email.toLowerCase().trim();
  const account = knownAccounts[normalizedEmail];

  if (account) {
    return {
      role: account.role,
      user: {
        ...account.user,
        ...(backendUser || {}),
        name: backendUser?.name || account.user.name,
        email: normalizedEmail,
        department: backendUser?.department || account.user.department,
        role: backendUser?.role || account.user.role,
        roles: account.user.roles,
      },
    };
  }

  try {
    const customUsers = JSON.parse(
      localStorage.getItem('sti_registered_users') || '[]'
    );

    const found = customUsers.find(
      (u: any) => u.email?.toLowerCase().trim() === normalizedEmail
    );

    const savedProfile = JSON.parse(
      localStorage.getItem(`sti_profile_${normalizedEmail}`) || 'null'
    );

    const mergedDepartment =
      backendUser?.department ||
      savedProfile?.department ||
      found?.department ||
      found?.departamento ||
      'Não informado';

    const mergedRoleCargo =
      backendUser?.role ||
      savedProfile?.role ||
      found?.role ||
      'Servidor / Colaborador';

    const userData: User = {
      ...currentUser,
      ...(found || {}),
      ...(savedProfile || {}),
      ...(backendUser || {}),
      name:
        backendUser?.name ||
        savedProfile?.name ||
        found?.name ||
        found?.nome ||
        normalizedEmail.split('@')[0],
      email: normalizedEmail,
      cpf:
        backendUser?.cpf ||
        savedProfile?.cpf ||
        found?.cpf ||
        '',
      department: mergedDepartment,
      role: mergedRoleCargo,
      phone:
        backendUser?.phone ||
        savedProfile?.phone ||
        found?.phone ||
        found?.telefoneWhatsapp ||
        '',
      userRole: 'usuario' as UserRole,
      roles: ['usuario'] as UserRole[],
    };

    return {
      role: 'usuario',
      user: userData,
    };
  } catch (err) {
    console.error('[STI] Erro ao recuperar dados do usuário:', err);
  }

  return {
    role: 'usuario',
    user: {
      ...currentUser,
      ...(backendUser || {}),
      name: backendUser?.name || normalizedEmail.split('@')[0],
      email: normalizedEmail,
      cpf: backendUser?.cpf || '',
      department: backendUser?.department || 'Não informado',
      role: backendUser?.role || 'Servidor / Colaborador',
      phone: backendUser?.phone || '',
      userRole: 'usuario',
      roles: ['usuario'],
    },
  };
}

function getThemeBackground() {
  const isDark =
    document.documentElement.dataset.theme === 'dark' ||
    document.documentElement.classList.contains('dark');

  return isDark
    ? 'bg-[#070e17] text-slate-100'
    : 'bg-slate-50 text-slate-900';
}

function isTecnicoEmail(email?: string): boolean {
  if (!email) return false;
  const normalized = email.toLowerCase();
  return (
    normalized.includes('tecnico') ||
    normalized.includes('carlos') ||
    normalized.includes('joao') ||
    normalized.includes('guilherme') ||
    normalized.includes('wanderson')
  );
}

function mapChamadoApiToTicket(chamado: any, existing?: Ticket): Ticket {
  const statusRecebido = String(chamado.status || '').toLowerCase();

  const status: TicketStatus =
    statusRecebido === 'em_andamento' ||
      statusRecebido === 'em andamento'
      ? 'em_andamento'
      : statusRecebido === 'resolvido'
        ? 'resolvido'
        : statusRecebido === 'fechado'
          ? 'fechado'
          : statusRecebido === 'aguardando'
            ? 'aguardando'
            : 'aberto';

  const prioridadeRecebida = String(chamado.prioridade || '').toLowerCase();

  const priority: Ticket['priority'] =
    prioridadeRecebida === 'alta'
      ? 'alta'
      : prioridadeRecebida === 'baixa'
        ? 'baixa'
        : 'media';

  const criadoEm =
    chamado.criado_em ||
    chamado.criadoEm ||
    existing?.createdAt ||
    new Date().toISOString();

  const atualizadoEm =
    chamado.atualizado_em ||
    chamado.atualizadoEm ||
    criadoEm;

  const emailSolicitante =
    chamado.solicitante_email ||
    chamado.solicitanteEmail ||
    existing?.requesterEmail ||
    '';

  const categoria = chamado.categoria || existing?.category || 'Geral';

  return {
    id: String(chamado.id),
    protocol: chamado.protocolo || existing?.protocol || `STI-${chamado.id}`,
    title: chamado.titulo || existing?.title || 'Sem título',
    description: chamado.descricao || existing?.description || '',
    category: categoria,
    status,
    priority,
    createdAt: criadoEm,
    updatedAt: atualizadoEm,
    updates: existing?.updates || [],
    requesterName:
      chamado.solicitanteNome ||
      existing?.requesterName ||
      emailSolicitante ||
      'Não informado',
    requesterEmail: emailSolicitante,
    requesterDepartment:
      chamado.solicitanteDepartamento ||
      chamado.solicitante_departamento ||
      existing?.requesterDepartment ||
      'Não informado',
    requesterLocation: existing?.requesterLocation || 'A definir',
    requesterContact: existing?.requesterContact || emailSolicitante || '',
    equipmentOrSystem: categoria || 'A identificar',
    approximateDate: String(criadoEm).slice(0, 10),
    impact: existing?.impact || 'Não informado',
    errorMessage: existing?.errorMessage || 'Nenhuma',
    attachments: existing?.attachments || [],
    assignee:
      chamado.responsavel ||
      chamado.tecnico_atribuido_email ||
      existing?.assignee ||
      null,
    attendanceStartedAt: existing?.attendanceStartedAt || null,
    solution: chamado.solucao || existing?.solution || null,
    internalNotes: existing?.internalNotes || [],
  };
}

export default function App() {
  const [authScreen, setAuthScreen] = useState<AuthScreen>('login');
  const [sidebarHidden, setSidebarHidden] = useState<boolean>(() =>
    shouldStartSidebarHidden(),
  );

  const [authed, setAuthed] = useState(() => {
    return sessionStorage.getItem('sti_authed') === 'true';
  });

  const [activeUser, setActiveUser] = useState<User>(() => {
    const savedUser = sessionStorage.getItem('sti_activeUser');

    if (savedUser) {
      try {
        return JSON.parse(savedUser) as User;
      } catch {
        sessionStorage.removeItem('sti_activeUser');
      }
    }

    return currentUser;
  });

  const [role, setRole] = useState<UserRole>(() => {
    const savedRole = sessionStorage.getItem('sti_role');

    if (
      savedRole === 'usuario' ||
      savedRole === 'tecnico' ||
      savedRole === 'gestor'
    ) {
      return savedRole;
    }

    return 'usuario';
  });

  const [userView, setUserView] = useState<UserView>(() => {
    const savedView = sessionStorage.getItem('sti_userView');

    if (savedView) {
      try {
        return JSON.parse(savedView) as UserView;
      } catch {
        sessionStorage.removeItem('sti_userView');
      }
    }

    return { page: 'inicio' };
  });

  const [techView, setTechView] = useState<TechView>(() => {
    const savedView = sessionStorage.getItem('sti_techView');

    if (savedView) {
      try {
        return JSON.parse(savedView) as TechView;
      } catch {
        sessionStorage.removeItem('sti_techView');
      }
    }

    return { page: 'tech-inicio' };
  });

  const [techInitialStatus, setTechInitialStatus] =
    useState<TicketStatus | 'todos'>('todos');

  const [gestorView, setGestorView] = useState<GestorPage>(() => {
    const savedView = sessionStorage.getItem('sti_gestorView');

    const validPages: GestorPage[] = [
      'gestor-dashboard',
      'gestor-equipe',
      'gestor-auditoria',
      'gestor-relatorios',
      'gestor-feedbacks',
      'gestor-perfil',
    ];

    if (savedView && validPages.includes(savedView as GestorPage)) {
      return savedView as GestorPage;
    }

    return 'gestor-dashboard';
  });

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [selectedReportType, setSelectedReportType] = useState<'SEMANAL' | 'MENSAL' | 'PATRIMONIO' | 'MEMORANDO'>('SEMANAL');

  useEffect(() => {
    if (authed) {
      sessionStorage.setItem('sti_authed', 'true');
      sessionStorage.setItem('sti_activeUser', JSON.stringify(activeUser));
      sessionStorage.setItem('sti_role', role);
      sessionStorage.setItem('sti_userView', JSON.stringify(userView));
      sessionStorage.setItem('sti_techView', JSON.stringify(techView));
      sessionStorage.setItem('sti_gestorView', gestorView);
    }
  }, [authed, activeUser, role, userView, techView, gestorView]);

  const handleLogin = (email: string, selectedRole?: UserRole, backendUser?: Partial<User>) => {
    const account = detectRoleFromEmail(email, backendUser);
    const nextRole = selectedRole ?? account.role;

    const userWithRole: User = {
      ...account.user,
      userRole: nextRole,
      roles: account.user.roles?.length
        ? account.user.roles
        : [nextRole],
    };

    setActiveUser(userWithRole);
    setRole(nextRole);
    setAuthed(true);
    setSidebarHidden(shouldStartSidebarHidden());

    if (nextRole === 'usuario') {
      setUserView({ page: 'inicio' });
    } else if (nextRole === 'tecnico') {
      setTechView({ page: 'tech-inicio' });
    } else if (nextRole === 'gestor') {
      setGestorView('gestor-dashboard');
    }
  };

  const handleTechFilterSelect = (status: TicketStatus) => {
    setTechInitialStatus(status);
    setTechView({ page: 'tech-chamados' });
  };

  const handleSwitchRole = (newRole: UserRole) => {
    setRole(newRole);
    setActiveUser((prev) => ({ ...prev, userRole: newRole }));
    if (shouldStartSidebarHidden()) {
      setSidebarHidden(true);
    }
    if (newRole === 'usuario') setUserView({ page: 'inicio' });
    if (newRole === 'tecnico') setTechView({ page: 'tech-inicio' });
    if (newRole === 'gestor') setGestorView('gestor-dashboard');
  };

  const [tickets, setTickets] = useState<Ticket[]>(mockTickets);

  const notificationSyncQueueRef = useRef<Promise<void>>(Promise.resolve());

  const notificationSyncRef = useRef<{
    scope: string;
    initialized: boolean;
    snapshots: Map<string, Ticket>;
  }>({
    scope: '',
    initialized: false,
    snapshots: new Map(),
  });

  const sincronizarChamados = useCallback(() => {
    const syncTask = notificationSyncQueueRef.current.then(async () => {
      const chamados = await listarChamados(role, activeUser?.email);
    const scope = `${role}:${(activeUser?.email || '').trim().toLowerCase()}`;
    const previousSync = notificationSyncRef.current;
    const sameScope = previousSync.scope === scope;
    const previousSnapshots = sameScope
      ? previousSync.snapshots
      : new Map<string, Ticket>();

    const currentTickets = chamados.map((chamado: any) =>
      mapChamadoApiToTicket(
        chamado,
        previousSnapshots.get(String(chamado.id))
      )
    );

    if (sameScope && previousSync.initialized) {
      const statusLabel = (status: TicketStatus) => ({
        aberto: 'Aberto',
        em_andamento: 'Em andamento',
        aguardando: 'Aguardando',
        resolvido: 'Resolvido',
        fechado: 'Fechado',
      })[status];

      currentTickets.forEach((ticket) => {
        const previous = previousSnapshots.get(ticket.id);

        if (!previous) {
          window.dispatchEvent(
            new CustomEvent('sti:accessible-notification', {
              detail: {
                id: `novo-${scope}-${ticket.id}`,
                title: role === 'tecnico'
                  ? 'Novo chamado disponível'
                  : role === 'gestor'
                    ? 'Novo chamado registrado'
                    : 'Chamado registrado',
                message: `${ticket.protocol}: ${ticket.title}`,
                recipientEmail: activeUser?.email,
                createdAt: new Date().toISOString(),
              },
            })
          );
          return;
        }

        const changes: string[] = [];

        if (previous.status !== ticket.status) {
          changes.push(
            `Status alterado de ${statusLabel(previous.status)} para ${statusLabel(ticket.status)}.`
          );
        }

        const previousAssignee = String(previous.assignee || '').trim().toLowerCase();
        const currentAssignee = String(ticket.assignee || '').trim().toLowerCase();

        if (previousAssignee !== currentAssignee) {
          changes.push('O responsável pelo chamado foi atualizado.');
        }

        if (changes.length > 0) {
          window.dispatchEvent(
            new CustomEvent('sti:accessible-notification', {
              detail: {
                id: `atualizacao-${scope}-${ticket.id}-${ticket.updatedAt}`,
                title: 'Atualização de chamado',
                message: `${ticket.protocol}: ${ticket.title}. ${changes.join(' ')}`,
                recipientEmail: activeUser?.email,
                createdAt: new Date().toISOString(),
              },
            })
          );
        }
      });
    }

    notificationSyncRef.current = {
      scope,
      initialized: true,
      snapshots: new Map(
        currentTickets.map((ticket) => [ticket.id, ticket])
      ),
    };

    setTickets((prev) => {
      const prevMap = new Map(prev.map((ticket) => [ticket.id, ticket]));

      return chamados.map((chamado: any) =>
        mapChamadoApiToTicket(
          chamado,
          prevMap.get(String(chamado.id))
        )
      );
      });
    });

    notificationSyncQueueRef.current = syncTask.catch(() => {});
    return syncTask;
  }, [role, activeUser?.email]);
  const carregarMensagensDoChamado = useCallback(async (chamadoId: string) => {
    try {
      const mensagens = await listarMensagensChamado(chamadoId);
      const updatesList: Ticket['updates'] = [];
      const notesList: Ticket['internalNotes'] = [];
      const attachmentsList: string[] = [];

      mensagens.forEach((m) => {
        if (m.imagem_url) {
          attachmentsList.push(m.imagem_url);
        }

        const textoMsg = m.mensagem || '';
        if (textoMsg.startsWith('[NOTA_INTERNA] ')) {
          notesList.push({
            id: String(m.id),
            authorName: m.remetente_email || 'Técnico',
            message: textoMsg.replace('[NOTA_INTERNA] ', ''),
            createdAt: m.criado_em,
          });
          return;
        }

        updatesList.push({
          id: String(m.id),
          author: isTecnicoEmail(m.remetente_email)
            ? ('tecnico' as const)
            : ('usuario' as const),
          authorName: m.remetente_email || 'Usuário',
          message: textoMsg || (m.imagem_url ? 'Enviou uma imagem' : ''),
          createdAt: m.criado_em,
          attachments: m.imagem_url
            ? [
              {
                name: m.imagem_url.split('/').pop() || 'imagem',
                type: 'image/*',
                size: 0,
                url: m.imagem_url,
              } as any,
            ]
            : [],
        });
      });

      setTickets((prev) =>
        prev.map((t) =>
          t.id === chamadoId
            ? {
              ...t,
              updates: updatesList,
              internalNotes: notesList,
              attachments: Array.from(new Set([...t.attachments, ...attachmentsList])),
            }
            : t
        )
      );
    } catch {
      // Mantém estado atual caso não haja mensagens ou ocorra falha momentânea
    }
  }, []);

  const activeDetailTicketId =
    role === 'usuario' && userView.page === 'ticket-detail'
      ? userView.ticketId
      : role === 'tecnico' && techView.page === 'tech-ticket-detail'
        ? techView.ticketId
        : null;

  useEffect(() => {
    if (activeDetailTicketId) {
      void carregarMensagensDoChamado(activeDetailTicketId);
    }
  }, [activeDetailTicketId, carregarMensagensDoChamado]);

  useEffect(() => {
    if (!authed) return;

    let ativo = true;

    const executarSync = async () => {
      try {
        if (!ativo) return;
        await sincronizarChamados();
      } catch (error) {
        console.error(
          '[STI] Não foi possível carregar os chamados do backend:',
          error
        );
      }
    };

    void executarSync();

    const cancelarSse = assinarEventosChamados((tipo, data) => {
      if (!ativo) return;
      if (tipo === 'chamado-criado' || tipo === 'chamado-atualizado') {
        void sincronizarChamados();
      } else if (tipo === 'mensagem-criada') {
        const alvoId = data?.chamado_id ? String(data.chamado_id) : activeDetailTicketId;
        if (alvoId) {
          void carregarMensagensDoChamado(alvoId);
        }
      }
    });

    return () => {
      ativo = false;
      cancelarSse();
    };
  }, [authed, sincronizarChamados, carregarMensagensDoChamado, activeDetailTicketId]);

  const handleSaveProfile = (updatedUser: User) => {
    const previousUser = activeUser;

    const normalizedUser: User = {
      ...previousUser,
      ...updatedUser,
      email: previousUser.email,
      userRole: previousUser.userRole,
      roles: previousUser.roles,
    };

    setActiveUser(normalizedUser);

    try {
      const registeredUsers = JSON.parse(
        localStorage.getItem('sti_registered_users') || '[]'
      );

      const index = registeredUsers.findIndex(
        (user: User) =>
          user.email?.toLowerCase() === normalizedUser.email.toLowerCase()
      );

      if (index >= 0) {
        registeredUsers[index] = {
          ...registeredUsers[index],
          name: normalizedUser.name,
          department: normalizedUser.department,
          phone: normalizedUser.phone,
          cpf: normalizedUser.cpf,
        };

        localStorage.setItem(
          'sti_registered_users',
          JSON.stringify(registeredUsers)
        );
      }

      localStorage.setItem(
        `sti_profile_${normalizedUser.email.toLowerCase()}`,
        JSON.stringify(normalizedUser)
      );
    } catch (error) {
      console.error('[Perfil STI] Erro ao salvar perfil:', error);
    }

    registrarAuditoria({
      entidade: 'USUARIO',
      idEntidade: normalizedUser.email,
      tipoOperacao: 'ATUALIZACAO_PERFIL',
      autor: previousUser.email || 'usuario@sti.chamados.com',
      estadoAnterior: {
        nome: previousUser.name,
        telefone: previousUser.phone,
        departamento: previousUser.department,
      },
      estadoAtual: {
        nome: normalizedUser.name,
        telefone: normalizedUser.phone,
        departamento: normalizedUser.department,
      },
      metadados: { origem: 'Perfil do usuário' },
    }).catch((error) =>
      console.error('[Auditoria] Falha ao registrar atualização:', error)
    );
  };

  const handleLogout = () => {
    sessionStorage.removeItem('sti_authed');
    sessionStorage.removeItem('sti_activeUser');
    sessionStorage.removeItem('sti_role');
    sessionStorage.removeItem('sti_userView');
    sessionStorage.removeItem('sti_techView');
    sessionStorage.removeItem('sti_gestorView');

    if (activeUser?.email) {
      registrarAuditoria({
        entidade: 'AUTENTICACAO',
        idEntidade: activeUser.email,
        tipoOperacao: 'LOGOUT',
        autor: activeUser.email,
        estadoAnterior: { role, nome: activeUser.name },
        metadados: { motivo: 'Logout manual pelo usuário' }
      }).catch(err =>
        console.error('[Auditoria] Falha silenciosa no logout:', err)
      );
    }

    setAuthed(false);
    setAuthScreen('login');
    setRole('usuario');
    setUserView({ page: 'inicio' });
    setTechView({ page: 'tech-inicio' });
    setGestorView('gestor-dashboard');
    setActiveUser(currentUser);
  };

  const handleSubmitTicket = async (data: {
    title: string;
    category: string;
    description: string;
    urgency: string;
    startDate: string;
    blocking: string;
    attachments: string[];
    files?: File[];
  }): Promise<{ protocolo: string }> => {
    const generatedProtocol =
      'STI-' +
      new Date().getFullYear() +
      '-' +
      Math.floor(10000 + Math.random() * 90000);

    const chamadoSalvo = await criarChamado({
      protocolo: generatedProtocol,
      titulo: data.title.trim(),
      descricao: data.description.trim(),
      categoria: data.category,
      prioridade: data.urgency,
      solicitanteNome: activeUser.name,
      solicitanteEmail: activeUser.email,
      solicitanteDepartamento: activeUser.department,
    });

    const uploadedUrls: string[] = [];
    if (data.files && data.files.length > 0) {
      for (const file of data.files) {
        const url = await uploadImagemChamado(file);
        uploadedUrls.push(url);
        await enviarMensagemChamado(chamadoSalvo.id, {
          remetenteEmail: activeUser.email,
          mensagem: `Anexo enviado na abertura: ${file.name}`,
          imagemUrl: url,
        }).catch(() => { });
      }
    }

    const now = new Date().toISOString();

    const newTicket: Ticket = {
      id: String(chamadoSalvo.id),
      protocol: chamadoSalvo.protocolo || generatedProtocol,
      title: chamadoSalvo.titulo,
      description: chamadoSalvo.descricao,
      category: chamadoSalvo.categoria || data.category,
      status: 'aberto',
      priority: (chamadoSalvo.prioridade || data.urgency) as Ticket['priority'],
      createdAt: chamadoSalvo.criadoEm || chamadoSalvo.criado_em || now,
      updatedAt: chamadoSalvo.atualizadoEm || chamadoSalvo.atualizado_em || now,
      updates: [],
      requesterName: chamadoSalvo.solicitanteNome || activeUser.name,
      requesterEmail:
        chamadoSalvo.solicitanteEmail ||
        chamadoSalvo.solicitante_email ||
        activeUser.email,
      requesterDepartment:
        chamadoSalvo.solicitanteDepartamento ||
        activeUser.department,
      requesterLocation: 'A definir',
      requesterContact: activeUser.phone,
      equipmentOrSystem: categoriaOrFallback(chamadoSalvo.categoria || data.category),
      approximateDate: data.startDate || now.slice(0, 10),
      impact:
        data.blocking === 'sim'
          ? 'Alto — não consigo trabalhar'
          : 'Médio — dá para contornar',
      errorMessage: 'Nenhuma',
      attachments: uploadedUrls.length > 0 ? uploadedUrls : data.attachments || [],
      assignee: null,
      attendanceStartedAt: null,
      solution: null,
      internalNotes: [],
    };

    setTickets((prev) => [newTicket, ...prev]);

    registrarAuditoria({
      entidade: 'CHAMADO',
      tipoOperacao: 'CRIACAO',
      idEntidade: String(chamadoSalvo.id),
      autor:
        activeUser.email ||
        'solicitante@sti.chamados.com',
      estadoAtual: {
        assunto: chamadoSalvo.titulo,
        categoria: chamadoSalvo.categoria || data.category,
        prioridade: chamadoSalvo.prioridade || data.urgency,
        status: chamadoSalvo.status || 'ABERTO',
        setor:
          chamadoSalvo.solicitanteDepartamento || 'Geral',
      },
      metadados: {
        origem: 'Abertura de Chamado STI',
        protocolo: chamadoSalvo.protocolo || generatedProtocol,
      },
    }).catch((error) => {
      console.error(
        '[Auditoria] Falha ao registrar criação do chamado:',
        error
      );
    });

    return {
      protocolo: chamadoSalvo.protocolo || generatedProtocol,
    };
  };

  function categoriaOrFallback(cat: string): string {
    return cat || 'A identificar';
  }

  const handleUserReply = async (
    id: string,
    message: string,
    replyToId?: string,
    files: File[] = []
  ) => {
    const now = new Date().toISOString();
    let imagemUrl: string | null = null;

    try {
      if (files.length > 0) {
        imagemUrl = await uploadImagemChamado(files[0]);
      }

      const salva = await enviarMensagemChamado(id, {
        remetenteEmail: activeUser.email,
        mensagem: message,
        imagemUrl,
      });

      setTickets((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
              ...t,
              updatedAt: salva.criado_em || now,
              status: 'em_andamento',
              attachments: imagemUrl ? [...t.attachments, imagemUrl] : t.attachments,
              updates: [
                ...t.updates,
                {
                  id: String(salva.id || Date.now()),
                  author: 'usuario' as const,
                  authorName: activeUser.name,
                  message,
                  createdAt: salva.criado_em || now,
                  replyToId,
                  attachments: imagemUrl
                    ? [
                      {
                        name: imagemUrl.split('/').pop() || 'imagem',
                        type: 'image/*',
                        size: 0,
                        url: imagemUrl,
                      } as any,
                    ]
                    : [],
                },
              ],
            }
            : t
        )
      );

      registrarAuditoria({
        entidade: 'CHAMADO',
        idEntidade: id,
        tipoOperacao: 'MENSAGEM_USUARIO',
        autor: activeUser?.email || 'solicitante@sti.chamados.com',
        estadoAtual: { mensagem: message, imagemUrl },
        metadados: { origem: 'Chat do Chamado - Solicitante' }
      }).catch(err => console.error('[Auditoria] Falha ao registrar mensagem do usuário:', err));
    } catch (err) {
      console.error('[STI] Erro ao enviar mensagem do usuário:', err);
      window.alert('Não foi possível enviar a mensagem para o servidor.');
    }
  };

  const handleAssume = async (id: string) => {
    const now = new Date().toISOString();

    try {
      await atualizarChamado(Number(id), {
        responsavel: activeUser.name,
        status: 'em_andamento',
      });

      setTickets((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
              ...t,
              assignee: activeUser.name,
              status: 'em_andamento',
              attendanceStartedAt: t.attendanceStartedAt ?? now,
              updatedAt: now,
            }
            : t
        )
      );

      registrarAuditoria({
        entidade: 'CHAMADO',
        idEntidade: id,
        tipoOperacao: 'ATRIBUICAO',
        autor: activeUser?.email || 'tecnico@sti.chamados.com',
        estadoAtual: {
          tecnico: activeUser?.name || 'Técnico STI',
          status: 'em_andamento'
        },
        metadados: { acao: 'Técnico assumiu o chamado' }
      }).catch(err => console.error('[Auditoria] Falha ao registrar atribuição:', err));

      setTechView({ page: 'tech-ticket-detail', ticketId: id });
    } catch (err) {
      console.error('[STI] Erro ao assumir chamado no backend:', err);
      window.alert('Não foi possível assumir o chamado no servidor.');
    }
  };

  const handleAssignTicket = async (id: string, assigneeName: string) => {
    const now = new Date().toISOString();
    const targetTicket = tickets.find((t) => t.id === id);

    if (!targetTicket) {
      console.error('[STI] Chamado não encontrado na interface:', id);
      return;
    }

    const isReassign = Boolean(
      targetTicket.assignee && targetTicket.assignee !== assigneeName
    );

    const novoStatus =
      targetTicket.status === 'aberto'
        ? 'em_andamento'
        : targetTicket.status;

    try {
      await atualizarChamado(Number(id), {
        responsavel: assigneeName,
        status: novoStatus,
      });

      const logMsg = isReassign
        ? `Chamado transferido de ${targetTicket.assignee} para ${assigneeName}.`
        : `Atendimento assumido por ${assigneeName} (Manutenção / TI).`;

      await enviarMensagemChamado(id, {
        remetenteEmail: activeUser.email,
        mensagem: logMsg,
      }).catch(() => { });

      setTickets((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;

          return {
            ...t,
            assignee: assigneeName,
            status: novoStatus as TicketStatus,
            attendanceStartedAt: t.attendanceStartedAt || now,
            updatedAt: now,
            updates: [
              ...t.updates,
              {
                id: String(Date.now()),
                author: 'tecnico' as const,
                authorName: activeUser.name,
                message: logMsg,
                createdAt: now,
              },
            ],
          };
        })
      );

      registrarAuditoria({
        entidade: 'CHAMADO',
        idEntidade: id,
        tipoOperacao: isReassign ? 'TRANSFERENCIA' : 'ATRIBUICAO',
        autor: activeUser?.email || 'sistema@sti.chamados.com',
        estadoAnterior: { responsavel: targetTicket.assignee || null },
        estadoAtual: {
          responsavel: assigneeName,
          status: novoStatus,
        },
        metadados: {
          acao: isReassign
            ? 'Transferência entre técnicos'
            : 'Atribuição de chamado',
          transferidoPor: activeUser?.name || 'Sistema',
        },
      }).catch((err) =>
        console.error(
          '[Auditoria] Falha ao registrar atribuição/transferência:',
          err
        )
      );
    } catch (err) {
      console.error('[STI] Falha ao salvar atribuição no backend:', err);
      window.alert(
        'Não foi possível salvar a atribuição do chamado. Verifique a conexão com o servidor e tente novamente.'
      );
    }
  };

  const handleTechMessage = async (
    id: string,
    message: string,
    attachments: MessageAttachment[] = [],
    replyToId?: string,
    files: File[] = []
  ) => {
    const now = new Date().toISOString();
    let imagemUrl: string | null =
      (attachments.find((a: any) => a.url) as any)?.url || null;

    try {
      if (files.length > 0) {
        imagemUrl = await uploadImagemChamado(files[0]);
      }

      const salva = await enviarMensagemChamado(id, {
        remetenteEmail: activeUser.email,
        mensagem: message,
        imagemUrl,
      });

      const anexosFinais: MessageAttachment[] = imagemUrl
        ? [
          ...attachments,
          {
            name: imagemUrl.split('/').pop() || 'imagem',
            type: 'image/*',
            size: 0,
            url: imagemUrl,
          } as any,
        ]
        : attachments;

      setTickets((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
              ...t,
              updatedAt: salva.criado_em || now,
              attachments: imagemUrl ? [...t.attachments, imagemUrl] : t.attachments,
              updates: [
                ...t.updates,
                {
                  id: String(salva.id || Date.now()),
                  author: 'tecnico' as const,
                  authorName: activeUser.name,
                  message,
                  createdAt: salva.criado_em || now,
                  attachments: anexosFinais,
                  replyToId,
                },
              ],
            }
            : t
        )
      );

      registrarAuditoria({
        entidade: 'CHAMADO',
        idEntidade: id,
        tipoOperacao: 'MENSAGEM_TECNICO',
        autor: activeUser?.email || 'tecnico@sti.chamados.com',
        estadoAtual: {
          mensagem: message,
          imagemUrl,
          anexos: anexosFinais.map((a) => ({
            nome: a.name,
            tipo: a.type,
            tamanho: a.size,
          })),
        },
        metadados: { origem: 'Chat Técnico' },
      }).catch((err) =>
        console.error('[Auditoria] Falha ao registrar mensagem técnica:', err)
      );
    } catch (err) {
      console.error('[STI] Erro ao enviar mensagem técnica:', err);
      window.alert('Não foi possível enviar a mensagem para o servidor.');
    }
  };

  const handleRequestInfo = async (
    id: string,
    question: string,
    attachments: MessageAttachment[] = []
  ) => {
    const now = new Date().toISOString();

    try {
      await atualizarChamado(Number(id), { status: 'aguardando' });
      const salva = await enviarMensagemChamado(id, {
        remetenteEmail: activeUser.email,
        mensagem: question,
      });

      setTickets((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
              ...t,
              status: 'aguardando' as TicketStatus,
              updatedAt: salva.criado_em || now,
              updates: [
                ...t.updates,
                {
                  id: String(salva.id || Date.now()),
                  author: 'tecnico' as const,
                  authorName: activeUser.name,
                  message: question,
                  createdAt: salva.criado_em || now,
                  attachments,
                },
              ],
            }
            : t
        )
      );

      registrarAuditoria({
        entidade: 'CHAMADO',
        idEntidade: id,
        tipoOperacao: 'SOLICITACAO_INFORMACOES',
        autor: activeUser?.email || 'tecnico@sti.chamados.com',
        estadoAtual: {
          status: 'aguardando',
          pergunta: question,
          anexos: attachments.map((a) => ({
            nome: a.name,
            tipo: a.type,
            tamanho: a.size,
          })),
        },
        metadados: { acao: 'Aguardando retorno do solicitante' },
      }).catch((err) =>
        console.error(
          '[Auditoria] Falha ao registrar solicitação de informações:',
          err
        )
      );
    } catch (err) {
      console.error('[STI] Erro ao solicitar informações:', err);
      window.alert('Não foi possível atualizar o chamado para aguardando.');
    }
  };

  const handleChangeStatus = async (id: string, status: TicketStatus) => {
    const now = new Date().toISOString();
    const targetTicket = tickets.find((t) => t.id === id);

    try {
      await atualizarChamado(Number(id), { status });

      setTickets((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;

          const resolvedAt =
            status === 'resolvido'
              ? t.resolvedAt || now
              : status === 'fechado'
                ? t.resolvedAt || null
                : null;

          return {
            ...t,
            status,
            resolvedAt,
            updatedAt: now,
          };
        })
      );

      registrarAuditoria({
        entidade: 'CHAMADO',
        idEntidade: id,
        tipoOperacao: status === 'fechado' ? 'FECHAMENTO' : 'ATUALIZACAO_STATUS',
        autor: activeUser?.email || 'tecnico@sti.chamados.com',
        estadoAnterior: { status: targetTicket?.status || null },
        estadoAtual: {
          status,
          solucao: targetTicket?.solution || null,
        },
        metadados: {
          acao:
            status === 'fechado'
              ? 'Fechamento administrativo do chamado pelo técnico'
              : 'Mudança manual de status pelo técnico',
        },
      }).catch((err) =>
        console.error(
          '[Auditoria] Falha ao registrar alteração de status:',
          err
        )
      );
    } catch (err) {
      console.error('[STI] Falha ao salvar alteração de status:', err);
      window.alert('Não foi possível salvar a alteração de status no servidor.');
    }
  };

  const handleResolve = async (
    id: string,
    solution: string,
    assetTag?: string,
    replacedParts?: string
  ) => {
    const now = new Date().toISOString();

    try {
      await atualizarChamado(Number(id), {
        status: 'resolvido',
        solucao: solution,
      });

      const msgSolucao = `Chamado resolvido. Solução: ${solution}`;
      await enviarMensagemChamado(id, {
        remetenteEmail: activeUser.email,
        mensagem: msgSolucao,
      }).catch(() => { });

      setTickets((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
              ...t,
              status: 'resolvido' as TicketStatus,
              solution,
              assetTag: assetTag || t.assetTag,
              replacedParts: replacedParts || t.replacedParts,
              resolvedAt: t.resolvedAt || now,
              updatedAt: now,
              updates: [
                ...t.updates,
                {
                  id: String(Date.now()),
                  author: 'tecnico' as const,
                  authorName: activeUser.name,
                  message: msgSolucao,
                  createdAt: now,
                },
              ],
            }
            : t
        )
      );

      registrarAuditoria({
        entidade: 'CHAMADO',
        idEntidade: id,
        tipoOperacao: 'RESOLUCAO',
        autor: activeUser?.email || 'tecnico@sti.chamados.com',
        estadoAtual: {
          status: 'resolvido',
          solucao: solution,
          patrimonio: assetTag || null,
          pecasTrocadas: replacedParts || null,
        },
        metadados: {
          acao: 'Resolução técnica concluída',
        },
      }).catch((err) =>
        console.error('[Auditoria] Falha ao registar resolução:', err)
      );
    } catch (err) {
      console.error('[STI] Falha ao salvar resolução no backend:', err);
      window.alert('Não foi possível salvar a resolução do chamado no servidor.');
    }
  };

  const handleRateTicket = async (id: string, rating: number, comment?: string) => {
    const now = new Date().toISOString();

    try {
      await atualizarChamado(Number(id), { status: 'fechado' });

      const msgAvaliacao = `Chamado avaliado com ${rating} de 5 estrelas pelo usuário.${comment ? ' Feedback: "' + comment + '"' : ''}`;
      await enviarMensagemChamado(id, {
        remetenteEmail: activeUser.email,
        mensagem: msgAvaliacao,
      }).catch(() => { });

      await criarFeedback({
        chamadoId: id,
        usuarioEmail: activeUser.email,
        tipo: 'AVALIACAO_CHAMADO',
        comentario: comment || `Avaliação do chamado #${id}: ${rating}/5`,
        nota: rating,
      }).catch(() => { });

      setTickets((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          return {
            ...t,
            status: 'fechado' as const,
            rating,
            ratingComment: comment,
            updatedAt: now,
            updates: [
              ...t.updates,
              {
                id: String(Date.now()),
                author: 'usuario' as const,
                authorName: activeUser.name,
                message: msgAvaliacao,
                createdAt: now,
              },
            ],
          };
        })
      );

      registrarAuditoria({
        entidade: 'CHAMADO',
        idEntidade: id,
        tipoOperacao: 'AVALIACAO',
        autor: activeUser?.email || 'solicitante@sti.chamados.com',
        estadoAtual: {
          status: 'fechado',
          nota: rating,
          comentario: comment || null
        },
        metadados: { acao: 'Encerramento formal com avaliação de satisfação' }
      }).catch(err => console.error('[Auditoria] Falha ao registrar avaliação:', err));
    } catch (err) {
      console.error('[STI] Falha ao encerrar/avaliar chamado:', err);
      window.alert('Não foi possível encerrar o chamado no servidor.');
    }
  };

  const handleAddNote = async (id: string, note: string) => {
    const now = new Date().toISOString();

    try {
      const salva = await enviarMensagemChamado(id, {
        remetenteEmail: activeUser.email,
        mensagem: `[NOTA_INTERNA] ${note}`,
      });

      setTickets((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
              ...t,
              internalNotes: [
                ...t.internalNotes,
                {
                  id: String(salva.id || Date.now()),
                  authorName: activeUser.name,
                  message: note,
                  createdAt: salva.criado_em || now,
                },
              ],
            }
            : t
        )
      );
    } catch (err) {
      console.error('[STI] Falha ao salvar nota interna:', err);
      window.alert('Não foi possível salvar a observação interna no servidor.');
    }
  };

  if (!authed) {
    if (authScreen === 'register') {
      return (
        <>
          <Register onBackToLogin={() => setAuthScreen('login')} />
        <AccessibilityPanel />
        </>
      );
    }

    return (
      <>
        <Login
          onLogin={handleLogin}
          onGoToRegister={() => setAuthScreen('register')}
        />
        <AccessibilityPanel />
      </>
    );
  }

  if (role === 'usuario') {
    const navigate = (p: Page) => setUserView({ page: p });
    const openTicket = (id: string) =>
      setUserView({ page: 'ticket-detail', ticketId: id });

    const currentTicket =
      userView.page === 'ticket-detail'
        ? tickets.find((t) => t.id === userView.ticketId)
        : null;

    return (
      <div className={`flex min-h-dvh w-full overflow-x-hidden ${getThemeBackground()}`}>
        <Sidebar
          current={userView.page === 'ticket-detail' ? 'meus-chamados' : userView.page}
          onNavigate={navigate}
          onLogout={handleLogout}
          userName={activeUser.name}
          userRole={activeUser.department || 'Colaborador'}
          tickets={tickets}
          activeUser={activeUser}
          onSwitchRole={handleSwitchRole}
          sidebarHidden={sidebarHidden}
          onToggleSidebar={() => setSidebarHidden((hidden) => !hidden)}
        />

        <PageContainer sidebarHidden={sidebarHidden} onToggleSidebar={() => setSidebarHidden((hidden) => !hidden)}>
          {userView.page === 'inicio' && (
            <Dashboard
              tickets={tickets}
              onNavigate={navigate}
              onOpenTicket={openTicket}
              userName={activeUser?.name || ''}
              userEmail={activeUser?.email || ''}
            />
          )}

          {userView.page === 'abrir-chamado' && (
            <OpenTicket
              user={activeUser}
              onSubmit={handleSubmitTicket}
              onNavigate={navigate}
            />
          )}

          {userView.page === 'meus-chamados' && (
            <MyTickets
              tickets={tickets}
              onNavigate={navigate}
              onOpenTicket={openTicket}
              activeUser={activeUser}
            />
          )}

          {userView.page === 'perfil' && (
            <Profile user={activeUser} onSave={handleSaveProfile} />
          )}

          {userView.page === 'ticket-detail' && currentTicket && (
            <TicketDetail
              ticket={currentTicket}
              onReply={(msg, replyToId, files) =>
                void handleUserReply(currentTicket.id, msg, replyToId, files)
              }
              onNavigate={navigate}
              onRateTicket={(id: string, rating: number, comment?: string) => {
                void handleRateTicket(id, rating, comment);
              }}
            />
          )}
        </PageContainer>
        <NotificationCenter userEmail={activeUser.email} />
        <AccessibilityPanel />
      </div>
    );
  }

  if (role === 'tecnico') {
    const navigate = (p: TechPage) => setTechView({ page: p });
    const openTicket = (id: string) =>
      setTechView({ page: 'tech-ticket-detail', ticketId: id });

    const currentTicket =
      techView.page === 'tech-ticket-detail'
        ? tickets.find((t) => t.id === techView.ticketId)
        : null;

    return (
      <div className="flex min-h-dvh w-full overflow-x-hidden">
        <TechSidebar
          current={
            techView.page === 'tech-ticket-detail'
              ? 'tech-chamados'
              : techView.page
          }
          onNavigate={navigate}
          onLogout={handleLogout}
          userName={activeUser.name}
          activeUser={activeUser}
          onSwitchRole={handleSwitchRole}
          tickets={tickets}
          sidebarHidden={sidebarHidden}
          onToggleSidebar={() => setSidebarHidden((hidden) => !hidden)}
        />

        <TechPageContainer sidebarHidden={sidebarHidden} onToggleSidebar={() => setSidebarHidden((hidden) => !hidden)}>
          {techView.page === 'tech-inicio' && (
            techView.page === ('auditoria' as any) ? (
              <AuditCompliancePanel />
            ) : (
              <TechDashboard
                tickets={tickets}
                onNavigate={navigate}
                onOpenTicket={openTicket}
                onAssume={handleAssume}
                techName={activeUser.name}
                onFilterSelect={handleTechFilterSelect}
              />
            )
          )}

          {techView.page === 'tech-chamados' && (
            <TechTickets
              tickets={tickets}
              onNavigate={navigate}
              onOpenTicket={openTicket}
              onAssume={handleAssume}
              initialStatus={techInitialStatus}
            />
          )}

          {techView.page === 'tech-atendimentos' && (
            <TechMyAttendance
              tickets={tickets}
              onNavigate={navigate}
              onOpenTicket={openTicket}
              techName={activeUser.name}
            />
          )}

          {techView.page === ('tech-feedbacks' as any) && (
            <FeedbackCenter
              currentRole="tecnico"
              activeUserName={activeUser.name}
              activeUserDepartment={activeUser.department}
            />
          )}

          {techView.page === 'tech-perfil' && (
            <Profile user={activeUser} onSave={handleSaveProfile} />
          )}

          {techView.page === 'tech-ticket-detail' && currentTicket && (
            <TechTicketDetail
              ticket={currentTicket}
              onNavigate={navigate}
              onSendMessage={(id, msg, attachments, replyToId, files) =>
                void handleTechMessage(id, msg, attachments, replyToId, files)
              }
              onRequestInfo={(id, question, attachments) =>
                void handleRequestInfo(id, question, attachments)
              }
              onChangeStatus={(id, status) =>
                void handleChangeStatus(id, status)
              }
              onResolve={(id, solution, assetTag, replacedParts) =>
                void handleResolve(id, solution, assetTag, replacedParts)
              }
              onAddInternalNote={(id, note) =>
                void handleAddNote(id, note)
              }
              techName={activeUser.name}
              technicians={mockTechnicians}
              onAssign={handleAssignTicket}
            />
          )}
        </TechPageContainer>
        <NotificationCenter userEmail={activeUser.email} />
        <AccessibilityPanel />
      </div>
    );
  }

  if (role === 'gestor') {
    return (
      <div className={`flex min-h-dvh w-full overflow-x-hidden ${getThemeBackground()}`}>
        <GestorSidebar
          current={gestorView}
          onNavigate={(page: GestorPage) => setGestorView(page)}
          onLogout={handleLogout}
          activeUser={activeUser}
          onSwitchRole={handleSwitchRole}
          sidebarHidden={sidebarHidden}
          onToggleSidebar={() => setSidebarHidden((hidden) => !hidden)}
        />

        <GestorPageContainer sidebarHidden={sidebarHidden} onToggleSidebar={() => setSidebarHidden((hidden) => !hidden)}>
          {gestorView === 'gestor-perfil' && (
            <Profile user={activeUser} onSave={handleSaveProfile} />
          )}

          {gestorView === 'gestor-dashboard' && (
            <GestorDashboard
              tickets={tickets}
              onNavigate={(page: any) => setGestorView(page)}
            />
          )}

          {gestorView === 'gestor-equipe' && (
            <GestorEquipe tickets={tickets} />
          )}

          {gestorView === 'gestor-auditoria' && (
            <GestorAuditTable />
          )}

          {gestorView === 'gestor-feedbacks' && (
            <GestorFeedbacks
              currentRole={activeUser.role}
              activeUserName={activeUser.name}
              activeUserDepartment={activeUser.department}
            />
          )}

          {gestorView === 'gestor-relatorios' && (
            <GestorRelatorios
              tickets={tickets}
              gestorName={activeUser.name}
              reportModalOpen={reportModalOpen}
              selectedReportType={selectedReportType}
              onReportModalOpenChange={setReportModalOpen}
              onSelectedReportTypeChange={setSelectedReportType}
            />
          )}
        </GestorPageContainer>
        <NotificationCenter userEmail={activeUser.email} />
        <AccessibilityPanel />
      </div>
    );
  }

  return null;
}
