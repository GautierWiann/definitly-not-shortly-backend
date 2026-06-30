import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { SafeBrowsingService } from 'src/safe-browsing/safe-browsing.service';
import { CreateUrlDto } from '../dtos/create-url.dto';
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class SafeUrlPipe implements PipeTransform<CreateUrlDto> {
  constructor(
    private readonly safeBrowsingService: SafeBrowsingService,
    private readonly i18n: I18nService,
  ) { }

  async transform(value: CreateUrlDto): Promise<CreateUrlDto> {
    //vérification si le domaine est frauduleux
    const isSafe = await this.safeBrowsingService.checkUrl(value.originalUrl);

    if (isSafe !== 'SAFE') {
      const message = this.i18n.t('errors.DOMAIN_NOT_SAFE');
      throw new BadRequestException(message);
    }

    return value; // Retourne le DTO
  }
}
