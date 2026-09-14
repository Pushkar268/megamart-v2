import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(dto: LoginDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            fullName: string;
            scope: "PLATFORM";
            platformRoleName: string;
            tenantId?: undefined;
            roleId?: undefined;
            roleName?: undefined;
            roleScope?: undefined;
            storeIds?: undefined;
        };
    } | {
        accessToken: string;
        user: {
            id: string;
            email: string;
            fullName: string;
            scope: "TENANT";
            tenantId: string | null;
            roleId: string | null;
            roleName: string | undefined;
            roleScope: import("@prisma/client").$Enums.RoleScope | undefined;
            storeIds: string[];
            platformRoleName?: undefined;
        };
    }>;
    changePassword(req: {
        user?: {
            sub?: string;
            userId?: string;
            id?: string;
        };
    }, dto: ChangePasswordDto): Promise<{
        message: string;
    }>;
}
//# sourceMappingURL=auth.controller.d.ts.map