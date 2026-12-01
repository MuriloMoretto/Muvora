# v0.1: Estrutura inicial

**Data:** 18, 19 e 30/11/2026.

## Objetivo

Criar a base do aplicativo Muvora com Expo e TypeScript, e rodar a primeira versão no celular via Expo Go.

## O que foi feito

- Projeto criado com **Expo SDK 58** e **TypeScript**.
- Navegação com **Expo Router**, com três abas: Painel, Tarefas e Datas.
- Banco local com **expo-sqlite** (funciona offline), com migrações e repositórios para tarefas e datas importantes.
- Serviço de lembretes com **expo-notifications**, preparado para agendar, cancelar e reagendar notificações locais.
- Painel inicial básico, que lista tarefas pendentes e próximos eventos.
- Telas de Tarefas e Datas ainda como placeholders ("em construção").
- Documentação do projeto adicionada em `docs/` e README criado.
- Pasta `backend/` reservada para uma possível API em Python no futuro.

## Problemas encontrados e soluções

### 1. Conflito de dependências no `npm install`

**Sintoma:** `npm error code ERESOLVE`, citando `react-dom@19.3.1` e `react@19.3.0`.

**Causa:** o `expo-router` puxa o `react-dom`, e o npm escolheu a versão 19.3.1, que exige React 19.3.1. O projeto usa React 19.3.0, que é a versão do SDK 58.

**Solução:** fixar no `package.json` as versões que o SDK espera:

```json
"react-dom": "19.3.0",
"react-native-web": "~0.21.4"
```

Sem usar `--force` nem `--legacy-peer-deps`.

### 2. Expo Go não conectava ao servidor

**Sintoma:** tela "Something went wrong" no Expo Go. Em "View error log":

```
Uncaught Error: java.io.IOException: Failed to download remote update
```

A versão web (`localhost:8081`) funcionava normalmente, então o código estava correto. O erro era de rede: o celular não conseguia baixar o app do servidor no notebook.

**Investigação:**

| Teste | Resultado |
|---|---|
| Expo Go atualizado (58.0.5, compatível com SDK 58) | Ok, não era a causa |
| Celular e notebook na mesma rede (`192.168.1.106` e `192.168.1.105`) | Ok |
| IP anunciado pelo Expo (`exp://192.168.1.105:8081`) | Correto |
| Abrir `http://192.168.1.105:8081` no Chrome do celular | Carregava para sempre |
| Regra de firewall liberando a porta 8081 | Não resolveu |
| `netstat -ano \| findstr 8081` | Metro ouvindo em todas as interfaces (`[::]:8081`) |
| `Test-NetConnection` em `127.0.0.1` e no IP do Wi-Fi | `True` nos dois (o teste local não passa pelo firewall, então não prova que o celular consegue entrar) |

**Causa:** havia uma **regra de bloqueio de entrada para o `node.exe`** no Firewall do Windows. Ela costuma ser criada quando o Windows pergunta se libera o Node.js na rede e a janela é fechada ou cancelada. No firewall, uma regra de **bloqueio vence a de permissão**, por isso liberar a porta 8081 não adiantava.

**Solução:** no PowerShell **como administrador**, listar as regras do Node e desativar as de bloqueio.

```powershell
Get-NetFirewallRule -DisplayName "*node*" | Format-Table DisplayName,Enabled,Direction,Action,Profile
Get-NetFirewallRule -DisplayName "*node*" | Where-Object { $_.Action -eq 'Block' } | Disable-NetFirewallRule
```

Depois disso, o app abriu normalmente no celular.

## Soluções

- "Failed to download remote update" no Expo Go indica falha de conexão com o servidor, não erro no código.
- Se a versão web funciona e o celular não, o problema está na rede ou no firewall.
- No Windows, verificar regras de **bloqueio** do `node.exe` antes de culpar o roteador.
- Testar `http://IP-DO-NOTEBOOK:8081` no navegador do celular é o teste mais rápido para separar problema de rede de problema de projeto.
- Se o IP do notebook mudar, rodar `ipconfig` e reiniciar com `npx expo start -c`.
