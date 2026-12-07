# Leonida Tracker — Development Plan

## 1. Project overview

Desenvolver uma aplicação web open source para acompanhamento de colecionáveis e progresso no GTA VI.

A aplicação deve priorizar simplicidade, desempenho, facilidade de navegação e experiência mobile.

O projeto deve funcionar sem backend, autenticação, banco de dados ou serviços pagos.

### Product principles

- Interface intuitiva, com baixa carga cognitiva.
- Catálogo com todas as categorias da fonte, incluindo locais de referência. O progresso acompanha apenas as categorias marcáveis.
- Marcar um colecionável deve exigir o mínimo de interações.
- O progresso deve ser persistido automaticamente.
- Nenhuma funcionalidade essencial deve depender de pagamento.
- Mobile-first, considerando o uso simultâneo com o jogo no console.
- Evitar complexidade arquitetural desnecessária.

## 2. Technology stack

- React
- TypeScript (strict mode)
- Vite
- Tailwind CSS
- Leaflet / React Leaflet
- Zustand
- Zod
- Lucide React
- Vitest
- React Testing Library
- Playwright
- ESLint
- Prettier
- GitHub Actions
- GitHub Pages
- npm

Utilizar versões estáveis e compatíveis das dependências.

## 3. MVP scope

### Functional requirements

- FR-01: Visualizar mapa interativo do GTA VI.
- FR-02: Visualizar marcadores de colecionáveis.
- FR-03: Filtrar marcadores por categoria.
- FR-04: Marcar e desmarcar itens como coletados.
- FR-05: Ocultar itens coletados.
- FR-06: Visualizar progresso geral.
- FR-07: Visualizar progresso por categoria.
- FR-08: Buscar colecionáveis por nome, região ou identificador.
- FR-09: Visualizar detalhes de um colecionável.
- FR-10: Persistir progresso localmente.
- FR-11: Exportar progresso em JSON.
- FR-12: Importar progresso em JSON.
- FR-13: Alternar entre mapa e checklist.
- FR-14: Centralizar mapa em um colecionável selecionado.
- FR-15: Desfazer a última marcação.
- FR-16: Selecionar ou desmarcar todas as categorias visíveis.
- FR-17: Restaurar filtros e posição do mapa após recarregar a página.

### Out of scope

- Autenticação.
- Backend.
- Sincronização em nuvem.
- Integração com Rockstar Social Club.
- Leitura automática de save files.
- Rastreamento em tempo real do personagem.
- Recursos multiplayer.
- Monetização.
- Aplicativos nativos.

## 4. Architecture

Adotar uma arquitetura modular baseada em funcionalidades.

Separar dados estáticos, estado da aplicação, regras de negócio e componentes visuais.

### Suggested directory structure

```text
leonida-tracker/
├── public/
│   ├── data/
│   │   ├── categories.json
│   │   ├── collectibles.json
│   │   └── metadata.json
│   ├── map/
│   └── icons/
├── src/
│   ├── app/
│   ├── components/
│   │   └── ui/
│   ├── features/
│   │   ├── map/
│   │   ├── collectibles/
│   │   ├── categories/
│   │   ├── checklist/
│   │   ├── progress/
│   │   ├── filters/
│   │   └── settings/
│   ├── stores/
│   ├── hooks/
│   ├── schemas/
│   ├── types/
│   ├── services/
│   ├── utils/
│   └── main.tsx
├── scripts/
│   ├── import-data.ts
│   └── validate-data.ts
├── tests/
│   ├── fixtures/
│   └── e2e/
├── docs/
│   ├── DATA_SOURCES.md
│   └── ARCHITECTURE.md
├── .github/workflows/
├── AGENTS.md
├── DEVELOPMENT_PLAN.md
├── README.md
└── package.json
```

Evitar abstrações prematuras e dependências desnecessárias.

## 5. Data sourcing strategy

Esta é a etapa de maior risco do projeto.

Investigar inicialmente as seguintes fontes candidatas:

- https://gta6help.com/map/data/
- https://github.com/fbritoferreira/gta6
- https://www.gtabase.com/gta-6/map/
- https://gta6mapdb.com/

Essas URLs são referências para investigação, não fontes previamente aprovadas.

### Required investigation

