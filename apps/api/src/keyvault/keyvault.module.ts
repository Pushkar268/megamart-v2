import { Global, Module } from '@nestjs/common';
import { KeyVaultService } from './keyvault.service';

/**
 * KeyVaultModule — @Global so any module can inject KeyVaultService
 * without needing to import this module explicitly.
 */
@Global()
@Module({
  providers: [KeyVaultService],
  exports: [KeyVaultService],
})
export class KeyVaultModule {}
