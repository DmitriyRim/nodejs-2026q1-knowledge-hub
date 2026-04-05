import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Comment } from './interfaces/comment.interfaces';
import { randomUUID } from 'node:crypto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ArticleService } from 'src/article/article.service';
import { paginate, PaginatedOption } from 'src/utils/pagination';

@Injectable()
export class CommentService {
  constructor(
    @Inject(forwardRef(() => ArticleService))
    private articleService: ArticleService,
  ) {}
  private comments: Comment[] = [];

  findAll(id: string, options: PaginatedOption) {
    const comments = this.comments.filter(
      (comment) => comment.articleId === id,
    );

    if (options.limit && +options.limit > 0) {
      return paginate(options, comments);
    }
    return comments;
  }

  findOne(id: string): Comment {
    const comment = this.comments.find((comment) => comment.id === id);

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    return comment;
  }

  create(dto: CreateCommentDto) {
    if (!this.articleService.hasArticle(dto.articleId)) {
      throw new UnprocessableEntityException(
        `articleId = ${dto.articleId} doesn't exist`,
      );
    }

    const id = randomUUID();
    const time = Date.now();
    const comment = {
      id,
      authorId: dto.articleId ?? null,
      createdAt: time,
      ...dto,
    };

    this.comments.push(comment);
    return comment;
  }

  delete(id: string) {
    const commentIndex = this.comments.findIndex(
      (comment) => comment.id === id,
    );

    if (commentIndex === -1) {
      throw new NotFoundException('Comment not found');
    }

    this.comments.splice(commentIndex, 1);
  }

  removeComments(key: 'authorId' | 'articleId', id: string) {
    this.comments = this.comments.filter((comment) => comment[key] !== id);
  }
}
