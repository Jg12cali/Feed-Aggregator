import he from "he";
import { type Feed, type User } from "../../db/schema.js";
import { createFeed, getFeedByURL } from "../../db/queries/feeds.js";
import { createFeedFollow, deleteFeedFollow, getFeedFollowsForUser } from "../../db/queries/feed_follows.js";
import { getFeedsWithUsers } from "../../db/queries/helper.js";
import { getPostsForUser, type PostWithFeed } from "../../db/queries/posts.js";

export async function handlerAddFeed(cmdName: string, user: User, ...args: string[]): Promise<void> {
  if (args.length !== 2) {
    throw new Error(`usage: ${cmdName} <name> <url>`);
  }

  const [Feedname, Feedurl] = args

  const feedEntry = await createFeed(Feedname, Feedurl, user.id)
  const feedFollow = await createFeedFollow(user.id, feedEntry.id)

  printFeed(feedEntry, user)
  console.log(`${feedFollow.username} is now following ${feedFollow.feed}`)
}

function printFeed (feed: Feed, user: User): void {
      console.log(`
      ID: ${feed.id}
      Created At: ${feed.createdAt}
      Updated At: ${feed.updatedAt}
      Name: ${feed.name}
      URL: ${feed.url}
      User: ${user.name}
      `)
}

export async function handlerListFeedsWithUsers(): Promise<void> {
  const joinedData = await getFeedsWithUsers()

  for(const joinedRow of joinedData){
    console.log(`Feedname: ${joinedRow.feeds.name}`)
    console.log(`Feedurl: ${joinedRow.feeds.url}`)
    console.log(`User: ${joinedRow.users.name}`)
    console.log("----------")
  }
}

export async function handlerFollow(cmdName: string, user: User, ...args: string[]): Promise<void> {
  if (args.length !== 1) {
    throw new Error(`usage: ${cmdName} <url>`);
  }

  const feedURL = args[0]
  const feedEntry = await getFeedByURL(feedURL)
  const feedFollow = await createFeedFollow(user.id, feedEntry.id)

  console.log(`${feedFollow.username} is now following ${feedFollow.feed}`)
}

export async function handlerUnfollow(cmdName: string, user: User, ...args: string[]): Promise<void> {
  if (args.length !== 1) {
    throw new Error(`usage: ${cmdName} <url>`);
  }

  const feedURL = args[0]
  const feedFollow = await deleteFeedFollow(user.id, feedURL)

  console.log(`${feedFollow.username} unfollowed ${feedFollow.feed}`)
}

export async function handlerListCurrentUserFeedFollows(_: string, user: User): Promise<void> {
  const feedFollows = await getFeedFollowsForUser(user.id)

  for (const feedFollow of feedFollows) {
    console.log(feedFollow.feed)
  }
}

export async function handlerBrowse(cmdName: string, user: User, ...args: string[]): Promise<void> {
  if (args.length > 1) {
    throw new Error(`usage: ${cmdName} [limit]`);
  }

  const limit = args[0] ? parseLimit(args[0]) : 2;
  const posts = await getPostsForUser(user.id, limit);

  if (posts.length === 0) {
    console.log("No posts found. Try following feeds and running agg first.");
    return;
  }

  for (const post of posts) {
    printPost(post);
  }
}

function parseLimit(limitStr: string): number {
  const limit = Number(limitStr);

  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error("limit must be a positive integer");
  }

  return limit;
}

const DESCRIPTION_MAX_CHARS = 520;
const WRAP_WIDTH = 76;

function printPost(post: PostWithFeed): void {
  const published = post.publishedAt?.toISOString() ?? "unknown";

  console.log(`Title: ${post.title}`);
  console.log(`Feed: ${post.feedName}`);
  console.log(`Published: ${published}`);

  const summary = formatPostDescription(post.description);
  if (summary) {
    console.log("");
    console.log("Summary");
    for (const line of wrapText(summary, WRAP_WIDTH)) {
      console.log(`  ${line}`);
    }
  }

  console.log("");
  console.log("Article");
  console.log(`  ${post.url}`);
  console.log("----------");
}

function formatPostDescription(raw: string | null): string | null {
  if (!raw?.trim()) {
    return null;
  }

  const stripped = stripHtmlToPlain(raw);
  if (!stripped) {
    return null;
  }

  return truncateAtWord(stripped, DESCRIPTION_MAX_CHARS);
}

function stripHtmlToPlain(html: string): string {
  const withoutBlocks = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, " ")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  let text = he.decode(withoutBlocks);

  text = text
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t\f\v]+\n/g, "\n")
    .replace(/\n[ \t\f\v]+/g, "\n")
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/\n{3,}/g, "\n\n");

  return text.trim();
}

function truncateAtWord(text: string, maxChars: number): string {
  if (text.length <= maxChars) {
    return text;
  }

  const slice = text.slice(0, maxChars);
  const lastSpace = slice.lastIndexOf(" ");
  const end = lastSpace > maxChars * 0.55 ? lastSpace : maxChars;
  return `${slice.slice(0, end).trimEnd()}…`;
}

function wrapText(text: string, width: number): string[] {
  const lines: string[] = [];

  for (const paragraph of text.split(/\n+/)) {
    let rest = paragraph.trim();
    if (!rest) {
      continue;
    }

    while (rest.length > width) {
      let breakAt = rest.lastIndexOf(" ", width);
      if (breakAt <= 0) {
        breakAt = width;
      }
      lines.push(rest.slice(0, breakAt).trimEnd());
      rest = rest.slice(breakAt).trimStart();
    }
    lines.push(rest);
  }

  return lines;
}
