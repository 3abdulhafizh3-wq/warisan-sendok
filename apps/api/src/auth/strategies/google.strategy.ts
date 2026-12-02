import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      clientID: configService.get<string>('GOOGLE_CLIENT_ID', 'placeholder-google-client-id'),
      clientSecret: configService.get<string>('GOOGLE_CLIENT_SECRET', 'placeholder-google-secret'),
      callbackURL: configService.get<string>(
        'GOOGLE_CALLBACK_URL',
        'http://localhost:4000/api/auth/google/callback',
      ),
      scope: ['email', 'profile'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: VerifyCallback,
  ): Promise<any> {
    const { id, emails, displayName, photos } = profile;
    const email = emails?.[0]?.value?.toLowerCase();

    if (!email) {
      return done(new UnauthorizedException('Email Google tidak ditemukan'), false);
    }

    // Aturan pengguna: "dia login pakai akun google yg udah kedaftar bukan asal isi"
    // Check if user exists in database
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ googleId: id }, { email }],
      },
    });

    if (!existingUser) {
      // Tolak jika belum terdaftar
      return done(
        new UnauthorizedException(
          `Akun Google (${email}) belum terdaftar di sistem. Silakan daftarkan akun Anda terlebih dahulu dengan verifikasi OTP.`,
        ),
        false,
      );
    }

    // If registered but googleId not yet linked, link it now
    if (!existingUser.googleId) {
      await this.prisma.user.update({
        where: { id: existingUser.id },
        data: {
          googleId: id,
          isEmailVerified: true,
          avatarUrl: existingUser.avatarUrl || photos?.[0]?.value,
        },
      });
    }

    done(null, existingUser);
  }
}

