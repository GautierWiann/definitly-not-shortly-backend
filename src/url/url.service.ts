import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { Url } from './entities/url.entity';
import { nanoid } from 'nanoid';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import * as qrcode from 'qrcode';
import { UrlFullResponseDto } from './dtos/url-full-response.dto';
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class UrlService {
  constructor(
    @InjectRepository(Url)
    private urlRepository: Repository<Url>,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private configService: ConfigService,
    private readonly i18n: I18nService,
  ) { }

  async shorten(
    originalUrl: string,
    customAlias?: string,
  ): Promise<UrlFullResponseDto> {
    let isUnique = false;
    let alias: string = customAlias || '';

    //génération alias et vérification s'il n'est pas déjà pris
    while (!isUnique && !customAlias) {
      alias = nanoid(8);
      const aliasUsed = await this.findByAlias(alias);
      if (!aliasUsed) isUnique = true;
    }
    //création en bdd de l'url
    let newUrl = this.urlRepository.create({ originalUrl, alias });
    newUrl = await this.urlRepository.save(newUrl);
    const qrCode = await this.generateQrCode(alias);

    //caching de l'url
    await this.cacheManager.set(`url:${alias}`, newUrl, 3600000);
    await this.cacheManager.set(`qrCode:${alias}`, qrCode, 3600000);
    return { ...newUrl, qrCode };
  }

  async findByAlias(alias: string): Promise<Url | null> {
    //on vérifie si l'alias est en cache
    const cachedUrl = await this.cacheManager.get<Url>(`url:${alias}`);
    if (cachedUrl) return cachedUrl;
    return await this.urlRepository.findOne({ where: { alias: alias } });
  }

  async findOneByUrl(url: string): Promise<Url | null> {
    return this.urlRepository.findOne({ where: { originalUrl: url } });
  }

  //génère une image encodée en base64 à partir du texte
  async generateQrCode(alias: string): Promise<string> {
    const cachedQrCode = await this.cacheManager.get<string>(`qrCode:${alias}`);
    if (cachedQrCode) return cachedQrCode;
    try {
      return await qrcode.toDataURL(
        `${this.configService.get<string>('FRONTEND')}${alias}`,
      );
    } catch (err) {
      const message = this.i18n.t('errors.QRCODE');
      throw new Error(message);
    }
  }
}
