import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Taller Mecánico',
      version: '1.0.0',
      description:
        'Documentación oficial de la API REST del Taller Mecánico (autenticación JWT, mecánicos, vehículos y órdenes de servicio).',
    },
    servers: [
      {
        url: '/',
        description: 'Servidor actual (local o despliegue público)',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Ingresa solo el token JWT (sin la palabra Bearer).',
        },
      },
      parameters: {
        IdParam: {
          name: 'id',
          in: 'path',
          required: true,
          description: 'Identificador numérico entero positivo del recurso',
          schema: {
            type: 'integer',
            minimum: 1,
            example: 1,
          },
        },
      },
      responses: {
        ValidationError: {
          description: 'Error de validación en los datos enviados o en parámetros',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: {
                  code: 'VALIDATION_ERROR',
                  message: 'Datos de entrada invalidos',
                  details: [
                    {
                      campo: 'email',
                      mensaje: 'email no es valido',
                    },
                  ],
                },
              },
            },
          },
        },
        Unauthorized: {
          description: 'No autenticado: token JWT ausente, inválido o expirado',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: {
                  code: 'TOKEN_MISSING',
                  message: 'Token no proporcionado',
                  details: null,
                },
              },
            },
          },
        },
        Forbidden: {
          description: 'Prohibido: el usuario no tiene permisos o no es propietario del recurso',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: {
                  code: 'FORBIDDEN_ROLE',
                  message: 'No tienes permisos para esta accion',
                  details: null,
                },
              },
            },
          },
        },
        NotFound: {
          description: 'Recurso no encontrado',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: {
                  code: 'NOT_FOUND',
                  message: 'Registro no encontrado',
                  details: null,
                },
              },
            },
          },
        },
        Conflict: {
          description: 'Conflicto con el estado actual o relaciones en base de datos',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: {
                  code: 'CONFLICT',
                  message: 'El registro ya existe o tiene dependencias asociadas',
                  details: null,
                },
              },
            },
          },
        },
        TooManyRequests: {
          description: 'Demasiadas solicitudes en un período de tiempo',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: {
                  code: 'TOO_MANY_LOGIN_ATTEMPTS',
                  message: 'Demasiados intentos de inicio de sesion. Intenta de nuevo mas tarde',
                },
              },
            },
          },
        },
      },
      schemas: {
        Error: {
          type: 'object',
          required: ['error'],
          properties: {
            error: {
              type: 'object',
              required: ['code', 'message'],
              properties: {
                code: {
                  type: 'string',
                  example: 'VALIDATION_ERROR',
                },
                message: {
                  type: 'string',
                  example: 'Error de validacion en los datos enviados',
                },
                details: {
                  nullable: true,
                  example: null,
                },
              },
            },
          },
        },
        RegisterRequest: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: {
              type: 'string',
              minLength: 2,
              example: 'Carlos Mendoza',
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'carlos.mendoza@taller.com',
            },
            password: {
              type: 'string',
              minLength: 8,
              example: 'ClaveSegura123',
            },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'mecanico1@taller.com',
            },
            password: {
              type: 'string',
              minLength: 1,
              example: 'ClaveSegura123',
            },
          },
        },
        UserProfile: {
          type: 'object',
          required: ['id', 'name', 'email', 'role'],
          properties: {
            id: {
              type: 'integer',
              example: 1,
            },
            name: {
              type: 'string',
              example: 'Carlos Mendoza',
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'carlos.mendoza@taller.com',
            },
            role: {
              type: 'string',
              enum: ['ADMIN', 'MECHANIC', 'CLIENT'],
              example: 'MECHANIC',
            },
          },
        },
        AuthResponse: {
          type: 'object',
          required: ['token', 'user'],
          properties: {
            token: {
              type: 'string',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            },
            user: {
              $ref: '#/components/schemas/UserProfile',
            },
          },
        },
        Mechanic: {
          type: 'object',
          required: ['id', 'name', 'specialty', 'email'],
          properties: {
            id: {
              type: 'integer',
              example: 1,
            },
            name: {
              type: 'string',
              minLength: 2,
              example: 'Javier Rojas',
            },
            specialty: {
              type: 'string',
              minLength: 2,
              example: 'Frenos y suspensión',
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'javier.rojas@taller.com',
            },
            userId: {
              type: 'integer',
              nullable: true,
              example: 2,
            },
          },
        },
        CreateMechanicRequest: {
          type: 'object',
          required: ['name', 'specialty', 'email'],
          properties: {
            name: {
              type: 'string',
              minLength: 2,
              example: 'Javier Rojas',
            },
            specialty: {
              type: 'string',
              minLength: 2,
              example: 'Frenos y suspensión',
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'javier.rojas@taller.com',
            },
            userId: {
              type: 'integer',
              minimum: 1,
              nullable: true,
              example: 2,
            },
          },
        },
        UpdateMechanicRequest: {
          type: 'object',
          minProperties: 1,
          properties: {
            name: {
              type: 'string',
              minLength: 2,
              example: 'Javier Rojas',
            },
            specialty: {
              type: 'string',
              minLength: 2,
              example: 'Alineación y balanceo',
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'javier.rojas@taller.com',
            },
            userId: {
              type: 'integer',
              minimum: 1,
              nullable: true,
              example: 2,
            },
          },
        },
        Vehicle: {
          type: 'object',
          required: ['id', 'plate', 'brand', 'model', 'ownerName'],
          properties: {
            id: {
              type: 'integer',
              example: 1,
            },
            plate: {
              type: 'string',
              minLength: 3,
              maxLength: 15,
              example: 'ABC123',
            },
            brand: {
              type: 'string',
              minLength: 2,
              example: 'Mazda',
            },
            model: {
              type: 'string',
              minLength: 1,
              example: 'CX-30',
            },
            ownerName: {
              type: 'string',
              minLength: 2,
              example: 'Laura Gómez',
            },
          },
        },
        CreateVehicleRequest: {
          type: 'object',
          required: ['plate', 'brand', 'model', 'ownerName'],
          properties: {
            plate: {
              type: 'string',
              minLength: 3,
              maxLength: 15,
              example: 'ABC123',
            },
            brand: {
              type: 'string',
              minLength: 2,
              example: 'Mazda',
            },
            model: {
              type: 'string',
              minLength: 1,
              example: 'CX-30',
            },
            ownerName: {
              type: 'string',
              minLength: 2,
              example: 'Laura Gómez',
            },
          },
        },
        UpdateVehicleRequest: {
          type: 'object',
          minProperties: 1,
          properties: {
            plate: {
              type: 'string',
              minLength: 3,
              maxLength: 15,
              example: 'ABC123',
            },
            brand: {
              type: 'string',
              minLength: 2,
              example: 'Mazda',
            },
            model: {
              type: 'string',
              minLength: 1,
              example: 'CX-30',
            },
            ownerName: {
              type: 'string',
              minLength: 2,
              example: 'Laura Gómez',
            },
          },
        },
        ServiceOrder: {
          type: 'object',
          required: ['id', 'vehicleId', 'description', 'status'],
          properties: {
            id: {
              type: 'integer',
              example: 10,
            },
            vehicleId: {
              type: 'integer',
              example: 1,
            },
            mechanicId: {
              type: 'integer',
              nullable: true,
              example: 1,
            },
            description: {
              type: 'string',
              minLength: 3,
              example: 'Cambio de pastillas de freno delanteras y revisión de líquidos',
            },
            status: {
              type: 'string',
              enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
              example: 'IN_PROGRESS',
            },
          },
        },
        CreateServiceOrderRequest: {
          type: 'object',
          required: ['vehicleId', 'description'],
          properties: {
            vehicleId: {
              type: 'integer',
              minimum: 1,
              example: 1,
            },
            mechanicId: {
              type: 'integer',
              minimum: 1,
              nullable: true,
              example: 1,
            },
            description: {
              type: 'string',
              minLength: 3,
              example: 'Cambio de pastillas de freno delanteras y revisión de líquidos',
            },
            status: {
              type: 'string',
              enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
              example: 'PENDING',
            },
          },
        },
        UpdateServiceOrderRequest: {
          type: 'object',
          minProperties: 1,
          properties: {
            mechanicId: {
              type: 'integer',
              minimum: 1,
              nullable: true,
              example: 1,
            },
            description: {
              type: 'string',
              minLength: 3,
              example: 'Cambio de batería y escaneo electrónico completo',
            },
            status: {
              type: 'string',
              enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
              example: 'COMPLETED',
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);