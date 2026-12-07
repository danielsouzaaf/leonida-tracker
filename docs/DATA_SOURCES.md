# Fontes de dados e mapa

A investigação começou em 6 de dezembro de 2026. O aplicativo usa todas as categorias da revisão documentada do Open GTA 6 Map, incluindo locais de referência. A [fixture demonstrativa](../tests/fixtures/demo-dataset.json) serve aos testes. A auditoria abaixo registra as verificações da camada e a decisão de aceitar posições comunitárias sujeitas a correções.

| Fonte | Disponibilidade, formato e identificação | Permissão e decisão |
| --- | --- | --- |
| [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) | Publica [JSON de locais](https://raw.githubusercontent.com/fbritoferreira/gta6/main/public/data/locations.json) e [um manifesto de assets](https://fbritoferreira.github.io/gta6/assets.json), além de geometria GeoJSON. Locais têm `id`, `kind`, `x` e `y`. O projeto mantém IDs removidos com motivo e aponta possíveis duplicatas. | O README declara [CC BY 4.0 para os dados](https://github.com/fbritoferreira/gta6/blob/main/LICENSE). É o candidato principal para pontos e categorias. Usar atribuição, link da licença e indicação das alterações. O código do projeto não é necessário para a importação e a seção de licença descreve explicitamente os dados. Os SVGs do Lucide são ISC segundo o manifesto. Screenshots e arte do jogo têm titulares próprios. Os tiles incorporam geometrias traçadas de mapas da Rockstar e ficam fora da distribuição até a confirmação de permissão. |
| [GTA6Help](https://gta6help.com/map/data/) | Publica JSON e CSV com categorias, contagens e a chave `key`. A edição indicada pela página é de 30 de novembro de 2026. Os campos `x` e `y` são metros do jogo. | CC BY 4.0 cobre os dados próprios e os campos que o site adiciona. Pontos do GTADB têm CC BY 4.0 segundo a página. Pontos do GTAVIMap, incluindo colecionáveis, seguem termos próprios, sujeitos aos direitos dos titulares do jogo. Avaliar por origem. Código, ícones e imagens ficam fora da importação. |
| [GTABase](https://www.gtabase.com/gta-6/map/) | A versão indexada de 6 de dezembro lista categorias e contagens. A abertura direta falhou na ferramenta de consulta. Exportação pública documentada, contrato de coordenadas e estabilidade de IDs ficaram sem confirmação. | Referência editorial para comparação de categorias. A pesquisa não encontrou permissão expressa para redistribuir dados, código ou imagens. |
| [GTA6 MapDB](https://gta6mapdb.com/) | Mapa público com filtros por tipo e região. O [About](https://gta6mapdb.com/about) informa que as posições são comunitárias e carecem de verificação independente. O backup JSON ali descrito é de progresso. Exportação pública do catálogo, coordenadas e estabilidade de IDs ficaram sem confirmação. | Referência editorial. A pesquisa não encontrou licença de redistribuição para dados, código ou imagens. |
| [Rockstar Games](https://www.rockstargames.com/newswire/article/39akk424a9oo53/grand-theft-auto-vi-now-available) | A Rockstar anuncia um mapa de Leonida para impressão. A página não fornece contrato de coordenadas nem dataset de colecionáveis. | A [política de conteúdo da Rockstar](https://support.rockstargames.com/articles/7bNaeoMFTV0iUDGhStTXvz/policy-on-posting-copyrighted-rockstar-games-material) descreve uso ocasional de conteúdo por fãs. A autorização para embutir e redistribuir a arte como camada do tracker ficou sem confirmação. A camada demonstrativa original é desenhada no Leaflet a partir de polígonos e linhas do projeto no mesmo sistema da fixture. Ela funciona sem tiles externos. |

As contagens das interfaces incluem pontos de interesse, serviços e atividades. O total do tracker será calculado a partir das categorias e dos registros realmente importados.

## Coordenadas

O formato interno usa `{ x, y }`, com origem no canto superior esquerdo, `x` para a direita e `y` para baixo. O mapa e os registros precisam compartilhar os mesmos limites e a mesma escala. Em [Leaflet CRS.Simple](https://leafletjs.com/examples/crs-simple/crs-simple.html), converter o ponto para `[-y, x]` e usar os limites `[[-height, 0], [0, width]]`.

- Open GTA 6 Map já fornece `x` e `y` nesse sentido, em unidades de um quadrado de 1024 por 1024 no zoom 0. Preservar os valores para uma camada calibrada no mesmo sistema.
- GTA6Help fornece `gx` para leste e `gy` para norte (campos `x` e `y` do JSON). Para o mesmo quadrado, aplicar `x = (gx + 16384) / 32` e `y = (16384 - gy) / 32`. A origem do jogo vira `[512, 512]` em coordenadas internas. O [README do Open GTA 6 Map](https://github.com/fbritoferreira/gta6#coordinates) e a [referência do GTA6Help](https://gta6help.com/map/data/#the-coordinate-system) descrevem essa escala. Os campos WGS 84 do GTA6Help apontam para lugares do mundo real.
- A fixture usa o mesmo sentido dos eixos em um quadrado sintético de 100 por 100. O rótulo e os IDs `demo-` distinguem os registros de dados reais.

## Importação e verificação

1. Fixar um commit ou uma edição da fonte e registrar URL, versão, data e atribuição na metadata. Para a descoberta do Open GTA 6 Map, a referência inspecionada foi a branch móvel `main`.
2. Validar o formato externo com Zod e aceitar apenas categorias de colecionáveis verificadas. Usar IDs internos estáveis vinculados aos IDs de origem. Preservar aliases quando a fonte mudar de ID e manter progresso de registros removidos ou desconhecidos.
3. Validar finitude e limites das coordenadas, categorias referenciadas e unicidade de IDs. Revisar coincidências de categoria, nome ou proximidade manualmente antes de consolidar registros. Dois itens podem ocupar o mesmo ponto.
4. Conferir, em regiões distintas, uma amostra de pontos com IDs rastreáveis no jogo e na camada escolhida. Registrar pontos de referência e discrepâncias antes de aprovar o dataset. A orientação foi conferida por documentação. A precisão em jogo, a calibração com uma camada redistribuível, a cobertura por categoria e a auditoria integral de IDs e duplicatas seguem pendentes.
5. Gerar JSON estático validado. Incorporar somente campos e assets com origem e autorização documentadas. Durante a revisão inicial, manter a fixture demonstrativa nos testes.

## Auditoria do candidato de produção

Em 6 de dezembro de 2026, o importador foi executado com os três JSON públicos do [Open GTA 6 Map na revisão fefde14](https://github.com/fbritoferreira/gta6/tree/fefde14c996b9592da3d68903b14982ef083363b/public/data). Foram lidos 8.161 locais de origem. O recorte de teste contém seis registros de mensagens em garrafas e 320 de meteoritos, sem IDs repetidos. Esses números medem a cobertura da revisão examinada. Como comparação editorial, o GTABase lista [seis garrafas](https://www.gtabase.com/gta-6/map/?feature=message-bottle) e [321 meteoritos](https://www.gtabase.com/gta-6/map/?feature=meteorite). A diferença indica cobertura divergente e não identifica, por si só, qual registro está faltando ou sobrando.

Cada ID interno usa `open-gta6-map:<id-da-origem>`, sem incorporar o nome, as coordenadas, a categoria ou a revisão. O campo `sourceId` guarda o ID original. A metadata registra revisão, licença, atribuição e alterações. O adaptador retém nomes, áreas e coordenadas, seleciona as categorias solicitadas e omite descrições, screenshots, ícones de terceiros e tiles. IDs repetidos e reaparições de IDs removidos invalidam a importação. Para as demais categorias, pontos coincidentes ou nomes iguais em um raio de uma unidade geram alertas para revisão dentro da mesma categoria. Para meteoritos, a proximidade ou coincidência é esperada e não gera alerta quando os IDs são distintos. O par de Capri que a primeira auditoria sinalizou continua no candidato como dois registros separados.

### Camada de referência

O **YANIS V18** é um candidato para a próxima verificação visual. O [repositório do GTADB](https://github.com/rolux/gtadb.org) autoriza uso dos tiles e orienta trabalhar com uma cópia do repositório. O [LICENSE-DATA da revisão consultada](https://github.com/rolux/gtadb.org/blob/2e9e194b497d7a1a7da4f2288c1065dc0b913e80/LICENSE-DATA) declara CC BY 4.0 para dados e imagens, salvo indicação em contrário. A atribuição inclui Yanis, GTADB e seus colaboradores. É preciso conferir o conteúdo das peças escolhidas e excluir fotografias ou miniaturas de terceiros que porventura façam parte do painel de referência. [Créditos do mosaico YANIS V18](https://gtasauce.com/map/credits)

A [configuração da camada na revisão 2e9e194](https://github.com/rolux/gtadb.org/blob/2e9e194b497d7a1a7da4f2288c1065dc0b913e80/maps/maps.js) descreve uma grade de 32.768 metros com origem no centro e tiles de 256 px. No zoom 2, um tile abrange 64 unidades do Open GTA 6 Map. Todos os 326 pontos do recorte caem no intervalo declarado dos tiles YANIS V18 nesse zoom, em 38 células distintas. Esse teste verifica cobertura e orientação da grade. A inspeção visual de uma amostra sobre a arte está registrada abaixo. A conferência individual em jogo foi dispensada para o recorte inicial por decisão do projeto.

### Inspeção visual no YANIS V18

Na revisão `2e9e194b497d7a1a7da4f2288c1065dc0b913e80`, foram conferidos 38 arquivos JPEG de 256 × 256 no zoom 2, um para cada célula ocupada pelo recorte, e 14 arquivos no zoom 4 para a inspeção de detalhe. Os arquivos vieram do repositório GitHub do GTADB e ficaram fora dos assets da aplicação.

Para recortes no zoom 4, multiplicar `x` e `y` por 16 e dividir por 256, arredondando para baixo, para obter coluna e linha respectivamente. Os arquivos de origem usam o caminho `4/4,<linha>,<coluna>.jpg`. O ponto dentro do tile é o resto da divisão por 256 em cada eixo. A sobreposição foi renderizada no Chromium e inspecionada nos seis pontos abaixo. As observações descrevem a arte comunitária, cuja escala e generalização não permitem identificar cada objeto individual.

| ID na origem | Coordenadas no Open GTA 6 Map | Inspeção sobre o YANIS V18 |
| --- | --- | --- |
| `message-bottle-003` | `422.4, 688.1` | Posição costeira em uma ilhota na região de Key Lento. |
| `message-bottle-006` | `450.3, 657.6` | Posição na extremidade leste de uma faixa de areia na região de Key Lento. |
| `meteorite-020` | `312.53125, 490.28125` | Posição junto a uma ilhota no curso d’água de Capri. A fonte associa o item a um acampamento à beira do rio. |
| `meteorite-022` | `287.59375, 478.9375` | Posição na faixa de areia em Capri, separada de `meteorite-023` por aproximadamente 24 m. |
| `meteorite-023` | `287.875, 478.25` | Posição na mesma praia, um pouco a nordeste de `meteorite-022`. |
| `meteorite-043` | `423.71875, 223.90625` | Posição na margem norte de uma península. A origem cita um barco virado como referência local e não informa a região. |

O [GTABase](https://www.gtabase.com/gta-6/map/?feature=meteorite) e o [GTA Walkthrough](https://gta-walkthrough.com/gta-6-meteorite-locations/#central-leonida) descrevem dois fragmentos junto à festa em Capri: um na transição entre grama e areia e outro junto à linha d’água. As descrições apoiam a decisão de manter os dois IDs separados. A precisão de cada pino ainda requer evidência em jogo, pois existe divergência na direção relativa em outra referência que coloca o terceiro para sudoeste do segundo. [MapPulse — Capri 2](https://mappulse.gg/gta-6/meteorites/meteorite-fragment-capri-2)

A comparação numérica com o NeonBay favorece a ordem nordeste do Open GTA 6 Map. Aplicando `gx = 32x − 16384` e `gy = 16384 − 32y`, `meteorite-022` fica em `(-7181, 1058)` e `meteorite-023` em `(-7172, 1080)`, em metros. O NeonBay mostra `(-7181, 1059)` para [Capri #2](https://neonbay.gg/map?point=cmwzt55gl002onv6y916ir9vl) e `(-7172, 1080)` para [Capri #3](https://neonbay.gg/map?point=cmwzt55gr002qnv6ykjwkcnwp). O segundo par coincide e o primeiro difere em 1 m. A origem independente das coordenadas do NeonBay não foi estabelecida, por isso a concordância corrobora o posicionamento publicado sem comprovar uma coleta distinta no jogo.

Para Key Lento há um [vídeo público de Postmode](https://www.youtube.com/watch?v=gOQGanj5iMg), com [índice das coletas por tempo](https://gta6tldr.com/video/gOQGanj5iMg/all-6-bottled-notes-locations-in-shoeless-keys) e [descrições das ilhas e dos números das garrafas](https://gta6bugs.com/easter-eggs/messages-in-bottles-shoeless-keys). A referência reforça a presença da coleção na região. Os números da narrativa, a ordem do vídeo e os IDs da fonte não devem ser tratados como equivalentes automaticamente. A conferência ainda precisa associar a imagem do mapa em jogo ao objeto coletado. Para a amostra ao norte, falta evidência vinculada ao barco virado de `meteorite-043`. O par de Capri não exige investigação de duplicidade por proximidade. Essa evidência pode vir de capturas ou vídeos públicos que mostrem a posição e a coleta.

### Catálogo em uso

O catálogo ativo está em [src/data/collectibles.json](../src/data/collectibles.json). O modo `--catalog` inclui as **48 categorias** dos grupos Colecionáveis, Atividades, Crimes, Locais e serviços e Outros, na [revisão fefde14](https://github.com/fbritoferreira/gta6/tree/fefde14c996b9592da3d68903b14982ef083363b/public/data). O catálogo integra 8.161 linhas de `locations.json` e 1.021 de `places.json`, totalizando **9.180 pontos** após vincular os dois aliases explícitos `same_as`. Os nomes e IDs dos aliases continuam pesquisáveis. Nenhum par foi consolidado apenas por proximidade. A auditoria sinalizou 115 pares próximos ou coincidentes para referência.

**Operações ilegais** é o rótulo local de `gang` e aparece em **Filtros → Crimes**. São 44 registros na classificação da fonte, que agrupa operações e bases de gangue. `kenton` e `bret` aparecem nos filtros com zero registros. Dos 9.180 pontos, **6.637** pertencem a categorias marcáveis. Os outros 2.543 aparecem no mapa, no checklist e na busca como locais de referência. O total de progresso representa registros marcáveis da fonte, podendo incluir locais alternativos de um mesmo item.

Os 2.463 registros da edição anterior mantêm os mesmos IDs e coordenadas. Todos os pontos estão dentro da cobertura da imagem. Por decisão do projeto, a conferência individual em jogo foi dispensada para a liberação inicial. Para corrigir uma localização, registrar a evidência e a alteração, atualizar a versão do dataset e preservar o ID do colecionável. IDs da demonstração continuam preservados nos backups fora dos contadores do catálogo.

A camada local é um mosaico YANIS V18, © 2025–2026 GTADB.ORG e colaboradores, sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) conforme o [LICENSE-DATA da revisão](https://github.com/rolux/gtadb.org/blob/2e9e194b497d7a1a7da4f2288c1065dc0b913e80/LICENSE-DATA). Foram usados os JPEGs do zoom 2, linhas 2 a 12 e colunas 2 a 9, da revisão `2e9e194b497d7a1a7da4f2288c1065dc0b913e80`. O mosaico foi recortado em `[640, 640, 2520, 3200]` pixels para excluir o painel de referência e codificado em WebP (1880 × 2560). Cada unidade interna equivale a quatro pixels do zoom 2. Os limites da imagem são `x = 160…630` e `y = 160…800`. O download da camada e do catálogo ocorre a partir do próprio aplicativo, que exibe os créditos das duas fontes.

### Reprodução local

Reúna `categories.json`, `locations.json`, `places.json` e `removed.json` da mesma revisão em um diretório local. O importador lê esses arquivos e envia o JSON candidato para a saída padrão e os alertas para a saída de erro. Mantenha a saída fora dos assets da aplicação enquanto a revisão estiver pendente.

```sh
npm run --silent import:data -- fefde14c996b9592da3d68903b14982ef083363b /caminho/da/fonte --catalog > /tmp/leonida-candidate.json
npm run validate:data -- /tmp/leonida-candidate.json
```
