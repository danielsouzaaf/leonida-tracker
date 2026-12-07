import { z } from 'zod'

const progressEntrySchema = z.object({
  collectibleId: z.string().min(1),
  collectedAt: z.iso.datetime({ offset: true }),
})

export const userProgressSchema = z
  .object({
    schemaVersion: z.literal(1),
    datasetVersion: z.string().min(1),
    collected: z
      .unknown()
      .refine(
        (value) =>
          typeof value !== 'object' ||
          value === null ||
          !Object.hasOwn(value, '__proto__'),
        {
          message: 'O backup contém um identificador reservado.',
        },
      )
      .pipe(z.record(z.string().min(1), progressEntrySchema)),
    updatedAt: z.iso.datetime({ offset: true }),
  })
  .superRefine(({ collected }, ctx) => {
    for (const [id, entry] of Object.entries(collected)) {
      if (id !== entry.collectibleId) {
        ctx.addIssue({
          code: 'custom',
          path: ['collected', id, 'collectibleId'],
          message: 'O ID do item deve corresponder à chave do registro',
        })
      }
    }
  })

export type UserProgress = z.infer<typeof userProgressSchema>
export type Collected = UserProgress['collected']
