import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { CreateCommentDto } from './dto/create-comment.dto';
import { paginate, PaginatedOption } from 'src/utils/pagination';
import { prisma } from 'lib/prisma';

@Injectable()
export class CommentService {
  async findAll(id: string, options: PaginatedOption) {
    const comments = await prisma.comment.findMany({
      where: { articleId: id },
    });

    if (options.limit && +options.limit > 0) {
      return paginate(options, comments);
    }
    return comments;
  }

  async findOne(id: string) {
    const comment = await prisma.comment.findFirst({
      where: { id },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    return comment;
  }

  async create(dto: CreateCommentDto) {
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
        authorId: dto.articleId ?? null,
        ...dto,
      },
    });

    return comment;
  }

  async delete(id: string) {
    const comment = await prisma.comment.findUnique({
      where: { id },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    await prisma.comment.delete({
      where: { id },
    });
  }
}
