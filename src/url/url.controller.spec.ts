import { Test, TestingModule } from '@nestjs/testing';
import { UrlController } from './url.controller';
import { UrlService } from './url.service';
import { I18nService } from 'nestjs-i18n';
import { Response } from 'express';
import { SafeUrlPipe } from './pipes/safe-url.pipe';
import { SafeBrowsingService } from '../safe-browsing/safe-browsing.service';
import { ConflictException } from '@nestjs/common';

describe('UrlController', () => {
  let controller: UrlController;

  const mockUrlService = {
    shorten: jest.fn(),
    findByAlias: jest.fn(),
    findOneByUrl: jest.fn(),
    generateQrCode: jest.fn(),
  };

  const mockI18nService = {
    t: jest.fn((key: string) => key),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UrlController],
      providers: [
        { provide: UrlService, useValue: mockUrlService },
        { provide: I18nService, useValue: mockI18nService },
        SafeUrlPipe,
        // mock du service retournant toujours safe --> on passe la pipe
        {
          provide: SafeBrowsingService,
          useValue: { checkUrl: jest.fn().mockResolvedValue('SAFE') },
        },
      ],
    }).compile();

    controller = module.get<UrlController>(UrlController);
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('shorten', () => {
    it("devrait créer une nouvelle URL si aucun alias n'est fourni", async () => {
      const dto = { originalUrl: 'https://test.com' };
      const response = {
        alias: 'abc',
        originalUrl: 'https://test.com',
        qrCode: 'data:...',
      };

      mockUrlService.findOneByUrl.mockResolvedValue(null);
      mockUrlService.shorten.mockResolvedValue(response);

      const result = await controller.shorten(dto as any);

      expect(mockUrlService.shorten).toHaveBeenCalledWith(dto.originalUrl);
      expect(result.alias).toBe('abc');
    });
  });

  describe('redirect', () => {
    it("devrait retourner l'URL originale si l'alias existe", async () => {
      // On mock le service pour qu'il retourne une URL valide
      mockUrlService.findByAlias.mockResolvedValue({
        originalUrl: 'https://test.com',
      });

      // On appelle le contrôleur sans mockRes
      const result = await controller.redirect('abc');

      // On vérifie que la réponse est bien l'objet attendu
      expect(result).toEqual({ originalUrl: 'https://test.com' });
    });

    it("devrait lancer une ConflictException si l'alias personnalisé est déjà pris", async () => {
      const dto = { originalUrl: 'https://test.com', customAlias: 'taken-alias' };

      mockUrlService.findByAlias.mockResolvedValue({ alias: 'taken-alias' });

      await expect(controller.shorten(dto as any)).rejects.toThrow(ConflictException);
      expect(mockI18nService.t).toHaveBeenCalledWith('errors.ALIAS_TAKEN');
    });

    it("devrait lancer une NotFoundException si l'alias n'existe pas", async () => {
      // On mock le service pour retourner null
      mockUrlService.findByAlias.mockResolvedValue(null);

      // On vérifie que le contrôleur lance bien une exception
      await expect(controller.redirect('nonexistent')).rejects.toThrow(
        'errors.URL_NOT_FOUND',
      );

      expect(mockI18nService.t).toHaveBeenCalledWith('errors.URL_NOT_FOUND');
    });
  });
});
