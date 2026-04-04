import { Module } from '@nestjs/common';
import { CommentController } from './comment.controller';
import { Comment } from './comment';
import { CommentService } from './comment.service';

@Module({
  controllers: [CommentController],
  providers: [Comment, CommentService]
})
export class CommentModule {}
