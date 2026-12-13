# OÁSIS CURSOS-THE

Sistema web de gestão escolar do OÁSIS CURSOS-THE.

## Funcionalidades
- Gestão de alunos, cursos e turmas.
- Controle de frequência, avaliações e planos de aula.
- Pré-inscrição pública sujeita à análise da secretaria.
- Acesso por perfis autorizados: administrador, secretaria e professor.
- Sincronização de dados entre dispositivos.
- Interface adaptável para computador e celular.
- Documentos armazenados em bucket privado com acesso por permissões.

## Acesso
Aplicativo publicado:
https://moyses21marks-bit.github.io/OASIS-CURSOS-THE/

## Privacidade e segurança
- [Política de Privacidade](./politica-de-privacidade.html)
- [Termos de Uso](./termos-de-uso.html)
- [Política de Cookies e Armazenamento Local](./politica-de-cookies.html)
- [Plano de Resposta a Incidentes](./plano-resposta-incidentes.md)

O aplicativo não processa pagamentos, cobranças, assinaturas ou reembolsos. Atualmente não utiliza pixels publicitários nem analytics comportamental. Os formulários de pré-inscrição registram a ciência do Aviso de Privacidade; para menores de 18 anos, exigem os dados e a confirmação do responsável legal.

Não publique neste repositório dados pessoais, documentos de alunos, credenciais, tokens privados ou cópias de segurança. O código público não deve conter dados operacionais ou documentos internos de alunos.


## Release notes — login and security

- Tela de autenticação OÁSIS redesenhada para desktop e dispositivos móveis.
- Login, recuperação de senha, ativação de convite e autenticação Supabase preservados.
- A opção de lembrar acesso armazena somente o e-mail e somente após login bem-sucedido.
- A chave privilegiada do Supabase não pode ser incluída no cliente público; operações administrativas permanecem em Edge Functions autenticadas.
- Os documentos pessoais permanecem em bucket privado, com acesso condicionado por perfil e políticas RLS.
- O pipeline executa verificações de estrutura, sintaxe JavaScript, IDs duplicados e ausência de chaves privilegiadas no HTML público.
