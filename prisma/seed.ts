import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

const connectionString = `${process.env.DATABASE_URL}`;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const userAlice = await prisma.user.upsert({
    where: { login: 'Alice' },
    update: {},
    create: {
      login: 'Alice',
      password: 'AlicePass',
      role: 'EDITOR',
    },
  });

  const userBob = await prisma.user.upsert({
    where: { login: 'Bob' },
    update: {},
    create: {
      login: 'Bob',
      password: 'BobPass',
      role: 'ADMIN',
    },
  });

  const userSofia = await prisma.user.upsert({
    where: { login: 'Sofia' },
    update: {},
    create: {
      login: 'Sofia',
      password: 'SofiaPass',
      role: 'VIEWER',
    },
  });

  const tagMl = await prisma.tag.upsert({
    where: { name: 'ml' },
    update: {},
    create: { name: 'ml' },
  });
  const tagJson = await prisma.tag.upsert({
    where: { name: 'json' },
    update: {},
    create: { name: 'json' },
  });
  const tagJs = await prisma.tag.upsert({
    where: { name: 'js' },
    update: {},
    create: { name: 'js' },
  });
  const tagNode = await prisma.tag.upsert({
    where: { name: 'node' },
    update: {},
    create: { name: 'node' },
  });
  const tagPostgresql = await prisma.tag.upsert({
    where: { name: 'postgresql' },
    update: {},
    create: { name: 'postgresql' },
  });
  const tagSql = await prisma.tag.upsert({
    where: { name: 'Sql' },
    update: {},
    create: { name: 'Sql' },
  });
  const tagPhp = await prisma.tag.upsert({
    where: { name: 'php' },
    update: {},
    create: { name: 'php' },
  });

  const articleMl = await prisma.article.create({
    data: {
      title: 'ML',
      content: 'Working with data and queries',
      status: 'ARCHIVED',
      authorId: userBob.id,
      tags: { connect: [{ id: tagMl.id }] },
    },
  });

  const articleJson = await prisma.article.create({
    data: {
      title: 'JSON',
      content: 'Oh no json',
      status: 'DRAFT',
      authorId: userAlice.id,
      tags: { connect: [{ id: tagJson.id }] },
    },
  });

  const categoryJs = await prisma.category.create({
    data: {
      name: 'js',
      description: 'JavaScript',
      articles: {
        create: [
          {
            title: 'Promise',
            content: 'Something about promise',
            status: 'DRAFT',
            tags: { connect: [{ id: tagJs.id }, { id: tagNode.id }] },
          },
          {
            title: 'Document',
            content: 'Something about Document',
            status: 'PUBLISHED',
            tags: { connect: [{ id: tagJs.id }] },
          },
        ],
      },
    },
  });

  const categoryPostgresql = await prisma.category.create({
    data: {
      name: 'PostgresQl',
      description: 'Postgresql',
      articles: {
        create: {
          title: 'PostgresQl',
          content: 'Something about postgresql',
          status: 'ARCHIVED',
          authorId: userSofia.id,
          tags: { connect: [{ id: tagPostgresql.id }, { id: tagSql.id }] },
        },
      },
    },
  });

  const categoryPhp = await prisma.category.create({
    data: {
      name: 'php',
      description: 'php',
      articles: {
        create: {
          title: 'php',
          content: 'Something about php',
          status: 'PUBLISHED',
          authorId: userAlice.id,
          tags: { connect: [{ id: tagPhp.id }] },
        },
      },
    },
  });

  await prisma.comment.createMany({
    data: [
      { content: 'Parse', articleId: articleJson.id, authorId: userAlice.id },
      { content: 'Stringify', articleId: articleJson.id, authorId: userBob.id },
      { content: 'Formate', articleId: articleJson.id, authorId: userSofia.id },
    ],
  });

  console.log({
    users: { userAlice, userBob, userSofia },
    articles: { articleMl, articleJson },
    categories: { categoryJs, categoryPostgresql, categoryPhp },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