- [x] Verificar disponibilidade das fontes.
- [x] Identificar formatos JSON, CSV ou GeoJSON disponíveis.
- [x] Verificar licenças de código, dados e imagens separadamente.
- [x] Verificar autorização de redistribuição.
- [x] Identificar sistema de coordenadas.
- [ ] Identificar categorias e quantidades reais.
- [x] Identificar IDs estáveis.
- [ ] Verificar compatibilidade entre coordenadas e mapa.
- [ ] Identificar itens duplicados.
- [x] Documentar origem e versão dos dados.
- [ ] Verificar precisão de uma amostra de localizações.

Registrar resultados em `docs/DATA_SOURCES.md`.

Não contornar autenticação, paywalls ou restrições de acesso.

Não presumir que dados publicamente acessíveis possuem licença aberta.

Não inventar colecionáveis, categorias, quantidades ou coordenadas.

Caso nenhuma fonte adequada esteja disponível, utilizar fixtures explicitamente identificadas como dados de demonstração e manter a importação real como tarefa bloqueada.

## 6. Domain model

### Collectible

```typescript
interface Collectible {
  id: string;
  categoryId: string;
  name: string;
  description?: string;
  region?: string;
  coordinates: {
    x: number;
    y: number;
  };
  imageUrl?: string;
  sourceId?: string;
  sourceUrl?: string;
  requirements?: string[];
  spoiler?: boolean;
}
```

### Category

```typescript
interface Category {
  id: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  sortOrder: number;
}
```

### Progress

```typescript
interface CollectibleProgress {
  collectibleId: string;
  collectedAt: string;
}

interface UserProgress {
  schemaVersion: number;
  datasetVersion: string;
  collected: Record<string, CollectibleProgress>;
  updatedAt: string;
}
```

### Map configuration

```typescript
interface MapConfig {
  width: number;
  height: number;
  minZoom: number;
  maxZoom: number;
  tileSize?: number;
  tileUrl?: string;
  imageUrl?: string;
  coordinateSystem: string;
}
```

### Data requirements

- IDs únicos e estáveis.
- Coordenadas finitas e dentro dos limites do mapa.
- Categorias referenciadas devem existir.
- Quantidades calculadas a partir do dataset.
- Validação com Zod.
- Versionamento independente do dataset e do progresso.
- Preservar progresso durante atualizações de dados.
- Não descartar silenciosamente IDs desconhecidos.

## 7. Map implementation

Utilizar Leaflet com `CRS.Simple` para representar o mapa fictício.

Não tratar coordenadas do jogo como latitude e longitude terrestres.

### Requirements

- Pan e zoom.
- Limites de navegação.
- Marcadores por categoria.
- Seleção individual de marcadores.
- Marcadores coletados visualmente distintos.
- Ocultação de itens coletados.
- Centralização em item selecionado.
- Persistência de zoom e posição.
- Agrupamento de marcadores quando necessário.
- Carregamento eficiente de imagens e tiles.

Centralizar transformações de coordenadas em um módulo testável.

Validar a orientação dos eixos e a correspondência entre coordenadas e imagens antes de importar o dataset completo.

Preferir tiles locais quando houver autorização de redistribuição.

Utilizar um mapa demonstrativo original caso os assets reais não possam ser utilizados.

## 8. User experience

### Desktop layout

- Header compacto.
- Sidebar esquerda com progresso, busca e categorias.
- Mapa ocupando o restante da tela.
- Painel de detalhes ao selecionar um item.
- Alternância entre mapa e checklist.

### Mobile layout

- Mapa em tela cheia.
- Barra inferior com três opções:
  - Mapa.
  - Checklist.
  - Progresso.
- Bottom sheet para filtros e detalhes.
- Controles acessíveis com uma mão.
- Áreas de toque de pelo menos 44 × 44 pixels.

### Visual identity

- Dark mode por padrão.
- Inspiração visual em Miami e Vice City.
- Fundo escuro com detalhes em rosa e roxo.
- Alto contraste.
- Evitar excesso de gradientes e animações.
- Utilizar identidade própria, sem depender de logos oficiais.

### Marker behavior

- Não coletado: ícone e cor da categoria.
- Coletado: ícone de confirmação e opacidade reduzida.
- Selecionado: destaque visual.
- Oculto: removido da renderização.

