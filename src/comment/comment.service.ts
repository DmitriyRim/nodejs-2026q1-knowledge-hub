import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Comment } from './interfaces/comment.interfaces';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ArticleService } from 'src/article/article.service';
import { paginate, PaginatedOption } from 'src/utils/pagination';
import { prisma } from 'lib/prisma';

@Injectable()
export class CommentService {
  constructor(
    @Inject(forwardRef(() => ArticleService))
    private articleService: ArticleService,
  ) {}
  private comments: Comment[] = [];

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
    const result = await prisma.user.deleteMany({
      where: { id },
    });

    if (result.count === 0) {
      throw new NotFoundException('User not found');
    }
  }

  removeComments(key: 'authorId' | 'articleId', id: string) {
    this.comments = this.comments.filter((comment) => comment[key] !== id);
  }
}
