import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { UpdateRecipeDto } from './dto/update-recipe.dto';
import { FeedType, QueryRecipeDto } from './dto/query-recipe.dto';
import { Prisma, RecipeStatus } from '@dapur/database';

@Injectable()
export class RecipesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Posting Resep Baru (Video TikTok + Foto Bahan-Bahan)
   * Hanya untuk user yang sudah login!
   */
  async create(authorId: string, dto: CreateRecipeDto) {
    // Generate slug unik
    const baseSlug = dto.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    const randomSuffix = Math.random().toString(36).substring(2, 7);
    const slug = `${baseSlug}-${randomSuffix}`;

    // Buat data recipe beserta bahan-bahannya yang berfoto
    const recipe = await this.prisma.recipe.create({
      data: {
        title: dto.title,
        slug,
        description: dto.description,
        videoUrl: dto.videoUrl,
        thumbnailUrl: dto.thumbnailUrl,
        videoDuration: dto.videoDuration,
        aspectRatio: dto.aspectRatio || '9:16',
        prepTimeMinutes: dto.prepTimeMinutes,
        cookTimeMinutes: dto.cookTimeMinutes,
        difficulty: dto.difficulty,
        servings: dto.servings,
        category: dto.category,
        bookType: dto.bookType || 'kuliner',
        country: dto.country || 'indonesia',
        region: dto.region || null,
        authorId,
        status: RecipeStatus.PUBLISHED,

        // Foto bahan-bahannya
        ingredients: {
          create: dto.ingredients.map((item, index) => ({
            name: item.name,
            amount: item.amount,
            unit: item.unit,
            photoUrl: item.photoUrl,
            notes: item.notes,
            orderIndex: item.orderIndex ?? index + 1,
          })),
        },

        // Galeri foto bahan/persiapan (opsional)
        ...(dto.gallery?.length
          ? {
              gallery: {
                create: dto.gallery.map((g, index) => ({
                  photoUrl: g.photoUrl,
                  caption: g.caption,
                  orderIndex: g.orderIndex ?? index + 1,
                })),
              },
            }
          : {}),

        // Langkah video timestamp
        ...(dto.steps?.length
          ? {
              steps: {
                create: dto.steps.map((s) => ({
                  stepNumber: s.stepNumber,
                  title: s.title,
                  instruction: s.instruction,
                  videoTimestamp: s.videoTimestamp,
                  photoUrl: s.photoUrl,
                })),
              },
            }
          : {}),

        // Hashtags
        ...(dto.tags?.length
          ? {
              tags: {
                create: await Promise.all(
                  dto.tags.map(async (tagName) => {
                    const cleanTag = tagName.replace(/^#/, '').toLowerCase();
                    const tag = await this.prisma.tag.upsert({
                      where: { name: cleanTag },
                      update: {},
                      create: { name: cleanTag },
                    });
                    return { tagId: tag.id };
                  }),
                ),
              },
            }
          : {}),
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        ingredients: {
          orderBy: { orderIndex: 'asc' },
        },
        gallery: {
          orderBy: { orderIndex: 'asc' },
        },
        steps: {
          orderBy: { stepNumber: 'asc' },
        },
        tags: {
          include: { tag: true },
        },
      },
    });

    return {
      success: true,
      message: 'Resep video berhasil diposting!',
      recipe,
    };
  }

  /**
   * TikTok-style Video Feed (For You, Following, Trending)
   */
  async getFeed(query: QueryRecipeDto, currentUserId?: string) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.RecipeWhereInput = {
      status: RecipeStatus.PUBLISHED,
    };

    if (query.category) {
      where.category = query.category;
    }

    if (query.tag) {
      where.tags = {
        some: {
          tag: { name: query.tag.toLowerCase().replace(/^#/, '') },
        },
      };
    }

    if (query.bookType) {
      where.bookType = query.bookType;
    }

    if (query.country) {
      where.country = query.country.toLowerCase();
    }

    if (query.region) {
      where.region = { contains: query.region, mode: 'insensitive' };
    }

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    // Following feed
    if (query.feed === FeedType.FOLLOWING && currentUserId) {
      const followingList = await this.prisma.follow.findMany({
        where: { followerId: currentUserId },
        select: { followingId: true },
      });
      const followingIds = followingList.map((f) => f.followingId);
      where.authorId = { in: followingIds };
    }

    let orderBy: Prisma.RecipeOrderByWithRelationInput = { createdAt: 'desc' };
    if (query.feed === FeedType.TRENDING) {
      orderBy = { likeCount: 'desc' };
    }

    const [total, recipes] = await Promise.all([
      this.prisma.recipe.count({ where }),
      this.prisma.recipe.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          author: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatarUrl: true,
            },
          },
          ingredients: {
            take: 4, // Ringkasan bahan untuk kartu video feed
            orderBy: { orderIndex: 'asc' },
          },
          tags: {
            include: { tag: true },
          },
          ...(currentUserId
            ? {
                likes: {
                  where: { userId: currentUserId },
                  select: { id: true },
                },
                bookmarks: {
                  where: { userId: currentUserId },
                  select: { id: true },
                },
              }
            : {}),
        },
      }),
    ]);

    // Format respons dengan status like/bookmark pengguna
    const formattedRecipes = recipes.map((recipe: any) => ({
      ...recipe,
      isLiked: Boolean(recipe.likes?.length),
      isBookmarked: Boolean(recipe.bookmarks?.length),
      likes: undefined,
      bookmarks: undefined,
    }));

    return {
      success: true,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasMore: skip + recipes.length < total,
      },
      data: formattedRecipes,
    };
  }

  /**
   * Detail Lengkap Resep (Video, Bahan dengan Foto, Step dengan Detik Video)
   */
  async findOne(idOrSlug: string, currentUserId?: string) {
    const recipe = await this.prisma.recipe.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
            bio: true,
          },
        },
        ingredients: {
          orderBy: { orderIndex: 'asc' },
        },
        gallery: {
          orderBy: { orderIndex: 'asc' },
        },
        steps: {
          orderBy: { stepNumber: 'asc' },
        },
        tags: {
          include: { tag: true },
        },
        ...(currentUserId
          ? {
              likes: {
                where: { userId: currentUserId },
                select: { id: true },
              },
              bookmarks: {
                where: { userId: currentUserId },
                select: { id: true },
              },
            }
          : {}),
      },
    });

    if (!recipe) {
      throw new NotFoundException('Resep tidak ditemukan');
    }

    let isFollowingAuthor = false;
    if (currentUserId && currentUserId !== recipe.authorId) {
      const follow = await this.prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: currentUserId,
            followingId: recipe.authorId,
          },
        },
      });
      isFollowingAuthor = Boolean(follow);
    }

    return {
      success: true,
      data: {
        ...recipe,
        isLiked: Boolean((recipe as any).likes?.length),
        isBookmarked: Boolean((recipe as any).bookmarks?.length),
        isFollowingAuthor,
        likes: undefined,
        bookmarks: undefined,
      },
    };
  }

  /**
   * Like / Unlike Post Resep (TikTok Heart)
   */
  async toggleLike(recipeId: string, userId: string) {
    const recipe = await this.prisma.recipe.findFirst({
      where: {
        OR: [{ id: recipeId }, { slug: recipeId }],
      },
    });

    if (!recipe) {
      throw new NotFoundException('Resep tidak ditemukan');
    }

    const targetRecipeId = recipe.id;

    const existingLike = await this.prisma.postLike.findUnique({
      where: {
        recipeId_userId: {
          recipeId: targetRecipeId,
          userId,
        },
      },
    });

    if (existingLike) {
      // Unlike
      await this.prisma.$transaction([
        this.prisma.postLike.delete({
          where: { id: existingLike.id },
        }),
        this.prisma.recipe.update({
          where: { id: targetRecipeId },
          data: { likeCount: { decrement: 1 } },
        }),
      ]);

      return {
        success: true,
        liked: false,
        likeCount: Math.max(0, recipe.likeCount - 1),
      };
    } else {
      // Like
      await this.prisma.$transaction([
        this.prisma.postLike.create({
          data: { recipeId: targetRecipeId, userId },
        }),
        this.prisma.recipe.update({
          where: { id: targetRecipeId },
          data: { likeCount: { increment: 1 } },
        }),
      ]);

      return {
        success: true,
        liked: true,
        likeCount: recipe.likeCount + 1,
      };
    }
  }

  /**
   * Bookmark / Simpan Resep ke Favorit
   */
  async toggleBookmark(recipeId: string, userId: string, collectionName: string = 'Favorites') {
    const recipe = await this.prisma.recipe.findUnique({
      where: { id: recipeId },
    });

    if (!recipe) {
      throw new NotFoundException('Resep tidak ditemukan');
    }

    const existing = await this.prisma.bookmark.findUnique({
      where: {
        recipeId_userId: {
          recipeId,
          userId,
        },
      },
    });

    if (existing) {
      await this.prisma.$transaction([
        this.prisma.bookmark.delete({ where: { id: existing.id } }),
        this.prisma.recipe.update({
          where: { id: recipeId },
          data: { bookmarkCount: { decrement: 1 } },
        }),
      ]);

      return { success: true, bookmarked: false };
    } else {
      await this.prisma.$transaction([
        this.prisma.bookmark.create({
          data: { recipeId, userId, collectionName },
        }),
        this.prisma.recipe.update({
          where: { id: recipeId },
          data: { bookmarkCount: { increment: 1 } },
        }),
      ]);

      return { success: true, bookmarked: true };
    }
  }

  /**
   * Catat View / Tayangan Video
   */
  async recordView(recipeId: string) {
    await this.prisma.recipe.update({
      where: { id: recipeId },
      data: { viewCount: { increment: 1 } },
    });
    return { success: true };
  }

  /**
   * Hapus Resep (Hanya Author)
   */
  async delete(recipeId: string, userId: string) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { id: recipeId },
    });

    if (!recipe) {
      throw new NotFoundException('Resep tidak ditemukan');
    }

    if (recipe.authorId !== userId) {
      throw new ForbiddenException('Anda tidak berhak menghapus resep ini');
    }

    await this.prisma.recipe.delete({
      where: { id: recipeId },
    });

    return {
      success: true,
      message: 'Resep berhasil dihapus',
    };
  }
}

