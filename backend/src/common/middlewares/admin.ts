import { FastifyRequest } from 'fastify';
import { supabase } from '../../db/client.js';
import { AppError } from '../errors/AppError.js';

/**
 * The role stored in a login token stays valid for the token's whole life
 * (7 days), so admin actions re-check the role in the database. Answers are
 * cached briefly to keep admin pages fast.
 */
const CACHE_MS = 60_000;
const roleCache = new Map<string, { isAdmin: boolean; expires: number }>();

async function isAdminInDatabase(userId: string): Promise<boolean> {
  const cached = roleCache.get(userId);
  if (cached && cached.expires > Date.now()) return cached.isAdmin;

  const { data, error } = await supabase
    .from('users')
    .select('role')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;

  const isAdmin = data?.role === 'admin';
  roleCache.set(userId, { isAdmin, expires: Date.now() + CACHE_MS });
  return isAdmin;
}

export async function assertAdmin(request: FastifyRequest): Promise<void> {
  const user = request.user;
  if (user?.role !== 'admin' || !(await isAdminInDatabase(user.userId))) {
    throw AppError.forbidden('Admin access required');
  }
}

/** Forget a cached answer, e.g. after a user is deleted. */
export function forgetAdminRole(userId: string): void {
  roleCache.delete(userId);
}
