# OÁSIS CURSOS-THE — Beta 2.1

Aplicativo web estático em evolução para gestão escolar, com Supabase como backend.

## Repositório
- GitHub: https://github.com/moyses21marks-bit/OASIS-CURSOS-THE
- Branch: `main`
- Entrada do GitHub Pages: `index.html`

## Infraestrutura verificada
- Projeto Supabase `OASIS-CURSOS-THE`: ativo e saudável (região South America).
- Autenticação Supabase Auth integrada ao frontend.
- Estado administrativo compartilhado com controle de concorrência otimista e atualização Realtime.
- Bucket privado de documentos e metadados em `student_documents`.
- Edge Function `oasis-admin-users` ativa para administração de contas.
- Estrutura de turmas, atribuição de professores e políticas RLS instaladas.
- Migration `oasis_beta_2_1_foreign_key_indexes` aplicada.

## Publicação GitHub Pages
Em **Settings → Pages**, configure **Deploy from a branch**, branch `main`, pasta `/(root)`. A publicação ainda precisa ser confirmada no próprio GitHub Pages; o envio de commits, sozinho, não comprova que o site está publicado.

Depois de obter a URL publicada, configure-a em Supabase **Authentication → URL Configuration** como Site URL e Redirect URL.

## Limitações conhecidas — não usar ainda como produção
1. O formulário de pré-inscrição pública está deliberadamente bloqueado. A função visual antiga grava no navegador e não é um fluxo seguro de inscrição online.
2. O perfil Professor continua bloqueado no login, apesar de a base possuir atribuição de turmas e políticas RLS. O módulo docente precisa ser implementado e homologado antes de liberar esse perfil.
3. Os cadastros acadêmicos ainda usam o estado JSON compartilhado da aplicação em vez de todas as telas operarem diretamente nas tabelas relacionais. O controle de concorrência evita sobrescritas silenciosas, mas exige revisão de conflitos.
4. O aceite dos Termos de Uso ainda é registrado apenas no navegador, não no servidor por usuário.
5. É necessário testar login real, convite por e-mail/SMTP, permissões por perfil, upload/download de documentos, sincronização em dois navegadores e restauração de sessão.
6. O Supabase reporta **Leaked Password Protection Disabled**. Habilite a proteção contra senhas comprometidas no painel Auth antes de produção.

## Segurança
- A chave `sb_publishable` no frontend é uma chave pública apropriada para cliente; nunca colocar `service_role` ou `sb_secret` no HTML.
- O bucket de documentos deve permanecer privado.
- Não cadastrar documentos pessoais reais nem divulgar o formulário até concluir a homologação.
- Faça backup antes de alterações administrativas ou migrações de dados.

## Verificação técnica desta versão
- Script JavaScript inline validado com `node --check`.
- Estrutura do banco e migrations consultadas no Supabase.
- Auditoria Supabase sem alertas críticos retornados; permanece o alerta de proteção de senha comprometida.
