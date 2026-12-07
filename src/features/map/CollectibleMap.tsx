import { memo, useEffect, useMemo } from 'react'
import { CRS, divIcon, latLngBounds } from 'leaflet'
import {
  ImageOverlay,
  MapContainer,
  Marker,
  useMapEvents,
  ZoomControl,
} from 'react-leaflet'
import MarkerClusterGroup from 'react-leaflet-cluster'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.css'
import 'leaflet/dist/leaflet.css'
import { BottomSheet } from '../../app/BottomSheet'
import { dataset, mapViewStore, progressStore } from '../../app/data'
import type { getChecklist } from '../checklist/model'
import type { Collected } from '../progress/store'
import type { Dataset } from '../../schemas/dataset'
import { fromLeaflet, getMapBounds, toLeaflet } from './coordinates'
import communityMap from '../../data/yanis-v18.webp'
import { boundsPadding } from './view'

const bounds = getMapBounds(dataset.map)
const panBounds = latLngBounds(bounds).pad(boundsPadding)
const { minZoom, maxZoom, imageBounds } = dataset.map
const artworkBounds = imageBounds
  ? latLngBounds(
      toLeaflet({ x: imageBounds.west, y: imageBounds.south }),
      toLeaflet({ x: imageBounds.east, y: imageBounds.north }),
    )
  : latLngBounds(bounds)

function MapEvents({
  focus,
}: {
  focus: Dataset['collectibles'][number] | undefined
}) {
  const map = useMapEvents({
    moveend() {
      mapViewStore
        .getState()
        .save({ ...fromLeaflet(map.getCenter()), zoom: map.getZoom() })
    },
  })

  useEffect(() => {
    if (focus) {
      const zoom = Math.min(maxZoom, Math.max(map.getZoom(), 3))
      map.setView(toLeaflet(focus.coordinates), zoom, { animate: false })
    }
  }, [focus, map])

  return null
}

const ItemMarker = memo(function ItemMarker({
  item,
  category,
  collected,
  selected,
  select,
}: {
  item: Dataset['collectibles'][number]
  category: Dataset['categories'][number]
  collected: boolean
  selected: boolean
  select: (id: string) => void
}) {
  const icon = useMemo(() => {
    const glyph = document.createElement('span')
    glyph.className = collected ? 'map-glyph map-glyph-done' : 'map-glyph'
    glyph.style.setProperty('--marker-color', category.color)
    if (category.icon === 'square' && !collected)
      glyph.classList.add('map-glyph-square')
    glyph.setAttribute('aria-hidden', 'true')
    if (collected) glyph.textContent = '✓'
    return divIcon({
      html: glyph,
      className: selected ? 'map-marker map-marker-selected' : 'map-marker',
      iconSize: [44, 44],
      iconAnchor: [22, 22],
    })
  }, [category.color, category.icon, collected, selected])
  const position = useMemo(
    () => toLeaflet(item.coordinates),
    [item.coordinates],
  )

  return (
    <Marker
      position={position}
      icon={icon}
      title={item.name}
      autoPanOnFocus={false}
      zIndexOffset={selected ? 1000 : 0}
      eventHandlers={{
        click: () => select(item.id),
        keydown: ({ originalEvent }) => {
          if (originalEvent.key === 'Enter' || originalEvent.key === ' ') {
            originalEvent.preventDefault()
            select(item.id)
          }
        },
      }}
    />
  )
})

type Props = {
  groups: ReturnType<typeof getChecklist>
  collected: Collected
  selectedId: string | null
  focusId: string | null
  onSelect: (id: string | null) => void
  mobile: boolean
}

