# Leonida Tracker

Aplicação web estática para acompanhar colecionáveis de GTA VI. A versão atual oferece mapa interativo e checklist com dados sintéticos de demonstração. As duas visualizações compartilham busca, filtros e progresso. O navegador restaura a posição, o zoom e os filtros ao recarregar.

## Desenvolvimento local

Com Node.js 24.15+ (LTS) ou 26+ e npm:

```sh
npm ci
npm run dev
```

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
