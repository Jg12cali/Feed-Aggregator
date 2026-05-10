import { desc, eq } from "drizzle-orm";
import { db } from "../client.js";
import { feedFollows, feeds, posts, type Post } from "../schema.js";

type CreatePostInput = {
  title: string;
  url: string;
  description?: string | null;
  publishedAt?: Date | null;
  feedId: string;
};

export type PostWithFeed = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  title: string;
  url: string;
  description: string | null;
  publishedAt: Date | null;
  feedName: string;
};

export async function createPost(input: CreatePostInput): Promise<Post | null> {
  const [post] = await db
    .insert(posts)
    .values({
      title: input.title,
      url: input.url,
      description: input.description,
      publishedAt: input.publishedAt,
      feedId: input.feedId,
    })
    .onConflictDoNothing({ target: posts.url })
    .returning();

  return post ?? null;
}

export async function getPostsForUser(
  userId: string,
  limit: number,
): Promise<PostWithFeed[]> {
  return await db
    .select({
      id: posts.id,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
      title: posts.title,
      url: posts.url,
      description: posts.description,
      publishedAt: posts.publishedAt,
      feedName: feeds.name,
    })
    .from(posts)
    .innerJoin(feeds, eq(posts.feedId, feeds.id))
    .innerJoin(feedFollows, eq(feeds.id, feedFollows.feedId))
    .where(eq(feedFollows.userId, userId))
    .orderBy(desc(posts.publishedAt))
    .limit(limit);
}
