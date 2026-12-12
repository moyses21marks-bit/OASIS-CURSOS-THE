# OÁSIS CURSOS-THE — Beta 2.2

Sistema web de gestão escolar, com autenticação e backend Supabase.

## Repositório e infraestrutura
- Código: https://github.com/moyses21marks-bit/OASIS-CURSOS-THE
- Branch principal: `main`
- Backend: Supabase, projeto `cadutltjbngvahywqgvw` (South America)
- Site: publicação automática por GitHub Actions / GitHub Pages.
- A URL pública prevista é `https://moyses21marks-bit.github.io/OASIS-CURSOS-THE/`; confirme o primeiro deploy em Settings → Pages e no histórico de Actions.

## Funcionalidades integradas nesta versão
- Login com Supabase Auth e perfis de acesso.
- Estado administrativo compartilhado e sincronização Realtime com detecção de conflito.
- Administração de usuários via Edge Function protegida por JWT e checagem de perfil administrador.
- Pré-inscrição pública via Edge Function, validação de campos e anexos PDF/JPG/PNG.
- Documentos em bucket privado `oasis-application-documents`, com links temporários assinados para equipe autorizada.
- Análise de inscrições no servidor e conversão para matrícula.
- Aceite dos termos registrado em `terms_acceptances` por usuário e versão.
- Painel docente com turmas atribuídas, frequência, notas e planos de aula, protegido por RLS.
- Workflow de validação e workflow de publicação Pages.

## Publicação
O workflow `.github/workflows/deploy-pages.yml` tenta habilitar e publicar o site automaticamente após push. Verifique **Actions** para o resultado do deploy. Se a organização/repositório bloquear Pages ou exigir configuração manual, em **Settings → Pages → Build and deployment** selecione **GitHub Actions**.

## Configuração Supabase
- Configure Authentication → URL Configuration com a URL efetivamente publicada como Site URL e Redirect URLs.
- Configure SMTP de produção para convites e recuperação de senha.
- Habilite **Leaked Password Protection** em Authentication → Password Security.
- Mantenha o bucket de documentos privado.
- Não coloque chaves `service_role` ou `sb_secret` no frontend.

## Homologação / limitações
- O código passou por verificação sintática JavaScript. Isso não substitui teste de navegador com contas reais.
- O envio público e os fluxos de revisão foram implementados, mas ainda precisam de testes ponta a ponta com dados fictícios e confirmação de e-mail/SMTP.
- O módulo docente está limitado às turmas atribuídas; valide com uma conta Professor real e turmas associadas.
- O registro de aceite depende de sessão autenticada e deve ser testado em mais de um dispositivo.
- O Supabase ainda reporta o alerta **Leaked Password Protection Disabled**.
- Antes de dados reais, executar testes de upload/visualização, permissões RLS, concorrência entre dois navegadores, recuperação de senha e backup/restauração.
- Não use dados pessoais reais até todos os testes de homologação passarem.

## Documentos
Limites atuais do envio público: até 8 arquivos por pré-inscrição; PDF, JPEG ou PNG; 8 MB por arquivo. Os arquivos são armazenados em bucket privado.


Última atualização de publicação: corrigida a configuração de checkout dos workflows; acompanhar GitHub Actions para confirmação do deploy.
