import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { RecipeCategory } from '@dapur/database';

export enum FeedType {
  FOR_YOU = 'for_you',
  FOLLOWING = 'following',
  TRENDING = 'trending',
}

export class QueryRecipeDto {
  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiProperty({ required: false, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;

  @ApiProperty({ required: false, enum: FeedType, default: FeedType.FOR_YOU })
  @IsOptional()
  @IsEnum(FeedType)
  feed?: FeedType = FeedType.FOR_YOU;

  @ApiProperty({ required: false, enum: RecipeCategory })
  @IsOptional()
  @IsEnum(RecipeCategory)
  category?: RecipeCategory;

  @ApiProperty({ required: false, description: 'Cari berdasarkan judul atau tag' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ required: false, description: 'Filter by hashtag tanpa tanda #' })
  @IsOptional()
  @IsString()
  tag?: string;

  @ApiProperty({ required: false, description: 'Filter jenis buku: kuliner atau roti-kue' })
  @IsOptional()
  @IsString()
  bookType?: string;

  @ApiProperty({ required: false, description: 'Filter negara asal resep' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({ required: false, description: 'Filter daerah asal resep' })
  @IsOptional()
  @IsString()
  region?: string;
}

