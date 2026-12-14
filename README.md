# STI — Sistema de Tickets Interno

## Sobre o projeto

O STI (Sistema de Tickets Interno) é uma aplicação web desenvolvida para centralizar e organizar o gerenciamento de solicitações de suporte técnico e administrativo.

O sistema permite que diferentes perfis de usuários interajam com os chamados, acompanhando solicitações, atendimentos e atividades de gestão em uma interface unificada.

## Funcionalidades

O sistema possui três perfis principais:

- **Solicitante:** abertura e acompanhamento de chamados, consulta ao histórico e gerenciamento do perfil.
- **Técnico:** visualização de chamados, acompanhamento dos atendimentos e registro de soluções.
- **Gestor:** acompanhamento gerencial, visualização de informações da equipe, auditoria, feedbacks e relatórios.

A aplicação também possui recursos de interface como tema claro e escuro, navegação por menus laterais e adaptações para dispositivos móveis.

## Tecnologias utilizadas

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Lucide React
- Three.js
- Recharts
- TipTap
- DOMPurify

## Estrutura do projeto

    src/
    ├── components/
    │   ├── gestor/
    │   ├── tech/
    │   └── ui/
    ├── data/
    ├── services/
    ├── types/
    ├── utils/
    ├── App.tsx
    ├── main.tsx
    └── types.ts

    docs/

## Como executar o projeto

### Pré-requisitos

- Node.js
- npm

### Instalação

Clone o repositório e acesse a pasta do projeto:

    git clone https://github.com/INTERNAL-TICKETING-SYSTEMS/STI-SISTEMA-DE-TICKETS-INTERNO.git
    cd STI-SISTEMA-DE-TICKETS-INTERNO

Instale as dependências:

    npm install

Inicie o ambiente de desenvolvimento:

    npm run dev

### Outros comandos

- `npm run typecheck` — verifica a tipagem TypeScript.
- `npm run build` — gera a versão de produção.
- `npm run lint` — executa a análise ESLint.
- `npm run preview` — inicia a pré-visualização da versão compilada.

## Documentação

A documentação complementar está disponível na pasta `docs/`:

- Arquitetura do sistema
- Guia do usuário
- Testes e validação
- Apresentação dos resultados

## Situação da documentação

Este repositório está recebendo documentação técnica e funcional como parte da atividade ATV-010 — Documentação e apresentação.

---

**STI — Sistema de Tickets Interno**
