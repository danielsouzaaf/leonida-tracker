import { expect, it } from 'vitest'
import { fromLeaflet, getMapBounds, toLeaflet } from './coordinates'

it('maps the fixture position to Leaflet in north-up order', () => {
  expect(toLeaflet({ x: 20, y: 30 })).toEqual([-30, 20])
})

it('round trips pan positions without losing fractions', () => {
  const point = { x: 20.25, y: 30.5 }
  const [lat, lng] = toLeaflet(point)
  expect(fromLeaflet({ lat, lng })).toEqual(point)
})

it('aligns the overlay corners with the internal dataset grid', () => {
  expect(getMapBounds({ width: 100, height: 80 })).toEqual([
    [-80, 0],
    [0, 100],
  ])
})
