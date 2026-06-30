import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Url } from './entities/url.entity';
import { UrlController } from './url.controller';
import { UrlService } from './url.service';
import { SafeUrlPipe } from './pipes/safe-url.pipe';
import { SafeBrowsingModule } from '../safe-browsing/safe-browsing.module';

@Module({
  imports: [TypeOrmModule.forFeature([Url]), SafeBrowsingModule],
  controllers: [UrlController],
  providers: [UrlService, SafeUrlPipe],
})
export class UrlModule {}
