# Plano de Resposta a Incidentes de Segurança — OÁSIS CURSOS-THE

**Versão 1.0 · 13/12/2026 · Uso operacional interno**

## Objetivo
Detectar, conter, avaliar e tratar eventos que possam comprometer contas, dados pessoais, documentos ou a disponibilidade do OÁSIS.

## Exemplos de incidentes
- Conta acessada por pessoa não autorizada ou credencial comprometida.
- Documento de aluno acessível por pessoa sem permissão.
- Exposição, alteração, perda ou exclusão indevida de dados.
- Código malicioso, indisponibilidade ou comportamento anormal do sistema.
- Perda ou roubo de dispositivo usado para acessar o sistema.

## Procedimento
1. **Receber e registrar:** anotar data/hora, quem comunicou, sistema afetado, descrição, evidências e dados possivelmente envolvidos. Não incluir senhas ou tokens no registro.
2. **Conter:** desativar/bloquear a conta comprometida; encerrar sessões quando possível; revogar links temporários; restringir o bucket afetado; suspender a função vulnerável ou a funcionalidade afetada se necessário.
3. **Preservar evidências:** proteger logs, horários, IDs de registros e cópias técnicas relevantes; evitar alterar evidências sem necessidade.
4. **Avaliar impacto:** identificar categorias e volume de dados, titulares envolvidos, presença de crianças/adolescentes, possibilidade de dano relevante, duração e medidas já tomadas.
5. **Corrigir e recuperar:** corrigir a causa, rotacionar credenciais comprometidas, restaurar dados de backup quando necessário e testar permissões antes de reabrir o acesso.
6. **Comunicar:** o responsável pelo tratamento avalia, conforme a LGPD e a regulamentação vigente da ANPD, se há risco ou dano relevante e se é necessária comunicação à ANPD e aos titulares, observando os prazos legais aplicáveis. Registrar a decisão e sua justificativa.
7. **Encerrar e prevenir:** documentar causa raiz, impacto, medidas, comunicações e melhorias; revisar permissões e atualizar este plano.

## Responsabilidades
- **Responsável pelo sistema/controlador:** coordenar avaliação, decisões de comunicação, priorização e encerramento.
- **Administrador:** executar bloqueios, revisão de acessos, preservação de logs e recuperação técnica.
- **Secretaria e professores:** comunicar imediatamente suspeitas e não compartilhar dados fora das funções autorizadas.

## Regras essenciais
- Nunca enviar senhas, chaves de API ou documentos de alunos por canais públicos.
- Não apagar logs relevantes durante a investigação.
- Não presumir que todo incidente exige comunicação externa; a avaliação deve seguir os critérios e prazos legais atuais.
- Restringir a investigação aos dados estritamente necessários.
- Após o incidente, rever acessos e confirmar que somente pessoas autorizadas conseguem consultar documentos.

## Registro mínimo de incidente
Data/hora; comunicante; descrição; sistemas/dados afetados; titulares potencialmente envolvidos; presença de menores; contenção; evidências; avaliação de risco; decisão de comunicação; correção; responsável; encerramento.
