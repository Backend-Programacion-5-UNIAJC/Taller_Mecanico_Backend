import 'dotenv/config';
import app from './app';
import { prisma } from './lib/prisma';

for (const name of ['DATABASE_URL', 'JWT_SECRET']) {
  if (!process.env[name]) {
    console.error(
      `Falta la variable de entorno ${name}. Revise el archivo .env (o el panel de despliegue).`
    );
    process.exit(1);
  }
}

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

async function shutdown(signal: string) {
  console.log(`Recibida senal ${signal}. Cerrando servidor...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));