//Error esperado de la api: trae el codigo HTTP y un codigo interno estable.
//Todo lo que No sea un APPError se trata como un error inesperado(500).

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly code: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
    Object.setPrototypeOf(this, new.target.prototype);
  }

  static badRequest(message: string, code = 'VALIDATION_ERROR', details?: unknown): AppError {
    return new AppError(400, message, code, details);
  }

  static unauthorized(message = 'No autorizado', code = 'TOKEN_INVALID'): AppError {
    return new AppError(401, message, code);
  }

  static forbidden(message = 'No tienes permisos para esta accion', code = 'FORBIDDEN_ROLE'): AppError {
    return new AppError(403, message, code);
  }

  static notFound(message: string, code = 'NOT_FOUND'): AppError {
    return new AppError(404, message, code);
  }

  static conflict(message: string, code = 'CONFLICT', details?: unknown): AppError {
    return new AppError(409, message, code, details);
  }
}