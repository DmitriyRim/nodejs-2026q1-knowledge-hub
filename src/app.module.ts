import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserController } from './user/user.controller';
import { UserModule } from './user/user.module';
import { ArticleController } from './article/article.controller';
import { ArticleModule } from './article/article.module';
import { CategoryModule } from './category/category.module';
import { CategoryController } from './category/category.controller';

@Module({
  imports: [UserModule, ArticleModule, CategoryModule],
  controllers: [
    AppController,
    UserController,
    ArticleController,
    CategoryController,
  ],
  providers: [AppService],
})
export class AppModule {}
