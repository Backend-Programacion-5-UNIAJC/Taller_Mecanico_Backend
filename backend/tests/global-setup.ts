const { execSync } = require('node:child_process');

module.exports = () => {
  require('./setup-env');
  execSync('npx prisma migrate deploy', { stdio: 'pipe', env: process.env });
};