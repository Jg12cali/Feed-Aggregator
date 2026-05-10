import { and, eq } from "drizzle-orm";
import { db } from "../client.js";
import { feedFollows, feeds, users } from "../schema.js";

export type FeedFollowWithNames = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  username: string;
  feed: string;
};

type DatabaseError = {
  cause?: {
    constraint_name?: string;
  };
};

async function getFeedFollowByIds(userId: string, feedId: string): Promise<FeedFollowWithNames> {
  const [result] = await db
    .select({
      id: feedFollows.id,
      createdAt: feedFollows.createdAt,
      updatedAt: feedFollows.updatedAt,
      username: users.name,
      feed: feeds.name,
    })
    .from(feedFollows)
    .innerJoin(users, eq(feedFollows.userId, users.id))
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .where(and(eq(feedFollows.userId, userId), eq(feedFollows.feedId, feedId)));

  if (!result) {
    throw new Error("no feed follow found");
  }

  return result;
}

export async function createFeedFollow(userId: string, feedId: string): Promise<FeedFollowWithNames> {
  try {
    await db
      .insert(feedFollows)
      .values({ userId, feedId })
      .returning();

    return await getFeedFollowByIds(userId, feedId);
  } catch (err) {
    const constraint = (err as DatabaseError).cause?.constraint_name;

    if (constraint === "feed_follows_user_id_feed_id_unique") {
      throw new Error("current user already follows this feed", { cause: err });
    }

    throw err;
  }
}

export async function getFeedFollowsForUser(userId: string): Promise<FeedFollowWithNames[]> {
  return await db
    .select({
      id: feedFollows.id,
      createdAt: feedFollows.createdAt,
      updatedAt: feedFollows.updatedAt,
      username: users.name,
      feed: feeds.name,
    })
    .from(feedFollows)
    .innerJoin(users, eq(feedFollows.userId, users.id))
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .where(eq(feedFollows.userId, userId));
}

export async function deleteFeedFollow(
  userId: string,
  feedURL: string,
): Promise<FeedFollowWithNames> {
  const [feedFollow] = await db
    .select({
      id: feedFollows.id,
      createdAt: feedFollows.createdAt,
      updatedAt: feedFollows.updatedAt,
      username: users.name,
      feed: feeds.name,
    })
    .from(feedFollows)
    .innerJoin(users, eq(feedFollows.userId, users.id))
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .where(and(eq(feedFollows.userId, userId), eq(feeds.url, feedURL)));

  if (!feedFollow) {
    throw new Error(`current user does not follow feed with url "${feedURL}"`);
  }

  await db.delete(feedFollows).where(eq(feedFollows.id, feedFollow.id));

  return feedFollow;
}
