import { and, eq } from "drizzle-orm";
import { db } from "../client.js";
import { feeds, users, type Feed, type User } from "../schema.js";

export type UserFeedJoin = {
  users: User;
  feeds: Feed;
};

export async function getFeedsWithUsers(): Promise<UserFeedJoin[]> {
  try {
    const result = await db
      .select()
      .from(users)
      .innerJoin(feeds, eq(users.id, feeds.userId));

    if (result.length === 0) {
      throw new Error("no feeds found");
    }

    return result;
  } catch (err) {
    if (err instanceof Error && err.message === "no feeds found") {
      throw err;
    }

    throw new Error("failed to join users and feeds by id", { cause: err });
  }
}

export async function getFeedWithUserByIds(userId: string, feedId: string): Promise<UserFeedJoin> {
  try {
    const [result] = await db
      .select()
      .from(users)
      .innerJoin(feeds, eq(users.id, feeds.userId))
      .where(and(eq(users.id, userId), eq(feeds.id, feedId)));

    if (!result) {
      throw new Error("no feed found");
    }

    return result;
  } catch (err) {
    if (err instanceof Error && err.message === "no feed found") {
      throw err;
    }

    throw new Error("failed to join user and feed by ids", { cause: err });
  }
}
