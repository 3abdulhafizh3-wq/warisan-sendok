import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterRequestOtpDto } from './dto/register-request-otp.dto';
import { RegisterVerifyOtpDto } from './dto/register-verify-otp.dto';
import { LoginDto } from './dto/login.dto';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register/request-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Langkah 1 Registrasi: Minta kode OTP email',
    description: 'Mengirimkan kode OTP 6 digit ke email pendaftar sebelum akun dibuat.',
  })
  @ApiResponse({ status: 200, description: 'Kode OTP berhasil dikirim ke email.' })
  async requestRegisterOtp(@Body() dto: RegisterRequestOtpDto) {
    return this.authService.requestRegisterOtp(dto);
  }

  @Public()
  @Post('register/verify-otp')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Langkah 2 Registrasi: Verifikasi OTP & Aktivasi Akun',
    description: 'Memvalidasi kode OTP 6 digit dan langsung mengaktifkan akun serta mengembalikan JWT token.',
  })
  async verifyRegisterOtp(@Body() dto: RegisterVerifyOtpDto) {
    return this.authService.verifyRegisterOtp(dto);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login email atau username & password' })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cek profil user yang sedang login' })
  async getProfile(@CurrentUser() user: any) {
    return {
      success: true,
      user,
    };
  }
}
