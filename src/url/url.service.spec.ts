import { Test, TestingModule } from '@nestjs/testing';
import { UrlService } from './url.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Url } from './entities/url.entity';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';

// Mocks
jest.mock('nanoid', () => ({
  nanoid: jest.fn(() => 'test-alias-123'),
}));

const mockUrlRepository = {
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
};

const mockCacheManager = {
  get: jest.fn(),
  set: jest.fn(),
};

describe('UrlService', () => {
  let service: UrlService;
  let repo: Repository<Url>;

  const mockConfigService = {
  get: jest.fn((key: string) => {
    if (key === 'SHORT_URL_BASE_DOMAIN') return 'http://localhost:3000';
    return null;
  }),
};

beforeEach(async () => {
  const module: TestingModule = await Test.createTestingModule({
    providers: [
      UrlService,
      { provide: getRepositoryToken(Url), useValue: mockUrlRepository },
      { provide: CACHE_MANAGER, useValue: mockCacheManager },
      { provide: ConfigService, useValue: mockConfigService }, // AJOUTEZ CECI
    ],
  }).compile();

    repo = module.get<Repository<Url>>(getRepositoryToken(Url));
  service = module.get<UrlService>(UrlService);
});

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('shorten', () => {
    it('devrait créer une URL courte et la mettre en cache', async () => {
      const dto = { originalUrl: 'https://google.com' };
      const savedUrl = {
        id: 1,
        originalUrl: 'https://google.com',
        alias: 'abcd1234',
      };

      mockUrlRepository.create.mockReturnValue(savedUrl);
      mockUrlRepository.save.mockResolvedValue(savedUrl);
      mockUrlRepository.findOne.mockResolvedValue(null); // Pour la boucle while

      const result = await service.shorten(dto.originalUrl);

      expect(repo.save).toHaveBeenCalled();
      expect(mockCacheManager.set).toHaveBeenCalledTimes(2);
      expect(result).toHaveProperty('qrCode');
      expect(result.alias).toBeDefined();
    });
  });

  describe('findByAlias', () => {
    it("devrait retourner le résultat du cache s'il existe", async () => {
      const cachedData = { id: 1, originalUrl: 'test', alias: 'abc' };
      mockCacheManager.get.mockResolvedValue(cachedData);

      const result = await service.findByAlias('abc');

      expect(mockCacheManager.get).toHaveBeenCalledWith('url:abc');
      expect(result).toEqual(cachedData);
      expect(mockUrlRepository.findOne).not.toHaveBeenCalled();
    });

    it('devrait aller en base si le cache est vide', async () => {
      mockCacheManager.get.mockResolvedValue(null);
      mockUrlRepository.findOne.mockResolvedValue({ alias: 'abc' });

      const result = await service.findByAlias('abc');

      expect(mockUrlRepository.findOne).toHaveBeenCalled();
      expect(result.alias).toBe('abc');
    });
  });

  describe('generateQrCode', () => {
    it('devrait retourner une chaîne base64', async () => {
      const qr = await service.generateQrCode('test');
      expect(qr).toContain('data:image/png;base64');
    });
  });
});
