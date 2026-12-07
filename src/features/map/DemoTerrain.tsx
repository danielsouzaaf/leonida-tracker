import { Polygon, Polyline, Rectangle } from 'react-leaflet'
import type { LatLngTuple } from 'leaflet'
import { toLeaflet } from './coordinates'

type XY = [number, number]
const path = (points: XY[]) => points.map(([x, y]) => toLeaflet({ x, y }))

const islands = [
  path([
    [8, 17],
    [21, 8],
    [41, 10],
    [55, 22],
    [49, 37],
    [56, 49],
    [42, 64],
    [24, 64],
    [20, 49],
    [9, 43],
    [5, 30],
  ]),
  path([
    [58, 47],
    [72, 40],
    [88, 48],
    [97, 62],
    [91, 75],
    [73, 86],
    [59, 77],
    [64, 66],
    [55, 59],
  ]),
  path([
    [37, 76],
    [44, 72],
    [54, 76],
    [57, 87],
    [47, 94],
    [34, 91],
    [29, 83],
  ]),
]
const parks = [
  path([
    [10, 25],
    [20, 13],
    [31, 14],
    [35, 21],
    [23, 27],
    [14, 34],
  ]),
  path([
    [74, 45],
    [85, 50],
    [91, 58],
    [84, 62],
    [75, 55],
    [67, 54],
  ]),
]
const roads = [
  {
    major: true,
    points: path([
      [13, 39],
      [24, 31],
      [40, 27],
      [42, 39],
      [45, 50],
      [61, 57],
      [74, 65],
      [88, 70],
    ]),
  },
  {
    major: true,
    points: path([
      [29, 14],
      [27, 24],
      [24, 31],
      [28, 46],
      [37, 58],
      [43, 77],
      [49, 87],
    ]),
  },
  {
    major: false,
    points: path([
      [20, 52],
      [28, 46],
      [45, 50],
      [48, 58],
    ]),
  },
  {
    major: false,
    points: path([
      [32, 17],
      [40, 27],
      [48, 31],
    ]),
  },
  {
    major: false,
    points: path([
      [65, 49],
      [69, 57],
      [74, 65],
      [73, 78],
    ]),
  },
  {
    major: false,
    points: path([
      [62, 72],
      [74, 65],
      [84, 59],
      [91, 60],
    ]),
  },
  {
    major: false,
    points: path([
      [37, 82],
      [43, 77],
      [51, 80],
    ]),
  },
]

export function DemoTerrain({
  bounds,
}: {
  bounds: [LatLngTuple, LatLngTuple]
}) {
  return (
    <>
      <Rectangle
        bounds={bounds}
        interactive={false}
        pathOptions={{
          color: '#31505e',
          weight: 1,
          fillColor: '#132632',
          fillOpacity: 1,
        }}
      />
      {islands.map((positions, index) => (
        <Polygon
          key={index}
          positions={positions}
          interactive={false}
          pathOptions={{
            color: '#566e72',
            weight: 1,
            fillColor: '#35484b',
            fillOpacity: 1,
          }}
        />
      ))}
      {parks.map((positions, index) => (
        <Polygon
          key={index}
          positions={positions}
          interactive={false}
          pathOptions={{ stroke: false, fillColor: '#426257', fillOpacity: 1 }}
        />
      ))}
      {roads.map(({ major, points }, index) => (
        <Polyline
          key={index}
          positions={points}
          interactive={false}
          pathOptions={{
            color: major ? '#adb4a1' : '#72847f',
            weight: major ? 2 : 1,
            opacity: 0.9,
          }}
        />
      ))}
    </>
  )
}
