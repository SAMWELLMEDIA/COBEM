import { Request, Response, NextFunction } from 'express';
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
export declare function authenticateJwt(req: Request, res: Response, next: NextFunction): void | Response<any, Record<string, any>>;
export declare function requireRoles(...roles: JwtUser['role'][]): (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
//# sourceMappingURL=auth.d.ts.map