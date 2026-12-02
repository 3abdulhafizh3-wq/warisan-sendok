import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterRequestOtpDto } from './dto/register-request-otp.dto';
import { RegisterVerifyOtpDto } from './dto/register-verify-otp.dto';
import { LoginDto } from './dto/login.dto';
import { GoogleTokenLoginDto } from './dto/google-token-login.dto';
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
  @ApiOperation({ summary: 'Login email & password lokal' })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Public()
  @Get('google')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({
    summary: 'Login via Google OAuth 2.0 Redirect',
    description: 'Mengalihkan user ke Google Consent Screen. Hanya akun yang sudah terdaftar yang diizinkan masuk.',
  })
  async googleAuth() {
    // Diproses oleh passport GoogleStrategy
  }

  @Public()
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Callback Google OAuth' })
  async googleAuthCallback(@Req() req: any, @Res() res: Response) {
    const authResult = await this.authService.handleGoogleUser(req.user);

    // Redirect ke frontend dengan token di URL query atau cookie
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return res.redirect(
      `${frontendUrl}/auth/callback?token=${authResult.accessToken}&userId=${authResult.user.id}`,
    );
  }

  @Public()
  @Post('google/token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Login Google via ID Token (Frontend Google SDK)',
    description: 'Frontend mengirimkan Google idToken langsung. Sistem memeriksa apakah akun terdaftar dan mengembalikan JWT.',
  })
  async loginWithGoogleToken(@Body() dto: GoogleTokenLoginDto) {
    return this.authService.loginWithGoogleToken(dto);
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