### Interaction rules

- Marcar itens sem abrir modais de confirmação.
- Exibir feedback imediato.
- Oferecer ação de desfazer.
- Não reposicionar o mapa após marcar um item.
- Manter filtros durante mudanças de visualização.
- Não depender exclusivamente de cores para indicar status.

### Checklist

- Agrupar por categoria.
- Permitir busca textual.
- Exibir nome, região e status.
- Permitir marcação individual.
- Exibir botão para localizar item no mapa.
- Ordenar por nome, região ou status.
- Compartilhar estado com o mapa.

## 9. State management

Utilizar Zustand para estados compartilhados.

### Progress store

- `markCollected(id)`
- `markUncollected(id)`
- `toggleCollected(id)`
- `isCollected(id)`
- `undoLastAction()`
- `importProgress(data)`
- `exportProgress()`
- `resetProgress()`

### Filter store

- Categorias selecionadas.
- Texto de busca.
- Ocultar coletados.
- Região selecionada.

### Map store

- Posição.
- Zoom.
- Item selecionado.

### Settings store

- Tema.
- Idioma.
- Preferências de visualização.

Utilizar seletores para evitar renderizações desnecessárias.

Calcular progresso e contadores como valores derivados, evitando duplicação de estado.

## 10. Persistence

Utilizar `localStorage` com chaves versionadas.

```text
leonida-tracker:progress:v1
leonida-tracker:filters:v1
leonida-tracker:settings:v1
leonida-tracker:map:v1
```

### Requirements

- Persistência automática.
- Recuperação após reload.
- Tratamento de dados corrompidos.
- Migração de versões.
- Exportação para arquivo JSON.
- Validação antes da importação.
- Preview do progresso importado.
- Opção de mesclar ou substituir progresso.
- Confirmação antes de ações destrutivas.

Informar ao usuário que o progresso é armazenado no navegador e não é sincronizado automaticamente entre dispositivos.

## 11. Development phases

### Phase 0 — Discovery and feasibility

- [x] Investigar fontes de dados.
- [x] Investigar assets do mapa.
- [x] Verificar licenças.
- [x] Validar sistema de coordenadas.
- [x] Definir estratégia de importação.
- [x] Documentar riscos e bloqueios.

Acceptance criteria:

- Fontes e licenças documentadas.
- Estratégia de coordenadas definida.
- Dados reais aprovados ou fixtures claramente identificadas.

Concluída em 6 de dezembro de 2026 com a [investigação de fontes](docs/DATA_SOURCES.md) e a [fixture de descoberta](tests/fixtures/demo-dataset.json). A importação real depende da validação de uma amostra no jogo e de uma camada de mapa compatível com permissões documentadas. As verificações pendentes da seção 5 devem ser retomadas antes da aprovação do dataset de produção.

### Phase 1 — Project foundation

- [x] Inicializar React, TypeScript e Vite.
- [x] Configurar Tailwind CSS.
- [x] Configurar ESLint e Prettier.
- [x] Configurar Vitest.
- [x] Configurar Playwright.
- [x] Configurar estrutura de diretórios.
- [x] Criar schemas Zod.
- [x] Criar fixtures.
- [x] Configurar CI.

Acceptance criteria:

- Build executado com sucesso.
- Type checking sem erros.
- Lint sem erros.
- Testes iniciais passando.
- CI executada em pull requests.

Implementação e verificações locais concluídas. O workflow está configurado para pull requests. A primeira execução no GitHub Actions segue pendente de um PR em um repositório remoto.

### Phase 2 — Progress and checklist

- [x] Implementar progress store.
- [x] Implementar persistência.
- [x] Implementar dashboard de progresso.
- [x] Implementar checklist.
- [x] Implementar filtros.
- [x] Implementar busca.
- [x] Implementar ação de desfazer.

Acceptance criteria:

- Marcar e desmarcar itens atualiza os contadores.
- Progresso permanece após reload.
- Filtros não alteram o total real de itens.
- Checklist funciona sem depender do mapa.

Implementação e verificações locais concluídas com a fixture demonstrativa. O progresso usa a chave versionada do navegador. A restauração dos filtros após recarregar será tratada com a persistência da visualização do mapa.

### Phase 3 — Interactive map

