import { Request, Response, NextFunction } from 'express';
import { ZodType } from 'zod';
import { AppError } from '../errors/app-error';

export type ValidationSource = 'body' | 'params' | 'query';

// Valida body, params o query con un esquema Zod ANTES de llegar al controlador.
// Reemplaza req.body por la data limpia y guarda params/query parseados en res.locals.
export function validate(schema: ZodType, source: ValidationSource = 'body') {
  return (req: Request, res: Response, next: NextFunction) => {
    const rawData = source === 'query' ? (res.locals.query ?? req.query) : req[source];
    const result = schema.safeParse(rawData ?? {});

    if (!result.success) {
      const details = result.error.issues.map((i) => ({
        campo: i.path.join('.') || source,
        mensaje: i.message,
      }));
      return next(new AppError(400, 'Datos de entrada invalidos', 'VALIDATION_ERROR', details));
    }

    if (source === 'body') {
      req.body = result.data;
    } else if (source === 'query') {
      res.locals.query = result.data;
    } else if (source === 'params') {
      res.locals.params = result.data;
    }

    return next();
  };
}