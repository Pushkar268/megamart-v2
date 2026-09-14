export declare const TENANT_ROLE_NAMES: readonly ["TENANT_ADMIN", "TENANT_MANAGER", "STORE_MANAGER", "CASHIER", "INVENTORY_USER", "REPORTING_USER"];
export type TenantRoleName = (typeof TENANT_ROLE_NAMES)[number];
export declare class CreateUserDto {
    fullName: string;
    email: string;
    password: string;
    roleName: TenantRoleName;
    storeIds?: string[];
}
//# sourceMappingURL=create-user.dto.d.ts.map