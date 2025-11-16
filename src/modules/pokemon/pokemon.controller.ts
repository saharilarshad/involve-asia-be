import { HttpModule } from '@nestjs/axios';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { PokemonService } from './pokemon.service';
import { GetPokemonDto } from './dto/get-pokemon.dto';
import { ApiQuery } from '@nestjs/swagger';

@Controller('pokemons')
export class PokemonController {
  constructor(private readonly pokemonService: PokemonService) { }

  @ApiQuery({ name: 'limit', required: false, type: Number, example: 12 })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @Get()
  getPokemon(@Query() query: GetPokemonDto, @Query('search') search?: string) {
    return this.pokemonService.getPokemonList(query.limit, query.page, search);
  }


  @Get(':name')
  getPokemonDetail(@Param('name') name: string) {
    return this.pokemonService.getPokemonDetail(name);
  }

  @Get('search')
  searchPokemon(@Query('name') name: string) {
    return this.pokemonService.searchPokemonByName(name);
  }
}
