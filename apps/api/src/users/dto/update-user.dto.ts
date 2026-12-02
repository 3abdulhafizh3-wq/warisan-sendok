import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, Length } from 'class-validator';

export class UpdateUserDto {
  @ApiProperty({ example: 'Chef Arnold P.', required: false })
  @IsOptional()
  @IsString()
  @Length(2, 50)
  displayName?: string;

  @ApiProperty({ example: 'Berbagi resep masakan Nusantara praktis 🍛', required: false })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiProperty({ example: 'https://images.unsplash.com/avatar.jpg', required: false })
  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @ApiProperty({ example: 'https://images.unsplash.com/cover.jpg', required: false })
  @IsOptional()
  @IsString()
  coverUrl?: string;
}

