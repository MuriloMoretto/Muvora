# Relato v0.6: a virada de chave

## Objetivo
Transformar o Muvora num app bonito, organizado e confortável de usar, sem perder a essência: lembretes confiáveis. Em especial, atender o uso do pai: cadastrar as datas uma vez e esquecer o app, sem deixar de ser avisado.

## O que foi feito

**Lembretes**
- Datas com repetição anual agora agendam vários anos à frente (até 5), em vez de só a próxima ocorrência. Os avisos continuam chegando mesmo que o app nunca mais seja aberto. A cada abertura, a janela de anos é renovada.
- O limite de alarmes do Android (cerca de 500 por app) é respeitado: com muitas datas, o número de anos à frente diminui automaticamente.
- Aniversários mostram a idade no aviso (por exemplo, "Maria, 60 anos"). Para isso, a categoria "Aniversário" passou a existir e a data é a de nascimento.
- Cada data tem o seu horário de aviso, e há um horário padrão nos Ajustes (antes era fixo às 9h).
- Tarefas atrasadas ficam em destaque no Painel, com ações de concluir e adiar. É assim que o app cobre o caso do celular desligado na hora do lembrete: a tarefa continua visível como atrasada.

**Visual e navegação**
- Nova identidade nas telas: cabeçalho em degradê, cartões com sombra suave, ícones desenhados em SVG, tipografia e espaçamentos padronizados.
- Nenhum emoji nos textos e avisos do app.
- Painel redesenhado: saudação, resumo (hoje, atrasadas, datas em 30 dias), atalhos de criação, estado dos lembretes, atrasadas, hoje e próximas datas.
- Cartão de estado dos lembretes refeito: confirma quando está tudo certo e, quando não está, diz o que falta e corrige em um toque.
- Nova aba Ajustes: permissões, entrega garantida, horário padrão e teste de notificação (o botão de teste saiu do Painel e ganhou resultado detalhado na própria tela).

**Funções novas**
- Tarefas: prioridade (normal, importante, urgente), repetição (diária, semanal, mensal; ao concluir, o prazo avança), adiar, busca, filtros e agrupamento por dia.
- Datas: busca, filtros (aniversários e outras), agrupamento por proximidade, contagem regressiva em cada item e novas antecedências (3 dias e 2 semanas).
- Formulários redesenhados, com a mesma moldura para tarefas e datas.

**Base técnica**
- Migração do banco para a versão 4 (prioridade, repetição e horário da data), sem perder dados existentes.
- Vários avisos por item: os ids ficam guardados em JSON, e ids simples de versões anteriores continuam sendo aceitos.
- Fila de agendamento mantida e estendida a todas as operações.

## Problemas encontrados e soluções
- **Detectar "lembrete perdido" não é possível de forma confiável**: o Android não informa se uma notificação chegou. Solução: mostrar as tarefas atrasadas com destaque e ação de adiar.
- **Limite de alarmes do Android**: agendar muitos anos para muitas datas poderia passar do limite. Solução: janela de anos adaptativa conforme a quantidade de datas.
- **Não havia como ver o resultado antes de instalar o APK**: o banco local não roda na versão web. Solução: um ambiente de prévia com dados de exemplo para conferir as telas, que revelou dois problemas visuais corrigidos (o botão "+" ficava escondido atrás do degradê e os filtros quebravam em duas linhas).
- **Lembrete de aniversário sem idade correta**: se o ano informado for o ano atual, o aviso não mostra idade. Solução: a idade só aparece quando o ano de nascimento é anterior à ocorrência, e o formulário orienta a informar o ano certo.

## Observação
Os arquivos `src/components/Section.tsx` e `src/components/ReminderHealthCard.tsx` não são mais usados e podem ser apagados do projeto.
