import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { verifyAuthToken } from '../services/tokenService.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && req.cookies[env.jwtCookieName]) {
    return req.cookies[env.jwtCookieName];
  }
  return null;
}

function createAuthMiddleware({ populate = false } = {}) {
  return asyncHandler(async (req, _res, next) => {
    const token = extractToken(req);
    if (!token) {
      throw new ApiError(401, 'Please sign in to access this resource.');
    }

    const decoded = verifyAuthToken(token);
    let query = User.findById(decoded.sub);

    if (populate) {
      query = query
        .populate('department', 'name code')
        .populate('course', 'name code')
        .populate('semester', 'number label academicYear')
        .populate('section', 'name code');
    } else {
      query = query.select('-passwordHash -resetTokenHash -resetTokenExpiresAt').lean();
    }

    const user = await query;

    if (!user) {
      throw new ApiError(401, 'Your account could not be found. Please sign in again.');
    }

    if (user.status === 'pending') {
      throw new ApiError(403, 'Your faculty account is awaiting administrator approval.');
    }

    if (user.status === 'deactivated') {
      throw new ApiError(403, 'This account has been deactivated.');
    }

    if ((decoded.tokenVersion || 0) !== (user.tokenVersion || 0)) {
      throw new ApiError(401, 'Your session has ended. Please sign in again.');
    }

    req.user = user;
    req.authTokenPayload = decoded;
    next();
  });
}

export const authenticate = createAuthMiddleware({ populate: false });
export const authenticatePopulated = createAuthMiddleware({ populate: true });

export function authorizeRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication is required.'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission to perform this action.'));
    }
    return next();
  };
}

export function blockDemoAdminOnRealUsers(targetUser) {
  return (reqUser) => {
    if (reqUser?.isDemo && targetUser && !targetUser.isDemo) {
      throw new ApiError(
        403,
        'Demonstration administrator accounts cannot modify non-demo production accounts.'
      );
    }
  };
}
