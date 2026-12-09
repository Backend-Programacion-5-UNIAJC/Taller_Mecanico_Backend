import { Role as PrismaRole } from '@prisma/client';

export type Role = PrismaRole | 'ADMIN' | 'MECHANIC' | 'CLIENT';

export interface AuthUser {
  id: number;
  role: 'ADMIN' | 'MECHANIC' | 'CLIENT';
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}