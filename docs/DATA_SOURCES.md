# Fontes de dados e mapa

Investigação realizada em 6 de dezembro de 2026. A base técnica pode avançar com a [fixture demonstrativa](../tests/fixtures/demo-dataset.json). A importação real fica pendente da revisão da procedência dos registros, da validação de uma amostra no jogo e da escolha de um mapa compatível com permissões documentadas.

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
5. Gerar JSON estático validado. Incorporar somente campos e assets com origem e autorização documentadas. Até essa aprovação, desenvolver com a fixture demonstrativa.

## Auditoria do candidato de produção

Em 6 de dezembro de 2026, o importador foi executado com os três JSON públicos do [Open GTA 6 Map na revisão fefde14](https://github.com/fbritoferreira/gta6/tree/fefde14c996b9592da3d68903b14982ef083363b/public/data). Foram lidos 8.161 locais de origem. O recorte de teste contém seis registros de mensagens em garrafas e 320 de meteoritos, sem IDs repetidos. Esses números medem a cobertura da revisão examinada. Como comparação editorial, o GTABase lista [seis garrafas](https://www.gtabase.com/gta-6/map/?feature=message-bottle) e [321 meteoritos](https://www.gtabase.com/gta-6/map/?feature=meteorite). A diferença indica cobertura divergente e não identifica, por si só, qual registro está faltando ou sobrando.

Cada ID interno usa `open-gta6-map:<id-da-origem>`, sem incorporar o nome, as coordenadas, a categoria ou a revisão. O campo `sourceId` guarda o ID original. A metadata registra revisão, licença, atribuição e alterações. O adaptador retém nomes, áreas e coordenadas, seleciona as categorias solicitadas e omite descrições, screenshots, ícones de terceiros e tiles. IDs repetidos e reaparições de IDs removidos invalidam a importação. Para itens da mesma categoria, pontos coincidentes ou nomes iguais em um raio de uma unidade geram alertas para revisão. Na auditoria, `meteorite-022` e `meteorite-023` ficaram a cerca de 0,74 unidade (24 m pela escala da fonte). Ambos permanecem no arquivo candidato até conferência.

### Camada de referência

O **YANIS V18** é um candidato para a próxima verificação visual. O [repositório do GTADB](https://github.com/rolux/gtadb.org) autoriza uso dos tiles e orienta trabalhar com uma cópia do repositório. O [LICENSE-DATA da revisão consultada](https://github.com/rolux/gtadb.org/blob/2e9e194b497d7a1a7da4f2288c1065dc0b913e80/LICENSE-DATA) declara CC BY 4.0 para dados e imagens, salvo indicação em contrário. A atribuição inclui Yanis, GTADB e seus colaboradores. É preciso conferir o conteúdo das peças escolhidas e excluir fotografias ou miniaturas de terceiros que porventura façam parte do painel de referência. [Créditos do mosaico YANIS V18](https://gtasauce.com/map/credits)

A [configuração da camada na revisão 2e9e194](https://github.com/rolux/gtadb.org/blob/2e9e194b497d7a1a7da4f2288c1065dc0b913e80/maps/maps.js) descreve uma grade de 32.768 metros com origem no centro e tiles de 256 px. No zoom 2, um tile abrange 64 unidades do Open GTA 6 Map. Todos os 326 pontos do recorte caem no intervalo declarado dos tiles YANIS V18 nesse zoom, em 38 células distintas. Esse teste verifica cobertura e orientação da grade. A validação do ponto sobre a arte e a conferência de uma amostra em jogo, inclusive do par de meteoritos, seguem pendentes.

### Reprodução local

Reúna `categories.json`, `locations.json` e `removed.json` da mesma revisão em um diretório local. O importador lê esses arquivos e envia o JSON candidato para a saída padrão e os alertas para a saída de erro. Mantenha a saída fora dos assets da aplicação enquanto a revisão estiver pendente.

```sh
npm run --silent import:data -- fefde14c996b9592da3d68903b14982ef083363b /caminho/da/fonte bottle meteorite > /tmp/leonida-candidate.json
npm run validate:data -- /tmp/leonida-candidate.json
```
