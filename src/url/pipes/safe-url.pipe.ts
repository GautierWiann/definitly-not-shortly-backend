import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { SafeBrowsingService } from 'src/safe-browsing/safe-browsing.service';
import { CreateUrlDto } from '../dtos/create-url.dto';

@Injectable()
export class SafeUrlPipe implements PipeTransform<CreateUrlDto> {
  constructor(private readonly safeBrowsingService: SafeBrowsingService) {}

  async transform(value: CreateUrlDto): Promise<CreateUrlDto> {
    //vérification si le domaine est frauduleux
    const isSafe = await this.safeBrowsingService.checkUrl(value.originalUrl);

    if (isSafe !== 'SAFE') {
      throw new BadRequestException('URL dangereuse détectée.');
    }

    return value; // Retourne le DTO
  }
}