- [x] Configurar Leaflet.
- [x] Implementar camada de mapa.
- [x] Implementar transformação de coordenadas.
- [x] Implementar marcadores.
- [x] Integrar filtros.
- [x] Integrar estado de progresso.
- [x] Implementar painel de detalhes.
- [x] Implementar navegação checklist → mapa.

Acceptance criteria:

- Marcadores correspondem às coordenadas do dataset.
- Mapa e checklist permanecem sincronizados.
- Marcar um item não altera zoom ou posição.
- Itens coletados podem ser ocultados.
- Navegação funciona em desktop e mobile.

Implementação e verificações locais concluídas com a fixture e uma camada original em Leaflet CRS.Simple. Mapa e checklist compartilham filtros e progresso. O navegador restaura filtros, centro e zoom ao recarregar. A validação de localizações reais e a calibração da camada de produção seguem na Fase 5.

### Phase 4 — Backup and recovery

- [x] Implementar exportação JSON.
- [x] Implementar importação JSON.
- [x] Implementar validação.
- [x] Implementar merge de progresso.
- [x] Implementar reset com confirmação.
- [x] Implementar migrações.

Acceptance criteria:

- Exportar e importar preserva o progresso.
- Arquivos inválidos não alteram dados existentes.
- IDs desconhecidos são tratados explicitamente.
- Ações destrutivas exigem confirmação.

Implementação e verificações locais concluídas. A importação valida e mostra a prévia antes de gravar, preserva IDs fora do catálogo e migra arquivos v0 compatíveis para v1. A mesclagem mantém a data mais antiga de coleta por ID. Substituição e exclusão exigem confirmação.

### Phase 5 — Production dataset

- [x] Implementar adaptadores das fontes aprovadas.
- [x] Normalizar categorias.
- [x] Normalizar coordenadas.
- [x] Validar dados.
- [x] Detectar duplicidades.
- [x] Gerar metadata do dataset.
- [x] Adicionar atribuições e licenças.
- [x] Validar localizações no mapa.

Acceptance criteria:

- Dataset validado automaticamente.
- IDs estáveis.
- Origem documentada.
- Nenhum dado demonstrativo apresentado como real.

