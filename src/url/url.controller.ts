import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  NotFoundException,
  UseInterceptors,
  ConflictException,
  ClassSerializerInterceptor,
} from '@nestjs/common';
import { UrlService } from './url.service';
import { CreateUrlDto } from './dtos/create-url.dto';
import { SafeUrlPipe } from './pipes/safe-url.pipe';
import { Throttle } from '@nestjs/throttler';
import { UrlResponseDto } from './dtos/url-response.dto';
import { plainToInstance } from 'class-transformer';
import { I18nService } from 'nestjs-i18n';

export const ThrottleLow = () => Throttle({ low: { limit: 10, ttl: 1000 } });
export const ThrottleMedium = () =>
  Throttle({ medium: { limit: 20, ttl: 1000 } });

@Controller('url')
@UseInterceptors(ClassSerializerInterceptor)
export class UrlController {
  constructor(
    private readonly urlService: UrlService,
    private readonly i18n: I18nService,
  ) {}

  // Endpoint pour raccourcir
  @ThrottleLow()
  @Post()
  async shorten(
    @Body(SafeUrlPipe) createUrlDto: CreateUrlDto,
  ): Promise<UrlResponseDto> {
    const { originalUrl, customAlias } = createUrlDto;
    if (customAlias) {
      const available = await this.urlService.findByAlias(customAlias);
      if (available) {
        const message = this.i18n.t('errors.ALIAS_TAKEN');
        throw new ConflictException(message);
      } else {
        const response = await this.urlService.shorten(
          originalUrl,
          customAlias,
        );
        return plainToInstance(UrlResponseDto, response);
      }
    }
    const urlExisting = await this.urlService.findOneByUrl(originalUrl);
    if (!urlExisting) {
      const response = await this.urlService.shorten(originalUrl);
      return plainToInstance(UrlResponseDto, response);
    }
    const qrCode = await this.urlService.generateQrCode(urlExisting.alias);
    return plainToInstance(UrlResponseDto, { ...urlExisting, qrCode });
  }

  // Endpoint de redirection
  @ThrottleMedium()
  @Get(':alias')
  async redirect(@Param('alias') alias: string) {
    const urlEntry = await this.urlService.findByAlias(alias);

    if (!urlEntry) {
      const message = this.i18n.t('errors.URL_NOT_FOUND');
      throw new NotFoundException(message);
    }
    return { originalUrl: urlEntry.originalUrl };
  }
}
