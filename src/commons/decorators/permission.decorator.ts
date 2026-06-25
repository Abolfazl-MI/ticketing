import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../users/models/users.schema';

export const PERMISSIONS_KEY = 'permissions';

/**
 * Attach required role(s) to a route handler.
 *
 * @example
 *   @Permission('support')
 *   @Permission(UserRole.SUPPORT, UserRole.ADMIN)
 */
export const Permission = (...roles: (UserRole | string)[]) =>
  SetMetadata(PERMISSIONS_KEY, roles);
