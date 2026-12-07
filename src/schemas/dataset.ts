import { z } from 'zod'

const id = z.string().min(1)
const coordinatesSchema = z.object({ x: z.number(), y: z.number() })

export const categorySchema = z.object({
  id,
  name: z.string().min(1),
  description: z.string().optional(),
  icon: z.string().min(1),
  color: z.string().regex(/^#[\da-f]{6}$/i),
  sortOrder: z.int(),
  group: z.string().min(1).optional(),
  trackable: z.boolean().optional(),
})

export const collectibleSchema = z.object({
  id,
  categoryId: id,
  name: z.string().min(1),
  description: z.string().optional(),
  region: z.string().optional(),
  coordinates: coordinatesSchema,
  imageUrl: z.string().min(1).optional(),
  sourceId: id.optional(),
  sourceUrl: z.httpUrl().optional(),
  requirements: z.array(z.string()).optional(),
  spoiler: z.boolean().optional(),
  aliases: z.array(z.object({ id, name: z.string().min(1) })).optional(),
})

export const mapConfigSchema = z
  .object({
    width: z.number().positive(),
    height: z.number().positive(),
    minZoom: z.number(),
    maxZoom: z.number(),
    imageBounds: z
      .object({
        west: z.number().nonnegative(),
        north: z.number().nonnegative(),
        east: z.number().positive(),
        south: z.number().positive(),
      })
      .optional(),
    tileSize: z.int().positive().optional(),
    tileUrl: z.string().min(1).optional(),
    imageUrl: z.string().min(1).optional(),
    coordinateSystem: z.string().min(1),
  })
  .refine(
    ({ imageBounds, width, height }) =>
      !imageBounds ||
      (imageBounds.west < imageBounds.east &&
        imageBounds.north < imageBounds.south &&
        imageBounds.east <= width &&
        imageBounds.south <= height),
    { path: ['imageBounds'], message: 'Limites da imagem inválidos' },
  )
  .refine(({ minZoom, maxZoom }) => minZoom <= maxZoom, {
    path: ['maxZoom'],
    message: 'O zoom máximo deve ser maior ou igual ao mínimo',
  })

export const datasetSchema = z
  .object({
    metadata: z.discriminatedUnion('isDemo', [
      z.object({
        datasetVersion: z.string().min(1),
        isDemo: z.literal(true),
        label: z.string().min(1),
      }),
      z.object({
        datasetVersion: z.string().min(1),
        isDemo: z.literal(false),
        label: z.string().min(1),
        reviewStatus: z.enum(['candidate', 'community']),
        source: z.object({
          name: z.string().min(1),
          url: z.httpUrl(),
          revision: z.string().min(1),
          license: z.string().min(1),
          licenseUrl: z.httpUrl(),
          attribution: z.string().min(1),
          changes: z.string().min(1),
        }),
      }),
    ]),
    map: mapConfigSchema,
    categories: z.array(categorySchema),
    collectibles: z.array(collectibleSchema),
  })
  .superRefine(({ metadata, categories, collectibles, map }, ctx) => {
    if (
      !metadata.isDemo &&
      metadata.reviewStatus === 'community' &&
      !map.imageBounds
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['map', 'imageBounds'],
        message: 'O mapa comunitário deve indicar a cobertura da imagem',
      })
    }

    const categoryIds = new Set<string>()
    categories.forEach(({ id }, index) => {
      if (categoryIds.has(id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['categories', index, 'id'],
          message: 'ID de categoria duplicado',
        })
      }
      categoryIds.add(id)
    })

    const collectibleIds = new Set<string>()
    collectibles.forEach(({ id, categoryId, coordinates: { x, y } }, index) => {
      if (collectibleIds.has(id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['collectibles', index, 'id'],
          message: 'ID de item duplicado',
        })
      }
      collectibleIds.add(id)

      if (!categoryIds.has(categoryId)) {
        ctx.addIssue({
          code: 'custom',
          path: ['collectibles', index, 'categoryId'],
          message: 'Categoria desconhecida',
        })
      }
      if (x < 0 || x > map.width || y < 0 || y > map.height) {
        ctx.addIssue({
          code: 'custom',
          path: ['collectibles', index, 'coordinates'],
          message: 'Coordenadas fora do mapa',
        })
      }
      const coverage = map.imageBounds
      if (
        coverage &&
        (x < coverage.west ||
          x > coverage.east ||
          y < coverage.north ||
          y > coverage.south)
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['collectibles', index, 'coordinates'],
          message: 'Coordenadas fora da cobertura da imagem',
        })
      }
    })
  })

export type Dataset = z.infer<typeof datasetSchema>
