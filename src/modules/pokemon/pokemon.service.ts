import { HttpService } from '@nestjs/axios';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { HttpException, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import type { Cache } from 'cache-manager';

@Injectable()
export class PokemonService {
  private readonly baseUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {
    this.baseUrl = this.configService.get<string>('app.basedUrl')!;

    if (!this.baseUrl) {
      throw new Error(
        'Missing config: app.basedUrl. Please check your .env.yaml file.',
      );
    }
  }

  async getPokemonList(limit: number, page: number, search?: string) {

    if (search) {
      const key = `pokemon-search-${search.toLowerCase()}`;
      const cachedSearch = await this.cacheManager.get(key);
      if (cachedSearch) return cachedSearch;

      try {
        const searchData = await this.searchPokemonByName(search);

        const response = {
          data: [searchData],
          pagination: {
            total: 1,
            page: 1,
            limit,
            totalPages: 1,
            hasMore: false,
            nextPage: null
          }
        };

        await this.cacheManager.set(key, response, 60);
        return response;

      } catch (error) {
        throw new HttpException('Pokemon not found', 404);
      }
    }
    
    const offset = (page - 1) * limit;

    const cacheKey = `pokemon-${limit}-${page}`;
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) return cached;

    try {
      const listUrl = `${this.baseUrl}?limit=${limit}&offset=${offset}`;

      const { data } = await firstValueFrom(this.httpService.get(listUrl));

      const total = data.count;
      const totalPages = Math.ceil(total / limit);

      const results = data.results;

      const detailed = await Promise.all(
        results.map(async (pokemon: any) => {
          const { data: details } = await firstValueFrom(
            this.httpService.get(pokemon.url),
          );

          return {
            name: details.name,
            image: details.sprites.other['official-artwork'].front_default,
            types: details.types.map((t: any) => t.type.name),
            height: details.height,
            weight: details.weight,
          };
        }),
      );

      const response = {
        data: detailed,
        pagination: {
          total,
          page,
          limit,
          totalPages,
          hasMore: page < Math.ceil(total / limit),
          nextPage: page < totalPages ? page + 1 : null
        },
      };

      await this.cacheManager.set(cacheKey, response);

      return response;
    } catch (error) {
      throw new HttpException(
        'Failed to fetch Pokemon data',
        error?.response?.status || 500,
      );
    }
  }

  async getPokemonDetail(name: string) {
    try {
      const url = `${this.baseUrl}/${name.toLowerCase()}`;
      const { data } = await firstValueFrom(this.httpService.get(url));

      return {
        id: data.id,
        name: data.name,
        image: data.sprites.other['official-artwork'].front_default,
        types: data.types.map((t: any) => t.type.name),
        height: data.height,
        weight: data.weight,
        abilities: data.abilities.map((a: any) => a.ability.name),
        stats: data.stats.map((s: any) => ({
          name: s.stat.name,
          base: s.base_stat,
        })),
      };
    } catch (error) {
      throw new HttpException('Pokemon not found', 404);
    }
  }


  async searchPokemonByName(name: string) {
    try {
      const url = `${this.baseUrl}/${name.toLowerCase()}`;

      const { data } = await firstValueFrom(this.httpService.get(url));

      return {
        name: data.name,
        image: data.sprites.other['official-artwork'].front_default,
        types: data.types.map((t: any) => t.type.name),
        height: data.height,
        weight: data.weight,
      };
    } catch (error) {
      throw new HttpException('Pokemon not found', 404);
    }
  }

}
