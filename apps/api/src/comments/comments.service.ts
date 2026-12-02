import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Tambah komentar pada video resep (Wajib Login)
   */
  async create(recipeId: string, userId: string, dto: CreateCommentDto) {
    const recipe = await this.prisma.recipe.findFirst({
      where: {
        OR: [{ id: recipeId }, { slug: recipeId }],
      },
    });

    if (!recipe) {
      throw new NotFoundException('Resep tidak ditemukan');
    }

    const targetRecipeId = recipe.id;

    // Jika membalas komentar, pastikan parent comment ada
    if (dto.parentId) {
      const parent = await this.prisma.comment.findUnique({
        where: { id: dto.parentId },
      });
      if (!parent || parent.recipeId !== targetRecipeId) {
        throw new NotFoundException('Komentar yang dibalas tidak ditemukan');
      }
    }

    const [comment] = await this.prisma.$transaction([
      this.prisma.comment.create({
        data: {
          recipeId: targetRecipeId,
          userId,
          content: dto.content,
          videoTimestamp: dto.videoTimestamp,
          parentId: dto.parentId,
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatarUrl: true,
            },
          },
        },
      }),
      this.prisma.recipe.update({
        where: { id: targetRecipeId },
        data: { commentCount: { increment: 1 } },
      }),
    ]);

    return {
      success: true,
      message: 'Komentar berhasil ditambahkan',
      comment,
    };
  }

  /**
   * Ambil daftar komentar untuk video tertentu
   */
  async findByRecipe(recipeId: string, currentUserId?: string) {
    const recipe = await this.prisma.recipe.findFirst({
      where: {
        OR: [{ id: recipeId }, { slug: recipeId }],
      },
    });

    const targetRecipeId = recipe ? recipe.id : recipeId;

    const comments = await this.prisma.comment.findMany({
      where: {
        recipeId: targetRecipeId,
        parentId: null, // Hanya ambil top-level comments dahulu
      },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        replies: {
          orderBy: { createdAt: 'asc' },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                displayName: true,
                avatarUrl: true,
              },
            },
            ...(currentUserId
              ? {
                  likes: {
                    where: { userId: currentUserId },
                    select: { id: true },
                  },
                }
              : {}),
          },
        },
        ...(currentUserId
          ? {
              likes: {
                where: { userId: currentUserId },
                select: { id: true },
              },
            }
          : {}),
      },
    });

    const formatted = comments.map((c: any) => ({
      ...c,
      isLiked: Boolean(c.likes?.length),
      likes: undefined,
      replies: c.replies.map((r: any) => ({
        ...r,
        isLiked: Boolean(r.likes?.length),
        likes: undefined,
      })),
    }));

    return {
      success: true,
      data: formatted,
    };
  }

  /**
   * Like / Unlike Komentar
   */
  async toggleCommentLike(commentId: string, userId: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('Komentar tidak ditemukan');
    }

    const existingLike = await this.prisma.commentLike.findUnique({
      where: {
        commentId_userId: {
          commentId,
          userId,
        },
      },
    });

    if (existingLike) {
      await this.prisma.$transaction([
        this.prisma.commentLike.delete({ where: { id: existingLike.id } }),
        this.prisma.comment.update({
          where: { id: commentId },
          data: { likeCount: { decrement: 1 } },
        }),
      ]);
      return { success: true, liked: false };
    } else {
      await this.prisma.$transaction([
        this.prisma.commentLike.create({
          data: { commentId, userId },
        }),
        this.prisma.comment.update({
          where: { id: commentId },
          data: { likeCount: { increment: 1 } },
        }),
      ]);
      return { success: true, liked: true };
    }
  }

  /**
   * Hapus Komentar Sendiri
   */
  async delete(commentId: string, userId: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('Komentar tidak ditemukan');
    }

    if (comment.userId !== userId) {
      throw new ForbiddenException('Anda tidak berhak menghapus komentar ini');
    }

    await this.prisma.$transaction([
      this.prisma.comment.delete({ where: { id: commentId } }),
      this.prisma.recipe.update({
        where: { id: comment.recipeId },
        data: { commentCount: { decrement: 1 } },
      }),
    ]);

    return {
      success: true,
      message: 'Komentar berhasil dihapus',
    };
  }
}

