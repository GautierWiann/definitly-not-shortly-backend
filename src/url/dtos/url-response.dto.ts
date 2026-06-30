import { Exclude, Expose } from 'class-transformer';

//on ne renvoit que les informations nécessaires
export class UrlResponseDto {
  @Exclude()
  id: number;

  @Exclude()
  createdAt: Date;

  @Expose()
  originalUrl: string;

  @Expose()
  alias: string;

  @Expose()
  qrCode: string;
}