export function CollectibleMap({
  groups,
  collected,
  selectedId,
  focusId,
  onSelect,
  mobile,
}: Props) {
  const focus = dataset.collectibles.find(({ id }) => id === focusId)
  const selectedGroup = groups.find(({ items }) =>
    items.some(({ id }) => id === selectedId),
  )
  const selected = selectedGroup?.items.find(({ id }) => id === selectedId)
  const view = mapViewStore.getState().view
  const initialView = view
    ? { center: toLeaflet(view), zoom: view.zoom }
    : {
        bounds: artworkBounds,
        boundsOptions: { padding: [12, 12] as [number, number] },
      }
  const isCollected =
    selected && selectedGroup?.category.trackable !== false
      ? Object.hasOwn(collected, selected.id)
      : false

  const markers = groups.flatMap(({ category, items }) =>
    items.map((item) => (
      <ItemMarker
        key={item.id}
        item={item}
        category={category}
        collected={
          category.trackable !== false && Object.hasOwn(collected, item.id)
        }
        selected={selectedId === item.id}
        select={onSelect}
      />
    )),
  )

  return (
    <section aria-label="Mapa de locais" className="min-w-0">
      <div className="overflow-hidden rounded-2xl border border-zinc-800">
        <MapContainer
          {...initialView}
          crs={CRS.Simple}
          minZoom={minZoom}
          maxZoom={maxZoom}
          maxBounds={panBounds}
          maxBoundsViscosity={1}
          scrollWheelZoom={false}
          zoomAnimation={false}
          zoomControl={false}
          className="tracker-map z-0 h-[max(18rem,calc(100dvh-16rem))] md:h-[clamp(19rem,48svh,34rem)]"
        >
          <ZoomControl zoomInTitle="Aproximar" zoomOutTitle="Afastar" />
          <ImageOverlay
            url={communityMap}
            bounds={artworkBounds}
            alt="Mapa comunitário de Leonida"
          />
          <MapEvents focus={focus} />
          {markers.length > 8 ? (
            <MarkerClusterGroup
              animate={false}
              maxClusterRadius={32}
              showCoverageOnHover={false}
              iconCreateFunction={(group: { getChildCount: () => number }) =>
                divIcon({
                  html: String(group.getChildCount()),
                  className: 'tracker-cluster',
                  iconSize: [44, 44],
                })
              }
            >
              {markers}
            </MarkerClusterGroup>
          ) : (
            markers
          )}
        </MapContainer>
      </div>
      {!dataset.metadata.isDemo && (
        <p className="mt-2 text-xs leading-relaxed text-zinc-400">
          Dados:{' '}
          <a
            className="underline"
            href={dataset.metadata.source.url}
            target="_blank"
            rel="noreferrer"
          >
            Open GTA 6 Map
          </a>
          {' · Mapa: '}
          <a
            className="underline"
            href="https://map.gtadb.org/"
            target="_blank"
            rel="noreferrer"
          >
            YANIS V18, GTADB.ORG e colaboradores (recorte local)
          </a>
          {' · '}
          <a
            className="underline"
            href={dataset.metadata.source.licenseUrl}
            target="_blank"
            rel="noreferrer"
          >
            CC BY 4.0
          </a>
        </p>
      )}
      {groups.length === 0 && (
        <p role="status" className="mt-3 text-zinc-300">
          Nenhum item corresponde aos filtros.
        </p>
      )}

      {selected && selectedGroup && (
        <ItemDetails
          item={selected}
          category={selectedGroup.category}
          isCollected={isCollected}
          mobile={mobile}
          onClose={() => onSelect(null)}
        />
      )}
    </section>
  )
}

function ItemDetails({
  item,
  category,
  isCollected,
  mobile,
  onClose,
}: {
  item: Dataset['collectibles'][number]
  category: Dataset['categories'][number]
  isCollected: boolean
  mobile: boolean
  onClose: () => void
}) {
  const content = (
    <>
      <p className="text-sm text-zinc-300">
        {category.name}
        {item.region ? ` · ${item.region}` : ''}
      </p>
      <p className="mt-1 text-xs text-zinc-400">
        {item.sourceId ?? item.id} ·{' '}
        {category.trackable === false
          ? 'Local de referência'
          : isCollected
            ? 'Coletado'
            : 'Pendente'}
      </p>
      {item.description && <p className="mt-3 text-sm">{item.description}</p>}
      {category.trackable !== false && (
        <button
          type="button"
          onClick={() => progressStore.getState().toggleCollected(item.id)}
          className="mt-3 min-h-11 rounded-lg bg-pink-300 px-4 text-sm font-semibold text-zinc-950 hover:bg-pink-200"
        >
          {isCollected ? 'Desmarcar como coletado' : 'Marcar como coletado'}
        </button>
      )}
    </>
  )

  if (mobile) {
    return (
      <BottomSheet
        title={item.name}
        closeLabel="Fechar detalhes"
        onClose={onClose}
      >
        {content}
      </BottomSheet>
    )
  }

  return (
    <section
      aria-labelledby="map-item-name"
      className="mt-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id="map-item-name" className="text-lg font-semibold">
          {item.name}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 shrink-0 rounded-lg px-2 text-sm text-zinc-300 hover:bg-zinc-800"
        >
          Fechar detalhes
        </button>
      </div>
      {content}
    </section>
  )
}
