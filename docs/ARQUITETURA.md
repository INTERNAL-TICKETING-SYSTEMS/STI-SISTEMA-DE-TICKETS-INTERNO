# Arquitetura do Sistema STI

## 1. Visão geral

O STI (Sistema de Tickets Interno) é uma aplicação web desenvolvida com React e TypeScript, utilizando Vite como ferramenta de desenvolvimento e compilação.

A aplicação organiza suas funcionalidades em componentes, serviços, tipos, dados auxiliares e utilitários.

## 2. Tecnologias

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Lucide React
- Three.js
- Recharts
- TipTap
- DOMPurify

## 3. Organização dos diretórios

A pasta `src` concentra o código-fonte da aplicação.

- `components/`: componentes gerais da interface.
- `components/gestor/`: componentes do perfil gestor.
- `components/tech/`: componentes do perfil técnico.
- `components/ui/`: componentes reutilizáveis.
- `data/`: dados auxiliares.
- `services/`: módulos de comunicação com serviços e APIs.
- `types/`: definições de tipos.
- `utils/`: funções auxiliares.

### Arquivos principais

- `App.tsx`: organiza as visualizações e a navegação entre os perfis.
- `main.tsx`: ponto de entrada da aplicação React.
- `types.ts`: define estruturas como usuários, chamados, prioridades e status.

## 4. Organização dos perfis

### Solicitante

Permite abertura e acompanhamento de chamados, consulta de solicitações e gerenciamento do perfil.

### Técnico

Disponibiliza visualização dos chamados, acompanhamento dos atendimentos e registro de soluções.

### Gestor

Disponibiliza acompanhamento gerencial, equipe, auditoria, feedbacks, relatórios e gerenciamento do perfil.

## 5. Navegação e estado da aplicação

O componente `App.tsx` controla a visualização correspondente ao perfil ativo e organiza a navegação entre as páginas.

O estado de navegação de cada perfil é mantido durante a sessão por meio de `sessionStorage`.

Essa persistência de navegação não deve ser confundida com autenticação ou armazenamento permanente dos chamados.

## 6. Comunicação com serviços externos

A pasta `services` contém módulos de comunicação com APIs.

Entre eles:

- `chamadoService.ts`: operações relacionadas a chamados, mensagens, equipe e feedbacks.
- `auditService.ts`: operações relacionadas a eventos de auditoria.
- `dataAuditService.ts`: consultas e operações relacionadas a eventos e verificações de auditoria.
- `dbRepository.ts`: módulo de operações de dados por meio de serviços.
- `smtpEmailService.ts`: comunicação relacionada ao envio de notificações por e-mail.

Os detalhes de implementação e infraestrutura dos serviços externos não são definidos por este documento.

## 7. Configuração

- `vite.config.ts`: configuração do Vite e do alias `@`, que aponta para `src`.
- `tsconfig.app.json`: configuração do TypeScript para a aplicação.
- `package.json`: dependências e comandos disponíveis.

## 8. Limites desta documentação

Este documento descreve a organização identificada no código-fonte do frontend.

Não representa uma especificação completa da infraestrutura backend, banco de dados, autenticação, regras de segurança ou serviços externos.

---

**STI — Sistema de Tickets Interno**
