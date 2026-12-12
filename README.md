# OÁSIS CURSOS-THE — Beta 1.6

Aplicativo web estático para publicação via GitHub Pages.

## Publicar
1. Crie um repositório GitHub chamado `oasis-cursos-the`.
2. Envie todos os arquivos desta pasta para a raiz do repositório.
3. Em **Settings → Pages**, selecione **Deploy from a branch**, branch `main`, pasta `/ (root)` e salve.
4. Aguarde o GitHub Pages publicar o endereço.
5. No Supabase, configure **Authentication → URL Configuration** com a URL publicada como Site URL e adicione-a às Redirect URLs.

## Importante
- A chave `sb_publishable` incluída no HTML é própria para frontend; nunca inclua `sb_secret` ou `service_role`.
- Esta Beta ainda não deve receber dados pessoais reais de alunos: confira o arquivo `LEIA-ME.txt` para limitações conhecidas.
