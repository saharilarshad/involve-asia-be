import { HttpModule } from '@nestjs/axios';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { PokemonService } from './pokemon.service';
import { GetPokemonDto } from './dto/get-pokemon.dto';
import { ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';

@ApiTags('Pokemons')
@Controller('pokemons')
export class PokemonController {
  constructor(private readonly pokemonService: PokemonService) { }

  @ApiOperation({ summary: 'Get a list of Pokemons' }) 
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 12 })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search Pokemons by name' })
  @Get()
  getPokemon(@Query() query: GetPokemonDto, @Query('search') search?: string) {
    return this.pokemonService.getPokemonList(query.limit, query.page, search);
  }

  @ApiOperation({ summary: 'Get details of a Pokemon by name' })
  @ApiParam({ name: 'name', type: String, description: 'Name of the Pokemon' })
  @Get(':name')
  getPokemonDetail(@Param('name') name: string) {
    return this.pokemonService.getPokemonDetail(name);
  }

  @ApiOperation({ summary: 'Search a Pokemon by name' })
  @ApiQuery({ name: 'name', required: true, type: String, description: 'Name to search for' })
  @Get('search')
  searchPokemon(@Query('name') name: string) {
    return this.pokemonService.searchPokemonByName(name);
  }
}
