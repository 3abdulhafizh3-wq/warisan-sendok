import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Length, Matches } from 'class-validator';

export class RegisterVerifyOtpDto {
  @ApiProperty({ example: 'chef.baru@gmail.com', description: 'Email yang didaftarkan' })
  @IsEmail({}, { message: 'Format email tidak valid' })
  @IsNotEmpty({ message: 'Email tidak boleh kosong' })
  email: string;

  @ApiProperty({ example: '123456', description: 'Kode OTP 6 digit yang dikirim ke email' })
  @IsString()
  @IsNotEmpty({ message: 'Kode OTP tidak boleh kosong' })
  @Length(6, 6, { message: 'Kode OTP harus berupa 6 digit angka' })
  @Matches(/^[0-9]{6}$/, { message: 'Kode OTP harus 6 digit angka numerik' })
  otpCode: string;

  @ApiProperty({ example: 'chefindo', description: 'Username unik' })
  @IsString()
  @IsNotEmpty({ message: 'Username tidak boleh kosong' })
  @Length(3, 25)
  username: string;

  @ApiProperty({ example: 'Chef Indonesia', description: 'Nama tampilan' })
  @IsString()
  @IsNotEmpty({ message: 'Nama tampilan tidak boleh kosong' })
  displayName: string;

  @ApiProperty({ example: 'PasswordKuat123!', required: false })
  @IsOptional()
  @IsString()
  @Length(6, 100)
  password?: string;
}

