import { Module } from '@nestjs/common';
import { PokemonController } from './pokemon.controller';
import { PokemonService } from './pokemon.service';
import { HttpModule } from '@nestjs/axios';
import { CacheModule } from '@nestjs/cache-manager';
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [HttpModule,
    CacheModule.register({
      ttl: 60, // cache for 60 seconds
    }),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60,      // time window in seconds
          limit: 30,    // max requests in that window
        },
      ],
    })
  ],
  controllers: [PokemonController],
  providers: [PokemonService]
})
export class PokemonModule { }
