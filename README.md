# Convoca ISGH Monitor

Acompanhamento independente das convocações de Auxiliar Administrativo do processo seletivo ISGH 2025I10, considerando somente Fortaleza.

## Publicação no GitHub Pages

No repositório, abra Settings → Pages. Em Build and deployment, escolha Deploy from a branch, selecione a branch main e a pasta /(root) e salve.

Endereço esperado: https://jeffersonkevendev.github.io/convoca-isgh-monitor/

## Monitoramento

- Interface estática hospedada no GitHub Pages.
- Consulta do estado e cadastro de notificações pelo Supabase Edge Function convoca-monitor.
- O monitor Supabase já existente consulta a fonte do ISGH a cada minuto via pg_cron.
- O navegador atualiza a tela a cada 60 segundos.
- As notificações push são enviadas pelo backend quando uma nova convocação é identificada.

O projeto não contém chaves secretas. A chave publishable incluída no cliente é pública; a chave service_role, o token do cron e a chave privada VAPID permanecem no Supabase.

## Fonte oficial

https://isgh.org.br/ps/processos-seletivos/category/2030-varios-cargos-2025i10

A contagem é uma estimativa de acompanhamento e não substitui as publicações oficiais do ISGH.
