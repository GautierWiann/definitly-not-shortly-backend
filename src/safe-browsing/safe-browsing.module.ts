import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { SafeBrowsingService } from './safe-browsing.service';

@Module({
  imports: [
    HttpModule.register({
      timeout: 5000, // Timeout de 5 secondes pour ne pas bloquer l'utilisateur
      maxRedirects: 5,
    }),
  ],
  providers: [SafeBrowsingService],
  exports: [SafeBrowsingService],
})
export class SafeBrowsingModule {}
