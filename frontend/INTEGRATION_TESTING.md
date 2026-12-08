# Roteiro de testes de integração

Este roteiro valida as fronteiras entre páginas, serviços HTTP e backend. Os serviços ficam em `src/services`; as páginas exibem o sucesso ou a mensagem padronizada lançada pelo cliente de API.

## Backend disponível

1. Inicie o backend em `http://localhost:8080` e o frontend com `npm run dev`.
2. Deixe `VITE_API_MOCKS=false` (ou remova a variável) e reinicie o Vite.
3. Cadastre dois usuários de teste e guarde os UUIDs retornados. Entre com o primeiro e confira o dashboard e as páginas protegidas.
4. Crie um projeto. Confirme que o projeto e o quadro principal aparecem na listagem e após recarregar a página.
5. Na área de membros, adicione o segundo usuário pelo UUID. Altere seu papel, remova-o e adicione-o novamente para conferir os três endpoints. Valide também as permissões para OWNER/ADMIN e a validação de UUID.
6. Crie uma coluna e um card, atribua o segundo membro como responsável e recarregue a página para conferir a persistência.
7. Abra os detalhes do card. Adicione um item ao checklist, edite o texto, marque/desmarque como concluído e remova-o. Recarregue os detalhes e confirme os dados persistidos.
8. Arraste cards para outra coluna e reordene-os. Recarregue o quadro e confira as posições persistidas pela API.
9. Confira estados vazios em projeto sem colunas/cards e em card sem itens de checklist. Encerre o backend e repita uma leitura: o frontend deve exibir erro de conexão, sem apresentar dados simulados.

## Mock de desenvolvimento

1. Copie `.env.example` para `.env.local`, use `VITE_API_MOCKS=true` e reinicie o Vite.
2. Com o backend parado, entre com `demo@taskcat.local` / `taskcat123`.
3. Confirme que o dashboard mostra o projeto `Projeto de demonstração`.
4. Teste credenciais incorretas. O mock deve responder como erro `401`, sem iniciar uma sessão.
5. Confirme que o cadastro, a listagem, os detalhes e os membros usam os mesmos serviços do modo real.
6. Defina `VITE_API_MOCKS=false` depois do teste para voltar a usar apenas o backend.

O modo mock não implementa os fluxos de quadros, colunas, cards, movimentações ou checklists. Para validar essas operações, use o backend disponível e `VITE_API_MOCKS=false`.

## Diagnóstico

`ApiError.code` diferencia `NETWORK_ERROR`, `HTTP_ERROR` e `INVALID_RESPONSE`; erros HTTP também carregam `status`. Ao investigar uma falha, confira no painel Network do navegador se o pedido chegou ao proxy `/api` e, em seguida, ao backend. A opção de mock só substitui falhas de conexão e respostas `404` ou `501` em desenvolvimento.
