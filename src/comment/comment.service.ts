import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { CreateCommentDto } from './dto/create-comment.dto';
import { paginate, PaginatedOption } from '../utils/pagination';
import { prisma } from '../../lib/prisma';
import { Payload } from '../auth/interfaces/payload.interface';
import { Role } from '../auth/interfaces/role.enum';

@Injectable()
export class CommentService {
  private toResponse(comment) {
    return {
      ...comment,
      createdAt: new Date(comment.createdAt).getTime(),
    };
  }

  async findAll(id: string, options: PaginatedOption) {
    const comments = await prisma.comment.findMany({
      where: { articleId: id },
    });

    const mapped = comments.map((c) => this.toResponse(c));

    if (options.limit && +options.limit > 0) {
      return paginate(options, mapped);
    }
    return mapped;
  }

  async findOne(id: string) {
    const comment = await prisma.comment.findFirst({
      where: { id },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    return this.toResponse(comment);
  }

  async create(user: Payload, dto: CreateCommentDto) {
    const article = await prisma.article.findUnique({
      where: { id: dto.articleId },
    });

    if (!article) {
      throw new UnprocessableEntityException(
        `articleId = ${dto.articleId} doesn't exist`,
      );
    }

    const comment = await prisma.comment.create({
      data: {
        content: dto.content,
        articleId: dto.articleId,
        authorId: dto.authorId ?? null,
      },
    });

    return this.toResponse(comment);
  }

  async delete(user: Payload, id: string) {
    const comment = await prisma.comment.findUnique({
      where: { id },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (user.role !== Role.ADMIN && comment.authorId !== user.userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    await prisma.comment.delete({
      where: { id },
    });
  }
}
