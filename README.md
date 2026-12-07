# Leonida Tracker

Aplicação web estática para acompanhar colecionáveis de GTA VI. A versão atual oferece mapa interativo e checklist com um catálogo comunitário com 9.180 pontos em 48 categorias, incluindo colecionáveis, operações ilegais, atividades, locais e serviços. As posições podem ser corrigidas com o uso. As duas visualizações compartilham busca, filtros e progresso. O navegador restaura a posição, o zoom e os filtros ao recarregar. Em **Filtros → Crimes**, selecione **Operações ilegais**. Os locais de referência aparecem no mapa e na busca, sem entrar no total de progresso.

## Desenvolvimento local

Com Node.js 24.15+ (LTS) ou 26+ e npm:

```sh
npm ci
npm run dev
```

## Uso no celular e offline

No celular, use a barra inferior para alternar entre mapa, checklist e progresso. O botão **Filtros** abre um painel na parte inferior. Selecionar um marcador abre os detalhes no mesmo formato.

O modo offline é preparado na versão compilada. Para testar localmente:

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4174
```

Abra o aplicativo uma vez com rede e aguarde o navegador instalar o service worker. O mapa, o checklist e os dados ficam no cache do dispositivo. As novas marcações continuam salvas no navegador sem rede. A opção de instalação aparece no menu dos navegadores compatíveis.

## Backup do progresso

Abra **Backup do progresso** para baixar um JSON ou conferir a prévia de um arquivo antes de importar. **Mesclar progresso** mantém as marcações dos dois conjuntos e usa a data de coleta mais antiga para IDs repetidos. A substituição e a exclusão exigem confirmação.

Os IDs fora do catálogo aparecem na prévia e continuam guardados no progresso após a importação. O formato exportado usa `schemaVersion: 1`. A migração aceita arquivos `schemaVersion: 0` que contenham os mesmos campos de progresso, mantendo IDs e datas. Outras versões são rejeitadas.

## Atualizar o catálogo

1. Guarde os arquivos `categories.json`, `locations.json`, `places.json` e `removed.json` da mesma revisão do Open GTA 6 Map. Fixe o SHA completo e preserve a atribuição e a licença.
2. Gere e valide um candidato fora dos assets publicados.

   ```sh
   npm run --silent import:data -- <SHA> <diretório-da-fonte> --catalog > /tmp/leonida-candidate.json
   npm run validate:data -- /tmp/leonida-candidate.json
   ```

3. Compare o candidato com `src/data/collectibles.json`. Revise os avisos de duplicidade, as mudanças de coordenadas e os IDs que desapareceram. Reaplique correções locais documentadas e preserve os IDs de registros existentes. O progresso associado a IDs ausentes fica guardado no navegador e nos backups.
4. Após revisar, mantenha a configuração da imagem e seus limites em `map.imageBounds`, use `metadata.reviewStatus: "community"` e grave a versão aprovada em `src/data/collectibles.json`. Rode a validação e os testes. A revisão da fonte e a transformação das coordenadas estão documentadas na [auditoria](docs/DATA_SOURCES.md).

## GitHub Pages

O [workflow de publicação](.github/workflows/pages.yml) só executa na `main` quando a variável do repositório `LEONIDA_PAGES_ENABLED` for `true`. Com a publicação autorizada, configure **Settings → Pages → Source → GitHub Actions** no repositório de destino e habilite a variável. O workflow pode ser iniciado manualmente na `main` e passa a rodar automaticamente a cada atualização dessa branch. O endereço retornado pelo GitHub aparece no ambiente `github-pages`. [Configuração oficial do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

O caminho base vem do GitHub Pages. Para reproduzir localmente um site de projeto em um subdiretório:

```sh
LEONIDA_BASE_PATH=/leonida-tracker/ npm run test:e2e
```

O workflow publica apenas `dist/`. Vite gera nomes de assets com hash, e o build gera um service worker com cache versionado pelo conteúdo. O cache fica restrito ao caminho do aplicativo. A nova versão é ativada quando as abas da versão anterior são fechadas.

O progresso local pertence ao endereço do site. Para levá-lo do localhost para a versão publicada, exporte o JSON no localhost e importe-o no novo endereço.

## Validação

```sh
npm run lint
npm run format:check
npm run typecheck
npm run test
npm run build
npm run validate:data
npx playwright install chromium
npm run test:e2e
```

Os schemas em `src/schemas/` validam dados e progresso independentemente da interface. A fixture em `tests/fixtures/` fornece dados sintéticos para os testes. Consulte o [plano de desenvolvimento](development-plan.md) e a [investigação das fontes](docs/DATA_SOURCES.md).
