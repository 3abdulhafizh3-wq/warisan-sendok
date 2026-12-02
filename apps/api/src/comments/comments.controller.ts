import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Comments')
@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Public()
  @Get('recipes/:recipeId/comments')
  @ApiOperation({ summary: 'Ambil daftar komentar dan balasan komentar pada video' })
  async getComments(@Param('recipeId') recipeId: string, @Req() req: Request) {
    const currentUserId = (req.user as any)?.id;
    return this.commentsService.findByRecipe(recipeId, currentUserId);
  }

  @Post('recipes/:recipeId/comments')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Kirim komentar pada video resep (wajib login)' })
  async addComment(
    @Param('recipeId') recipeId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateCommentDto,
  ) {
    return this.commentsService.create(recipeId, userId, dto);
  }

  @Post('comments/:id/like')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Like / Unlike komentar' })
  async toggleLike(@Param('id') commentId: string, @CurrentUser('id') userId: string) {
    return this.commentsService.toggleCommentLike(commentId, userId);
  }

  @Delete('comments/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Hapus komentar sendiri' })
  async deleteComment(@Param('id') commentId: string, @CurrentUser('id') userId: string) {
    return this.commentsService.delete(commentId, userId);
  }
}

