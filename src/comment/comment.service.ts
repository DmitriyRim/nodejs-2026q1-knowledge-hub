import { Injectable } from '@nestjs/common';
import { Comment } from './interfaces/comment.interfaces';

@Injectable()
export class CommentService {
  private readonly comments: Comment[] = [];

  findAll(id: string) {
    return this.comments.filter((comment) => comment.id === id);
  }
}
