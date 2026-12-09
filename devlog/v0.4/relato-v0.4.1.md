# Relato v0.4.1 — Lembrete antigo disparando depois de editar a tarefa

## Objetivo
Corrigir um bug da v0.4: ao editar o horário de uma tarefa, o lembrete do horário antigo ainda disparava.

## O que foi feito
- Todas as operações de agendamento (criar, editar, concluir, excluir e o reagendamento automático) passam por uma fila e rodam uma de cada vez.
- Cada operação relê a tarefa ou a data no banco antes de cancelar e agendar, em vez de usar os dados lidos antes pela tela.
- A exclusão de tarefas e de datas também usa o id do lembrete atualizado.

## Problemas encontrados e soluções
- **Notificação do horário antigo depois de editar**: tarefa marcada para 13:00 (aviso 15 min antes), app fechado, e depois editada para o dia seguinte às 6:00. A notificação das 12:45 chegou mesmo assim, e ao tocar nela o app abria a tarefa já com o horário novo.
  - **Causa**: o reagendamento automático ao abrir o app (novo na v0.4) rodava ao mesmo tempo que a edição. Ele lia a tarefa ainda com o horário antigo e agendava o lembrete das 12:45. A edição cancelava apenas o lembrete antigo que ela conhecia, e o novo lembrete ficava ativo.
  - **Solução**: fila de operações e releitura do banco antes de cada cancelamento ou agendamento.
