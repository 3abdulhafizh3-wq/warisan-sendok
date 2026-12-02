import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { RegisterRequestOtpDto } from './dto/register-request-otp.dto';
import { RegisterVerifyOtpDto } from './dto/register-verify-otp.dto';
import { LoginDto } from './dto/login.dto';
import { GoogleTokenLoginDto } from './dto/google-token-login.dto';
import { AuthProvider, OtpType } from '@dapur/database';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Tahap 1 Pendaftaran: Minta Kode OTP yang dikirim ke email
   */
  async requestRegisterOtp(dto: RegisterRequestOtpDto) {
    const email = dto.email.toLowerCase().trim();
    const username = dto.username.toLowerCase().trim();

    // 1. Cek apakah email sudah terdaftar
    const existingEmail = await this.prisma.user.findUnique({
      where: { email },
    });
    if (existingEmail) {
      throw new ConflictException('Email sudah terdaftar. Silakan login langsung.');
    }

    // 2. Cek apakah username sudah dipakai
    const existingUsername = await this.prisma.user.findUnique({
      where: { username },
    });
    if (existingUsername) {
      throw new ConflictException('Username sudah digunakan, silakan pilih username lain.');
    }

    // 3. Generate 6 digit angka OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiryMinutes = Number(this.configService.get('OTP_EXPIRY_MINUTES', 5));
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

    // 4. Batalkan OTP lama yang belum terpakai untuk email ini
    await this.prisma.otpVerification.updateMany({
      where: { email, type: OtpType.REGISTRATION, isUsed: false },
      data: { isUsed: true },
    });

    // 5. Simpan OTP baru ke database
    await this.prisma.otpVerification.create({
      data: {
        email,
        code: otpCode,
        type: OtpType.REGISTRATION,
        expiresAt,
        isUsed: false,
      },
    });

    // 6. Kirim email OTP
    await this.mailService.sendOtpEmail(email, otpCode, 'REGISTRATION');

    return {
      success: true,
      message: `Kode OTP berhasil dikirim ke email ${email}. Berlaku selama ${expiryMinutes} menit.`,
      email,
      expiresInMinutes: expiryMinutes,
    };
  }

  /**
   * Tahap 2 Pendaftaran: Verifikasi OTP dan buat Akun
   */
  async verifyRegisterOtp(dto: RegisterVerifyOtpDto) {
    const email = dto.email.toLowerCase().trim();
    const username = dto.username.toLowerCase().trim();

    // 1. Cari OTP aktif terbaru
    const otpRecord = await this.prisma.otpVerification.findFirst({
      where: {
        email,
        type: OtpType.REGISTRATION,
        isUsed: false,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) {
      throw new BadRequestException('Kode OTP tidak ditemukan atau telah kedaluwarsa. Silakan minta kode baru.');
    }

    if (new Date() > otpRecord.expiresAt) {
      await this.prisma.otpVerification.update({
        where: { id: otpRecord.id },
        data: { isUsed: true },
      });
      throw new BadRequestException('Kode OTP telah kedaluwarsa. Silakan minta kode OTP baru.');
    }

    if (otpRecord.attempts >= 5) {
      await this.prisma.otpVerification.update({
        where: { id: otpRecord.id },
        data: { isUsed: true },
      });
      throw new BadRequestException('Terlalu banyak percobaan salah. Silakan minta kode OTP baru.');
    }

    // Cek kecocokan kode
    if (otpRecord.code !== dto.otpCode) {
      await this.prisma.otpVerification.update({
        where: { id: otpRecord.id },
        data: { attempts: { increment: 1 } },
      });
      throw new BadRequestException('Kode OTP salah! Periksa kembali email Anda.');
    }

    // 2. Tandai OTP telah digunakan
    await this.prisma.otpVerification.update({
      where: { id: otpRecord.id },
      data: { isUsed: true },
    });

    // 3. Hash password jika ada
    let passwordHash: string | undefined = undefined;
    if (dto.password) {
      passwordHash = await bcrypt.hash(dto.password, 10);
    }

    // 4. Buat user baru yang sudah terverifikasi
    const user = await this.prisma.user.create({
      data: {
        email,
        username,
        displayName: dto.displayName,
        passwordHash,
        authProvider: AuthProvider.LOCAL,
        isEmailVerified: true,
      },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        role: true,
        createdAt: true,
      },
    });

    // 5. Generate Token
    const tokens = this.generateTokens(user.id, user.email, user.username, user.role);

    return {
      success: true,
      message: 'Registrasi berhasil! Akun Anda telah aktif dan siap digunakan.',
      user,
      ...tokens,
    };
  }

  /**
   * Login Standar menggunakan Email atau Username & Password
   */
  async login(dto: LoginDto) {
    const identifier = (dto.emailOrUsername || dto.email || '')
      .toLowerCase()
      .trim()
      .replace(/^@/, '');

    if (!identifier) {
      throw new BadRequestException('Email atau username tidak boleh kosong');
    }

    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { username: identifier }],
      },
    });

    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    if (!user.passwordHash) {
      throw new UnauthorizedException(
        'Akun ini didaftarkan menggunakan Google Sign-In. Silakan login dengan tombol Google.',
      );
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const tokens = this.generateTokens(user.id, user.email, user.username, user.role);

    return {
      success: true,
      message: 'Login berhasil',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        role: user.role,
      },
      ...tokens,
    };
  }

  /**
   * Google OAuth Callback handler (Untuk alur passport OAuth 2.0)
   */
  async handleGoogleUser(user: any) {
    const tokens = this.generateTokens(user.id, user.email, user.username, user.role);
    return {
      success: true,
      message: 'Login Google berhasil',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        role: user.role,
      },
      ...tokens,
    };
  }

  /**
   * Google Token Login (Memvalidasi Google Token dari frontend Next.js/React)
   * Hanya mengizinkan akun Google yang sudah terdaftar!
   */
  async loginWithGoogleToken(dto: GoogleTokenLoginDto) {
    try {
      // Verifikasi token ke Google tokeninfo endpoint
      const response = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${dto.idToken}`,
      );
      if (!response.ok) {
        throw new UnauthorizedException('Google ID Token tidak valid atau kedaluwarsa');
      }

      const payload = await response.json();
      const email = payload.email?.toLowerCase();
      const googleId = payload.sub;

      if (!email) {
        throw new UnauthorizedException('Gagal mengambil data email dari token Google');
      }

      // Aturan penting: Cek apakah user sudah terdaftar di sistem!
      const existingUser = await this.prisma.user.findFirst({
        where: {
          OR: [{ googleId }, { email }],
        },
      });

      if (!existingUser) {
        throw new UnauthorizedException(
          `Akun Google (${email}) belum terdaftar di sistem kami. Silakan register terlebih dahulu dengan kode OTP!`,
        );
      }

      // Hubungkan googleId jika belum terkait
      if (!existingUser.googleId) {
        await this.prisma.user.update({
          where: { id: existingUser.id },
          data: {
            googleId,
            isEmailVerified: true,
            avatarUrl: existingUser.avatarUrl || payload.picture,
          },
        });
      }

      const tokens = this.generateTokens(
        existingUser.id,
        existingUser.email,
        existingUser.username,
        existingUser.role,
      );

      return {
        success: true,
        message: 'Login Google berhasil',
        user: {
          id: existingUser.id,
          email: existingUser.email,
          username: existingUser.username,
          displayName: existingUser.displayName,
          avatarUrl: existingUser.avatarUrl || payload.picture,
          role: existingUser.role,
        },
        ...tokens,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      this.logger.error('Error verifying Google Token:', error);
      throw new UnauthorizedException('Gagal memverifikasi Google Token');
    }
  }

  private generateTokens(userId: string, email: string, username: string, role: string) {
    const payload = { sub: userId, email, username, role };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET', 'super-secret-jwt-key-default'),
      expiresIn: (this.configService.get<string>('JWT_EXPIRES_IN') || '7d') as any,
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET', 'super-secret-refresh-key-default'),
      expiresIn: (this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '30d') as any,
    });

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
    };
  }
}