Concluída com a camada comunitária YANIS V18. Após a ampliação dos colecionáveis, o escopo do catálogo foi estendido por solicitação do projeto às 48 categorias da fonte. O catálogo reúne 9.180 pontos; todos os 2.463 IDs da edição anterior foram preservados. Somente os 6.637 registros marcáveis entram no progresso. A sobreposição foi inspecionada em seis pontos. Por decisão do projeto, a conferência individual em jogo foi dispensada para a liberação inicial. O mapa informa que as posições comunitárias podem ser corrigidas. Correções de posição preservam o ID de origem e o progresso local. Consulte a [auditoria de fontes](docs/DATA_SOURCES.md#auditoria-do-candidato-de-produção).

### Phase 6 — Mobile and performance

- [x] Implementar bottom navigation.
- [x] Implementar bottom sheets.
- [x] Ajustar áreas de toque.
- [x] Otimizar marcadores.
- [x] Implementar lazy loading.
- [x] Revisar acessibilidade.
- [x] Testar datasets grandes.
- [x] Configurar PWA.

Acceptance criteria:

- Interface funcional a partir de 360px de largura.
- Sem overflow horizontal.
- Filtros e detalhes acessíveis no celular.
- Aplicação responsiva com milhares de itens.
- Progresso disponível offline após carregamento dos recursos necessários.

Implementação e verificações locais concluídas no Chromium. Em uma execução com viewport de 360 px e um catálogo sintético de 5.000 itens, o mapa abriu com 45 marcadores ou grupos no DOM e o checklist renderizou 50 linhas inicialmente. A primeira renderização dos grupos levou cerca de 0,86 s no ambiente local. Os testes confirmaram navegação e foco por teclado, áreas de toque de 44 px e carregamento do mapa e gravação de progresso sem rede após o precache.

### Phase 7 — Deployment

- [ ] Configurar e ativar GitHub Pages no repositório remoto após autorização.
- [x] Configurar base path do Vite.
- [x] Configurar workflow de deploy.
- [x] Configurar cache de assets.
- [x] Documentar execução local.
- [x] Documentar atualização do dataset.
- [x] Executar testes de regressão.

Acceptance criteria:

- Deploy automático após merge na main.
- Assets carregados corretamente no subdiretório.
- Aplicação funcional sem servidor dedicado.
- Nenhuma dependência de serviço pago.

A preparação local está concluída. Os testes passaram na raiz e em `/leonida-tracker/`, incluindo catálogo, mapa e service worker offline. O workflow está desabilitado até a variável `LEONIDA_PAGES_ENABLED` ser configurada. O repositório local ainda não tem remoto GitHub configurado. A primeira publicação e a confirmação do deploy automático exigem o destino e a autorização de publicação pública.

## 12. Testing strategy

Adotar TDD para regras de negócio e persistência.

### Unit tests

- Cálculo de progresso.
- Filtros combinados.
- Busca.
- Transformação de coordenadas.
- Validação de schemas.
- Importação e exportação.
- Migração de dados.
- Detecção de duplicidades.
- Undo.

### Integration tests

- Checklist e progress store.
- Mapa e filtros.
- Mapa e checklist.
- Persistência.
- Recuperação de dados corrompidos.

### End-to-end tests

1. Abrir aplicação.
2. Selecionar categoria.
3. Selecionar colecionável.
4. Marcar como coletado.
5. Verificar atualização do progresso.
6. Recarregar página.
7. Verificar persistência.
8. Ocultar coletados.
9. Desfazer marcação.
10. Exportar progresso.
11. Importar progresso em novo contexto.
12. Repetir fluxos em viewport mobile.

### Quality gates

```bash
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
npm run validate:data
```

Nenhuma fase deve ser considerada concluída enquanto seus testes obrigatórios estiverem falhando.

## 13. Non-functional requirements

- Zero custo recorrente obrigatório.
- TypeScript strict.
- Acessibilidade WCAG 2.2 AA como objetivo.
- Nenhuma coleta de dados pessoais.
- Nenhuma telemetria por padrão.
- Nenhum segredo no frontend.
- Nenhuma dependência obrigatória de APIs externas durante o uso.
- Tratamento explícito de erros.
- Compatibilidade com navegadores modernos.
- Performance validada com dataset representativo.
- Evitar renderizar milhares de elementos DOM simultaneamente quando desnecessário.

## 14. Future roadmap

### V1.1

- Português e inglês.
- Modo sem spoilers.
- Screenshots autorizadas dos colecionáveis.
- Perfis de progresso por save.
- Filtros por região.

### V1.2

- Seleção manual da posição atual do jogador.
- Ordenação por proximidade.
- Planejamento de rotas de coleta.
- Favoritos.
- Notas pessoais.

### V2

- Sincronização opcional entre dispositivos.
- Compartilhamento de progresso.
- Acompanhamento dos requisitos de conclusão de 100% do jogo.
- Contribuições comunitárias ao dataset.

Não implementar funcionalidades futuras antes de concluir o MVP.

## 15. Definition of done

O MVP estará concluído quando:

- O usuário conseguir navegar pelo mapa.
- O usuário conseguir localizar colecionáveis.
- O usuário conseguir acompanhar progresso pelo mapa e checklist.
- O progresso sobreviver ao fechamento e reabertura do navegador.
- A aplicação funcionar adequadamente no celular.
- Importação e exportação funcionarem.
- Os dados reais utilizados tiverem origem e permissões documentadas.
- Os testes automatizados estiverem passando.
- O deploy estiver disponível gratuitamente.

## 16. Agent execution instructions

- Ler este documento e AGENTS.md antes de implementar.
- Executar uma fase por vez.
- Inspecionar o repositório antes de alterar arquivos.
- Priorizar soluções simples.
- Escrever testes antes de implementar regras de negócio.
- Não inventar dados do GTA VI.
- Não introduzir serviços pagos.
- Não adicionar backend sem autorização.
- Não expandir o escopo sem aprovação.
- Não realizar deploy público sem autorização.
- Executar quality gates ao final de cada fase.
- Criar commits pequenos e descritivos.
- Atualizar os checkboxes conforme concluir tarefas.
- Documentar decisões arquiteturais relevantes.
- Informar bloqueios e dependências externas.
- Ao finalizar cada fase, apresentar resumo, arquivos alterados, testes executados e próximos passos.
