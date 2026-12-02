import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>('SMTP_HOST');
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS') || this.configService.get<string>('SMTP_KEY');

    if (host && user && pass && !host.includes('your-email')) {
      this.transporter = nodemailer.createTransport({
        host,
        port: Number(this.configService.get<number>('SMTP_PORT', 587)),
        secure: this.configService.get<string>('SMTP_SECURE') === 'true',
        auth: { user, pass },
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 7000,
      });
      this.logger.log('📧 SMTP Transporter initialized successfully');
    } else {
      this.logger.warn(
        '⚠️ SMTP credentials not fully configured. OTP will be printed to terminal console for development testing.',
      );
    }
  }

  async sendOtpEmail(toEmail: string, otpCode: string, type: string = 'REGISTRATION'): Promise<boolean> {
    const fromName = this.configService.get<string>('SMTP_FROM_NAME', 'Warisan Sendok');
    const fromEmail = this.configService.get<string>('SMTP_FROM_EMAIL') || this.configService.get<string>('SMTP_FROM', 'mmamm0403@gmail.com');

    const htmlContent = `
      <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h2 style="color: #7a1523; margin: 0; font-size: 26px;">🥄 Warisan Sendok</h2>
          <p style="color: #64748b; font-size: 14px; margin-top: 4px;">Platform Video Resep Masakan & Edukasi Kuliner Nusantara</p>
        </div>
        <div style="background: #fcedef; border-radius: 8px; padding: 18px; text-align: center; margin-bottom: 20px;">
          <p style="margin: 0; color: #475569; font-size: 14px;">Kode verifikasi OTP untuk ${type === 'REGISTRATION' ? 'Pendaftaran Akun Baru' : 'Masuk Akun'}:</p>
          <h1 style="color: #7a1523; font-size: 38px; letter-spacing: 8px; margin: 12px 0;">${otpCode}</h1>
          <p style="margin: 0; color: #94a3b8; font-size: 12px;">Kode ini hanya berlaku selama 5 menit. Jangan bagikan kepada siapa pun!</p>
        </div>
        <p style="color: #64748b; font-size: 12px; text-align: center; margin-top: 24px;">
          Jika Anda tidak merasa meminta kode ini, silakan abaikan email ini.
        </p>
      </div>
    `;

    if (this.transporter) {
      try {
        await this.transporter.sendMail({
          from: `"${fromName}" <${fromEmail}>`,
          to: toEmail,
          subject: `[${otpCode}] Kode OTP Verifikasi Warisan Sendok`,
          html: htmlContent,
        });
        this.logger.log(`📬 OTP email successfully sent to ${toEmail}`);
        return true;
      } catch (error) {
        this.logger.error(`❌ Failed to send email to ${toEmail}:`, error);
        // Fallback to console
        console.log(`\n========================================`);
        console.log(`🔔 [FALLBACK DEV OTP] To: ${toEmail} | Code: ${otpCode}`);
        console.log(`========================================\n`);
        return true;
      }
    } else {
      // In development mode without SMTP configured
      console.log(`\n========================================`);
      console.log(`🔔 [DEV MODE OTP EMULATOR]`);
      console.log(`To: ${toEmail}`);
      console.log(`Type: ${type}`);
      console.log(`OTP Code: ${otpCode}`);
      console.log(`Expires in: 5 minutes`);
      console.log(`========================================\n`);
      return true;
    }
  }
}

