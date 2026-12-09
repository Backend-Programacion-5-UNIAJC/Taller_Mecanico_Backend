import { z } from 'zod';

// Evita que /recurso/abc o /recurso/-1 lleguen a la base de datos.
export const idParamSchema = z.object({
  id: z.coerce
    .number({ error: 'id debe ser un numero' })
    .int('id debe ser un entero')
    .positive('id debe ser mayor que 0'),
});

export const paginationQuerySchema = z.object({
  search: z.string().trim().optional(),
  page: z.coerce
    .number({ error: 'page debe ser un numero' })
    .int('page debe ser un entero')
    .min(1, 'page debe ser mayor o igual a 1')
    .default(1),
  limit: z.coerce
    .number({ error: 'limit debe ser un numero' })
    .int('limit debe ser un entero')
    .min(1, 'limit debe ser mayor o igual a 1')
    .max(100, 'limit no puede superar 100')
    .default(20),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;