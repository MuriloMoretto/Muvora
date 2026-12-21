# Relato v1.0: primeira versão estável

## Objetivo
Encerrar o ciclo inicial do Muvora com o projeto apresentável: README completo, capturas de tela e o APK disponível para download no GitHub.

## O que foi feito
- README reescrito para portfólio: apresentação, capturas de tela, funcionalidades, instruções de instalação, tabela dos desafios dos lembretes no Android, stack, estrutura, histórico de versões e decisões de projeto.
- Capturas de tela em `docs/screenshots/`.
- Workflow `build-apk.yml` atualizado: ao enviar uma tag `v*`, o APK é compilado, nomeado pela versão (`Muvora-v1.0.0.apk`) e publicado automaticamente na aba Releases, com notas de instalação em `.github/release-notes.md`.
- Ações do workflow atualizadas para versões que rodam em Node 24, eliminando o aviso de descontinuação do Node 20.
- Versão 1.0.0.

## Problemas encontrados e soluções
- **Aviso de Node 20 descontinuado no GitHub Actions**: as ações usadas (versão 4) ainda declaravam Node 20. Solução: atualizar `checkout`, `setup-node`, `setup-java`, `cache` e `upload-artifact` para versões que usam Node 24.
- **Distribuição do APK**: o APK ficava só como artefato temporário (14 dias) dentro da execução do workflow. Solução: publicação automática em Releases a partir de uma tag, com link permanente de download.
