import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Ambil profil user saat ini
   */
  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        bio: true,
        avatarUrl: true,
        coverUrl: true,
        role: true,
        authProvider: true,
        createdAt: true,
        _count: {
          select: {
            recipes: true,
            followers: true,
            following: true,
            bookmarks: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Pengguna tidak ditemukan');
    }

    return {
      success: true,
      user,
    };
  }

  /**
   * Update Profil
   */
  async updateProfile(userId: string, dto: UpdateUserDto) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        displayName: dto.displayName,
        bio: dto.bio,
        avatarUrl: dto.avatarUrl,
        coverUrl: dto.coverUrl,
      },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        bio: true,
        avatarUrl: true,
        coverUrl: true,
      },
    });

    return {
      success: true,
      message: 'Profil berhasil diperbarui',
      user,
    };
  }

  /**
   * Profil Publik Creator & Daftar Video Resepnya
   */
  async getPublicProfile(username: string, currentUserId?: string) {
    const user = await this.prisma.user.findUnique({
      where: { username: username.toLowerCase() },
      select: {
        id: true,
        username: true,
        displayName: true,
        bio: true,
        avatarUrl: true,
        coverUrl: true,
        createdAt: true,
        _count: {
          select: {
            recipes: true,
            followers: true,
            following: true,
          },
        },
        recipes: {
          where: { status: 'PUBLISHED' },
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            title: true,
            slug: true,
            videoUrl: true,
            thumbnailUrl: true,
            videoDuration: true,
            viewCount: true,
            likeCount: true,
            commentCount: true,
            category: true,
            createdAt: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Creator tidak ditemukan');
    }

    let isFollowing = false;
    if (currentUserId && currentUserId !== user.id) {
      const follow = await this.prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: currentUserId,
            followingId: user.id,
          },
        },
      });
      isFollowing = Boolean(follow);
    }

    return {
      success: true,
      creator: {
        ...user,
        isFollowing,
      },
    };
  }

  /**
   * Follow / Unfollow Creator
   */
  async toggleFollow(targetUserId: string, currentUserId: string) {
    if (targetUserId === currentUserId) {
      throw new BadRequestException('Anda tidak dapat mengikuti akun sendiri');
    }

    const targetUser = await this.prisma.user.findUnique({
      where: { id: targetUserId },
    });
    if (!targetUser) {
      throw new NotFoundException('Pengguna tidak ditemukan');
    }

    const existingFollow = await this.prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: currentUserId,
          followingId: targetUserId,
        },
      },
    });

    if (existingFollow) {
      await this.prisma.follow.delete({
        where: {
          followerId_followingId: {
            followerId: currentUserId,
            followingId: targetUserId,
          },
        },
      });
      return { success: true, following: false, message: 'Berhenti mengikuti' };
    } else {
      await this.prisma.follow.create({
        data: {
          followerId: currentUserId,
          followingId: targetUserId,
        },
      });
      return { success: true, following: true, message: 'Berhasil mengikuti creator' };
    }
  }

  /**
   * Daftar Resep yang Disimpan / Dibookmark oleh User
   */
  async getMyBookmarks(userId: string) {
    const bookmarks = await this.prisma.bookmark.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        recipe: {
          include: {
            author: {
              select: {
                username: true,
                displayName: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    return {
      success: true,
      data: bookmarks.map((b) => ({
        bookmarkId: b.id,
        savedAt: b.createdAt,
        collectionName: b.collectionName,
        recipe: b.recipe,
      })),
    };
  }
}

