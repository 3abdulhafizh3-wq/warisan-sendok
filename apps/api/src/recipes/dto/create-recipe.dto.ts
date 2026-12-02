import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { DifficultyLevel, RecipeCategory } from '@dapur/database';

export class IngredientItemDto {
  @ApiProperty({ example: 'Bawang Putih', description: 'Nama bahan' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 4, required: false })
  @IsOptional()
  @IsNumber()
  amount?: number;

  @ApiProperty({ example: 'siung', required: false })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiProperty({
    example: 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=500',
    description: 'Foto bahan-bahannya (wajib/opsional per item)',
    required: false,
  })
  @IsOptional()
  @IsString()
  photoUrl?: string;

  @ApiProperty({ example: 'Cincang halus', required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsInt()
  orderIndex?: number;
}

export class GalleryItemDto {
  @ApiProperty({ example: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800' })
  @IsString()
  @IsNotEmpty()
  photoUrl: string;

  @ApiProperty({ example: 'Semua bahan disiapkan rapi', required: false })
  @IsOptional()
  @IsString()
  caption?: string;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsInt()
  orderIndex?: number;
}

export class RecipeStepDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  stepNumber: number;

  @ApiProperty({ example: 'Tumis Bumbu Halus', required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ example: 'Panaskan minyak, tumis bumbu hingga harum dan matang.' })
  @IsString()
  @IsNotEmpty()
  instruction: string;

  @ApiProperty({
    example: 18,
    description: 'Titik detik video di mana step ini diperagakan (contoh: detik ke-18)',
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  videoTimestamp?: number;

  @ApiProperty({ example: 'https://images.unsplash.com/photo-step.jpg', required: false })
  @IsOptional()
  @IsString()
  photoUrl?: string;
}

export class CreateRecipeDto {
  @ApiProperty({ example: 'Nasi Goreng Solaria Smokey Aroma Wok!' })
  @IsString()
  @IsNotEmpty({ message: 'Judul resep tidak boleh kosong' })
  title: string;

  @ApiProperty({
    example: 'Rahasia bumbu nasi goreng harum resto! #resepviral #nasigoreng',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: 'https://res.cloudinary.com/demo/video/upload/sample.mp4',
    description: 'URL file video tutorial resep',
  })
  @IsString()
  @IsNotEmpty({ message: 'URL video tutorial wajib disertakan' })
  videoUrl: string;

  @ApiProperty({
    example: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800',
    description: 'Thumbnail / Cover poster video',
  })
  @IsString()
  @IsNotEmpty({ message: 'Thumbnail video wajib disertakan' })
  thumbnailUrl: string;

  @ApiProperty({ example: 58, description: 'Durasi video dalam detik' })
  @IsInt()
  @Min(1)
  videoDuration: number;

  @ApiProperty({ example: '9:16', required: false, description: 'Format video vertikal ala TikTok' })
  @IsOptional()
  @IsString()
  aspectRatio?: string;

  @ApiProperty({ example: 10, required: false, description: 'Waktu persiapan dalam menit' })
  @IsOptional()
  @IsInt()
  prepTimeMinutes?: number;

  @ApiProperty({ example: 8, required: false, description: 'Waktu memasak dalam menit' })
  @IsOptional()
  @IsInt()
  cookTimeMinutes?: number;

  @ApiProperty({ enum: DifficultyLevel, example: DifficultyLevel.EASY, required: false })
  @IsOptional()
  @IsEnum(DifficultyLevel)
  difficulty?: DifficultyLevel;

  @ApiProperty({ example: 2, required: false, description: 'Jumlah porsi' })
  @IsOptional()
  @IsInt()
  servings?: number;

  @ApiProperty({ enum: RecipeCategory, example: RecipeCategory.MAIN_COURSE, required: false })
  @IsOptional()
  @IsEnum(RecipeCategory)
  category?: RecipeCategory;

  @ApiProperty({ example: 'kuliner', description: 'Jenis buku: kuliner atau roti-kue', required: false })
  @IsOptional()
  @IsString()
  bookType?: string;

  @ApiProperty({ example: 'indonesia', description: 'ID negara asal resep', required: false })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({ example: 'Padang', description: 'Asal daerah / kota masakan', required: false })
  @IsOptional()
  @IsString()
  region?: string;

  @ApiProperty({
    example: ['resepviral', 'nasigoreng', 'masakmudah'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({
    description: 'Daftar bahan-bahan lengkap beserta foto bahannya',
    type: [IngredientItemDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => IngredientItemDto)
  ingredients: IngredientItemDto[];

  @ApiProperty({
    description: 'Foto galeri persiapan / foto meja bahan (Mise en place)',
    type: [GalleryItemDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GalleryItemDto)
  gallery?: GalleryItemDto[];

  @ApiProperty({
    description: 'Langkah instruksi memasak dengan sinkronisasi timestamp video',
    type: [RecipeStepDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecipeStepDto)
  steps?: RecipeStepDto[];
}

