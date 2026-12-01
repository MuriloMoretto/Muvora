# v0.2.1: Campo "Outros" e diagnóstico de lembretes

**Data:** 01/12/2026

## Objetivo

Melhorar o cadastro de tarefas com uma categoria personalizada e tornar o sistema de lembretes mais confiável e fácil de diagnosticar no celular.

## O que foi feito

- **Categoria "Outros":** ao selecioná-la no formulário, aparece um campo de texto logo abaixo para especificar a categoria (até 40 caracteres). O texto aparece na lista no lugar da palavra "Outros".
- **Banco de dados:** nova coluna `category_other` na tabela de tarefas, criada por uma migração (versão 2 do banco), sem perder as tarefas já cadastradas.
- **Aviso do lembrete na tela:** ao salvar uma tarefa com prazo, um aviso verde mostra o horário em que o lembrete foi agendado, ou um aviso vermelho explica por que não foi (permissão negada, horário já passado ou erro).
- **Agendamento mais robusto:** o canal de notificações do Android é criado antes de pedir permissão ou agendar. Se a criação falhar, o app tenta de novo com opções mais simples e, no pior caso, usa o canal padrão do Expo em vez de referenciar um canal que não existe.
- **Botão "Testar notificação" no Painel:** agenda uma notificação para 10 segundos depois e mostra o estado da permissão, do alarme exato e quantos lembretes estão agendados.
- **Permissão de alarme exato:** declarada no `app.json` (vale para builds futuros; no Expo Go não é possível declará-la).

## Problemas encontrados e soluções

### Notificações não chegavam no Expo Go

**Sintoma:** o botão "Testar notificação" mostrou o erro:

```
Call to function 'ExpoNotificationChannelManager.setNotificationChannelAsync' has been rejected.
Caused by: java.lang.NullPointerException
```

**Causa provável:** a criação do canal de notificações do Android falhava dentro do código nativo. Como o agendamento apontava para esse canal inexistente, o Android descartava as notificações sem avisar.

**Solução:** a criação do canal passou a ser tentada com opções completas, depois com opções simples, e, se ainda falhar, o agendamento segue sem `channelId` (canal padrão do Expo). O diagnóstico agora informa o estado do canal.
