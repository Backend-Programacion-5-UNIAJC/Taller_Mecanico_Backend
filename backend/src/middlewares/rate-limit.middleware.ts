import rateLimit from 'express-rate-limit';
import { AppError } from '../errors/app-error';

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(
      new AppError(
        429,
        'Demasiados intentos de inicio de sesion. Intenta de nuevo mas tarde',
        'TOO_MANY_LOGIN_ATTEMPTS'
      )
    );
  },
});