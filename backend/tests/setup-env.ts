require('dotenv').config({ quiet: true });

const url =
  process.env.DATABASE_URL ||
  process.env.DATABASE_URL_TEST ||
  'postgresql://taller_mecanico:taller123@localhost:5432/tallermeca123DB_test';

if (!new URL(url).pathname.endsWith('_test')) {
  throw new Error('La base de datos de pruebas debe terminar en _test');
}

process.env.DATABASE_URL = url;
process.env.JWT_SECRET = process.env.JWT_SECRET || 'secreto-solo-para-pruebas-taller';
process.env.CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5500';
process.env.NODE_ENV = process.env.NODE_ENV || 'test';