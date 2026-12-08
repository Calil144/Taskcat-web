# TaskCat Web

Frontend do TaskCat, feito com React, TypeScript e Vite. A aplicação oferece autenticação, projetos, quadros Kanban, membros, cards e checklists persistidos pela API.

## Requisitos

- Node.js 20.19+ ou 22.12+ (compatível com a versão atual do Vite).
- npm.
- Backend TaskCat disponível em `http://localhost:8080` para uso integrado.

## Instalação e execução

```powershell
cd frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Abra a URL informada pelo Vite, normalmente `http://localhost:5173`. O servidor de desenvolvimento encaminha `/api` para `http://localhost:8080` por meio de `vite.config.ts`. Inicie o backend separadamente conforme as instruções do repositório da API.

## Configuração

`frontend/.env.example` define `VITE_API_MOCKS=false`, que mantém as chamadas integradas ao backend. Para desenvolvimento isolado, pode-se usar `VITE_API_MOCKS=true`; esse modo cobre autenticação, perfil e algumas operações de projeto, mas **não** simula quadros, colunas, cards, movimentações, membros completos ou checklists. O modo mock não substitui a API para demonstrar os fluxos das Sprints 5 e 6.

O proxy de desenvolvimento usa `http://localhost:8080`. Para outro endereço local, ajuste o alvo em `frontend/vite.config.ts`. Em produção, configure o servidor que hospeda o frontend para encaminhar `/api` à API.

## Scripts

Execute dentro de `frontend`:

```powershell
npm run dev       # servidor de desenvolvimento
npm run build     # verificação TypeScript e build de produção
npm run preview   # prévia local do build
npm run lint      # ESLint
```

Não há script de testes automatizados configurado no pacote frontend. O roteiro manual de integração está em [frontend/INTEGRATION_TESTING.md](frontend/INTEGRATION_TESTING.md).

## Fluxos integrados

- Login e cadastro pela API; projetos com criação, edição, arquivamento, restauração e exclusão.
- Quadros, colunas e cards com operações persistidas, inclusive movimentação e reordenação de cards.
- Participantes: listar, adicionar por UUID, alterar papel e remover. A adição aceita `ADMIN`, `MEMBER` ou `VIEWER`.
- Responsáveis de cards escolhidos entre os membros carregados do projeto.
- Checklist de cards: listar, adicionar, editar descrição, concluir/desmarcar e remover itens.
- Estados de carregamento, erros de API e estados vazios nas principais telas.

## Limitações conhecidas

- A API não oferece busca de usuários por nome/e-mail. Para adicionar participantes, compartilhe e informe o UUID exibido após o cadastro.
- O cliente ainda não renova automaticamente a sessão usando `/api/v1/auth/refresh`; quando o token de acesso expirar, entre novamente.
- O modo mock não cobre os fluxos de quadro, card, membros avançados e checklist. Use o backend para validar e demonstrar esses recursos.
- Não há testes automatizados de interface ou de integração no pacote atual; build e lint são as verificações configuradas.
