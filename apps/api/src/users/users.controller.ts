import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Users & Creators')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Ambil profil akun saya beserta total stats resep & followers' })
  async getMe(@CurrentUser('id') userId: string) {
    return this.usersService.getMe(userId);
  }

  @Patch('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update profil (nama, bio, foto avatar)' })
  async updateProfile(@CurrentUser('id') userId: string, @Body() dto: UpdateUserDto) {
    return this.usersService.updateProfile(userId, dto);
  }

  @Get('me/bookmarks')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Daftar resep yang disimpan / difavoritkan saya' })
  async getMyBookmarks(@CurrentUser('id') userId: string) {
    return this.usersService.getMyBookmarks(userId);
  }

  @Public()
  @Get(':username')
  @ApiOperation({ summary: 'Profil publik creator beserta galeri video resepnya' })
  async getPublicProfile(@Param('username') username: string, @Req() req: Request) {
    const currentUserId = (req.user as any)?.id;
    return this.usersService.getPublicProfile(username, currentUserId);
  }

  @Post(':id/follow')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Follow / Unfollow creator' })
  async toggleFollow(@Param('id') targetUserId: string, @CurrentUser('id') currentUserId: string) {
    return this.usersService.toggleFollow(targetUserId, currentUserId);
  }
}

