import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({ example: 'Wah resepnya simpel banget, besok mau langsung coba!' })
  @IsString()
  @IsNotEmpty({ message: 'Isi komentar tidak boleh kosong' })
  content: string;

  @ApiProperty({
    example: 34,
    description: 'Timestamp detik pada video saat komentar ditulis (opsional)',
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  videoTimestamp?: number;

  @ApiProperty({
    example: 'clx...parent-comment-id',
    description: 'ID komentar induk jika membalas komentar orang lain (nested reply)',
    required: false,
  })
  @IsOptional()
  @IsString()
  parentId?: string;
}

