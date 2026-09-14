export declare enum AccessLevelDto {
    NONE = "NONE",
    READ = "READ",
    FULL = "FULL"
}
export declare class UpdateUserAccessDto {
    products?: AccessLevelDto;
    inventory?: AccessLevelDto;
    sales?: AccessLevelDto;
    users?: AccessLevelDto;
    reports?: AccessLevelDto;
    purchaseOrders?: AccessLevelDto;
}
//# sourceMappingURL=update-user-access.dto.d.ts.map