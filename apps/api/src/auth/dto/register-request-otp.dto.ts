import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Length, Matches } from 'class-validator';

export class RegisterRequestOtpDto {
  @ApiProperty({ example: 'chef.baru@gmail.com', description: 'Email pengguna yang akan didaftarkan' })
  @IsEmail({}, { message: 'Format email tidak valid' })
  @IsNotEmpty({ message: 'Email tidak boleh kosong' })
  email: string;

  @ApiProperty({ example: 'chefindo', description: 'Username unik (huruf kecil, angka, underscore)' })
  @IsString()
  @IsNotEmpty({ message: 'Username tidak boleh kosong' })
  @Length(3, 25, { message: 'Username harus antara 3 - 25 karakter' })
  @Matches(/^[a-zA-Z0-9_]+$/, { message: 'Username hanya boleh mengandung huruf, angka, dan underscore' })
  username: string;

  @ApiProperty({ example: 'Chef Indonesia', description: 'Nama tampilan' })
  @IsString()
  @IsNotEmpty({ message: 'Nama tampilan tidak boleh kosong' })
  displayName: string;

  @ApiProperty({ example: 'PasswordKuat123!', required: false, description: 'Kata sandi akun (opsional)' })
  @IsOptional()
  @IsString()
  @Length(6, 100, { message: 'Password minimal 6 karakter' })
  password?: string;
}

