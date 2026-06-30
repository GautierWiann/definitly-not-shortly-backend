import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class SafeBrowsingService {
  private readonly logger = new Logger(SafeBrowsingService.name);
  private readonly API_KEY: string;
  private readonly ENDPOINT = `https://safebrowsing.googleapis.com/v4/threatMatches:find`;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.API_KEY = this.configService.get<string>('GOOGLE_API_KEY');
  }

  async checkUrl(url: string): Promise<'SAFE' | 'UNSAFE' | 'UNSURE'> {
    try {
      const payload = {
        client: {
          clientId: 'mon-raccourcisseur-url',
          clientVersion: '1.0.0',
        },
        threatInfo: {
          threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING'],
          platformTypes: ['ANY_PLATFORM'],
          threatEntryTypes: ['URL'],
          threatEntries: [{ url: url }],
        },
      };

      const response = await firstValueFrom(
        this.httpService.post(`${this.ENDPOINT}?key=${this.API_KEY}`, payload),
      );

      // Si il y a des matches --> url dangereuse
      if (response.data.matches && response.data.matches.length > 0) {
        return 'UNSAFE';
      }

      return 'SAFE';
    } catch (error) {
      const detail =
        (error as any)?.response?.data ??
        (error as Error)?.message ??
        String(error);
      this.logger.error('Erreur API Safe Browsing v4', detail);
      return 'UNSURE';
    }
  }
}
