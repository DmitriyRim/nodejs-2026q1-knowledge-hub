import 'dotenv/config';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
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
      articles: {
        create: [
          {
            title: 'ML',
            content: 'Working with data and queries',
            status: 'ARCHIVED',
            tags: {
              create: [
                {
                  name: 'ml',
                },
              ],
            },
          },
        ],
      },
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

  const articleJson = await prisma.article.create({
    data: {
      title: 'JSON',
      content: 'Oh no json',
      status: 'DRAFT',

      author: {
        connect: { id: userAlice.id },
      },

      tags: {
        create: [{ name: 'json' }],
      },
    },
  });

  const categoryJs = await prisma.category.upsert({
    where: { name: 'js' },
    update: {},
    create: {
      name: 'js',
      description: 'JavaScript',
      articles: {
        create: [
          {
            title: 'Promise',
            content: 'Something about promise',
            status: 'DRAFT',
            tags: {
              create: [
                {
                  name: 'js',
                },
                {
                  name: 'node',
                },
              ],
            },
          },
          {
            title: 'Document',
            content: 'Something about Document',
            status: 'PUBLISHED',
            tags: {
              connectOrCreate: [
                {
                  where: { name: 'js' },
                  create: { name: 'js' },
                },
              ],
            },
          },
        ],
      },
    },
  });

  const categoryPostgresql = await prisma.category.upsert({
    where: { name: 'postgresql' },
    update: {},
    create: {
      name: 'PostgresQl',
      description: 'Postgresql',
      articles: {
        create: {
          title: 'PostgresQl',
          content: 'Something about postgresql',
          status: 'ARCHIVED',
          author: {
            connect: { id: userSofia.id },
          },
          tags: {
            create: [
              {
                name: 'postgresql',
              },
              {
                name: 'Sql',
              },
            ],
          },
        },
      },
    },
  });

  const categoryPhp = await prisma.category.upsert({
    where: { name: 'php' },
    update: {},
    create: {
      name: 'php',
      description: 'php',
      articles: {
        create: {
          title: 'php',
          content: 'Something about php',
          status: 'PUBLISHED',
          author: {
            connect: { id: userAlice.id },
          },
          tags: {
            create: [
              {
                name: 'php',
              },
            ],
          },
        },
      },
    },
  });

  const comment = await prisma.comment.createMany({
    data: [
      {
        content: 'Parse',
        articleId: articleJson.id,
        authorId: userAlice.id,
      },
      {
        content: 'Stringify',
        articleId: articleJson.id,
        authorId: userBob.id,
      },
      {
        content: 'Formate',
        articleId: articleJson.id,
        authorId: userSofia.id,
      },
    ],
  });

  console.log({
    users: { userAlice, userBob, userSofia },
    categories: { categoryJs, categoryPostgresql, categoryPhp, comment },
  });
}
main()
  .then(async () => {
    await prisma.$disconnect();
    await pool.end();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });
