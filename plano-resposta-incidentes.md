# Plano de Resposta a Incidentes de Segurança — OÁSIS CURSOS-THE

**Versão 2.0 · 13/12/2026 · Documento operacional interno**

## 1. Objetivo e abrangência
Orientar a identificação, contenção, avaliação, comunicação, recuperação e prevenção de incidentes que afetem contas, dados pessoais, documentos, sistemas ou disponibilidade do OÁSIS.

## 2. Exemplos
- Conta acessada por pessoa não autorizada ou credencial comprometida.
- Documento acessível por usuário sem permissão ou link divulgado indevidamente.
- Exposição, alteração, perda, destruição ou exclusão indevida de dados.
- Malware, exploração de falha, indisponibilidade ou alteração não autorizada do sistema.
- Perda/roubo de dispositivo, envio equivocado ou publicação acidental de dados.

## 3. Ações imediatas
1. Registrar data/hora da descoberta, comunicante, sistema, descrição e alcance conhecido. Nunca registrar senhas, tokens ou chaves secretas.
2. Avisar imediatamente o administrador do sistema e o responsável institucional pelo tratamento de dados.
3. Conter o evento proporcionalmente: bloquear conta, encerrar sessões, revogar links, restringir permissões, isolar dispositivo ou suspender funcionalidade vulnerável.
4. Preservar evidências, logs, IDs e horários. Não apagar registros nem alterar evidências sem necessidade.
5. Identificar categorias e volume de dados, titulares, presença de crianças/adolescentes, duração, destinatários, possibilidade de dano e medidas de contenção.
6. Corrigir a causa, rotacionar credenciais comprometidas, recuperar dados de backup se necessário e testar o acesso antes da retomada.
7. Registrar decisão de comunicar ou não a ANPD e os titulares, com justificativa, responsáveis e datas.
8. Encerrar com análise de causa raiz, medidas preventivas e revisão de acessos.

## 4. Comunicação regulatória
A instituição, na qualidade de controladora quando assim caracterizada, deve avaliar a comunicação à ANPD e aos titulares conforme a LGPD e a regulamentação vigente da ANPD. A Resolução CD/ANPD nº 15/2024 prevê, para incidentes que possam acarretar risco ou dano relevante, comunicação pelo controlador no prazo regulatório de três dias úteis, ressalvadas regras específicas e atualizações normativas. A avaliação deve considerar os critérios regulatórios vigentes no momento do incidente. O operador deve informar a controladora sem demora injustificada e cooperar com a apuração. Guardar o registro do incidente pelo prazo legal/regulatório aplicável, inclusive o mínimo previsto na regulamentação.

## 5. Papéis
- **Responsável institucional/controladora:** decide sobre avaliação de risco, comunicações externas, priorização e encerramento.
- **Administrador técnico:** executa bloqueios, preserva registros, revisa permissões e coordena recuperação.
- **Secretaria e professores:** comunicam imediatamente suspeitas e preservam confidencialidade; não investigam por conta própria além do necessário para conter o risco.

## 6. Regras de preservação
- Não enviar senhas, chaves de API ou documentos por canais públicos.
- Não apagar logs ou registros relevantes durante a investigação.
- Limitar a coleta de evidências ao necessário.
- Documentar cadeia de custódia e pessoas que acessaram evidências, quando pertinente.
- Não prometer que backup existe ou está íntegro antes de verificar.

## 7. Registro mínimo
Identificador; data/hora da ocorrência e descoberta; comunicante; descrição; sistemas e dados afetados; titulares e menores potencialmente envolvidos; volume; destinatários; contenção; evidências; avaliação de risco; decisão e comunicações; correção; responsável; data de encerramento.

## 8. Testes e revisão
Realizar exercício periódico de resposta e restauração, revisar contatos internos, permissões, fornecedores e este plano após incidente ou mudança relevante.
