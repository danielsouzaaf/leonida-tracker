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
