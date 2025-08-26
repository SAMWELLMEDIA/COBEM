import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';

export type JwtUser = {
	id: string;
	email: string;
	role: 'ADMIN' | 'DISPATCHER' | 'DRIVER' | 'CUSTOMER';
};

declare global {
	namespace Express {
		interface Request {
			user?: JwtUser;
		}
	}
}

export function authenticateJwt(req: Request, res: Response, next: NextFunction) {
	const header = req.headers.authorization;
	if (!header || !header.startsWith('Bearer ')) {
		return res.status(401).json({ error: 'Missing token' });
	}
	const token = header.slice('Bearer '.length);
	try {
		const payload = jwt.verify(token, config.jwtSecret) as JwtUser;
		req.user = payload;
		return next();
	} catch (err) {
		return res.status(401).json({ error: 'Invalid token' });
	}
}

export function requireRoles(...roles: JwtUser['role'][]) {
	return (req: Request, res: Response, next: NextFunction) => {
		if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
		if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
		next();
	};
}