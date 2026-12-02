import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { RecipesService } from './recipes.service';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { QueryRecipeDto } from './dto/query-recipe.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Recipes (TikTok Video Posts)')
@Controller('recipes')
export class RecipesController {
  constructor(private readonly recipesService: RecipesService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Posting resep baru (Video tutorial + foto bahan-bahannya)',
    description: 'Wajib login. User dapat mengunggah video vertikal tutorial masak dan melampirkan foto bahan-bahan.',
  })
  @ApiResponse({ status: 201, description: 'Resep berhasil diposting' })
  async create(@CurrentUser('id') userId: string, @Body() dto: CreateRecipeDto) {
    return this.recipesService.create(userId, dto);
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Daftar resep (Feed)' })
  async findAll(@Query() query: QueryRecipeDto, @Req() req: Request) {
    const currentUserId = (req.user as any)?.id;
    return this.recipesService.getFeed(query, currentUserId);
  }

  @Public()
  @Get('feed')
  @ApiOperation({
    summary: 'Feed video TikTok (For You, Following, Trending)',
    description: 'Menampilkan feed vertikal ala TikTok. Mendukung infinite scroll dengan pagination.',
  })
  async getFeed(@Query() query: QueryRecipeDto, @Req() req: Request) {
    const currentUserId = (req.user as any)?.id;
    return this.recipesService.getFeed(query, currentUserId);
  }

  @Public()
  @Get(':idOrSlug')
  @ApiOperation({
    summary: 'Detail lengkap resep',
    description: 'Mengambil video tutorial, daftar bahan lengkap dengan foto bahan, galeri, dan langkah video timestamp.',
  })
  async findOne(@Param('idOrSlug') idOrSlug: string, @Req() req: Request) {
    const currentUserId = (req.user as any)?.id;
    return this.recipesService.findOne(idOrSlug, currentUserId);
  }

  @Post(':id/like')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Like / Unlike resep video' })
  async toggleLike(@Param('id') recipeId: string, @CurrentUser('id') userId: string) {
    return this.recipesService.toggleLike(recipeId, userId);
  }

  @Post(':id/bookmark')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bookmark / Simpan resep ke koleksi' })
  async toggleBookmark(
    @Param('id') recipeId: string,
    @CurrentUser('id') userId: string,
    @Body('collectionName') collectionName?: string,
  ) {
    return this.recipesService.toggleBookmark(recipeId, userId, collectionName);
  }

  @Public()
  @Post(':id/view')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mencatat penambahan view video saat ditonton' })
  async recordView(@Param('id') recipeId: string) {
    return this.recipesService.recordView(recipeId);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Hapus postingan resep (hanya pembuat resep)' })
  async delete(@Param('id') recipeId: string, @CurrentUser('id') userId: string) {
    return this.recipesService.delete(recipeId, userId);
  }
}

