import { Exclude, Expose } from 'class-transformer';
import { UrlResponseDto } from './url-response.dto';

//on ne renvoit que les informations nécessaires
export class UrlFullResponseDto extends UrlResponseDto {
  @Expose()
  id: number;

  @Expose()
  createdAt: Date;
}
