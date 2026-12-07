import type { LatLngTuple } from 'leaflet'

export type Point = { x: number; y: number }

export function toLeaflet({ x, y }: Point): LatLngTuple {
  return [-y, x]
}

export function fromLeaflet({ lat, lng }: { lat: number; lng: number }): Point {
  return { x: lng, y: -lat }
}

export function getMapBounds({
  width,
  height,
}: {
  width: number
  height: number
}): [LatLngTuple, LatLngTuple] {
  return [toLeaflet({ x: 0, y: height }), [0, width]]
}
