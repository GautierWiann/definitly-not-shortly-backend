import {
  IsUrl,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class CreateUrlDto {
  @IsUrl({}, { message: i18nValidationMessage('errors.INVALID_URL') })
  @IsNotEmpty({ message: i18nValidationMessage('errors.REQUIRED_URL') })
  originalUrl: string;

  @IsOptional()
  @IsString()
  @Length(3, 12, { message: i18nValidationMessage('errors.ALIAS_LENGTH') })
  @Matches(/^[a-zA-Z0-9_-]+$/, {
    message: i18nValidationMessage('errors.ALIAS_FORMAT'),
  })
  customAlias?: string;
}
