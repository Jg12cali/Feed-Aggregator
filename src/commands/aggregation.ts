import { createFeed, fetchFeed, getFeedByURL } from "../db/queries/feeds.js";
import { getUser } from "../db/queries/users.js";
import { readConfig } from "../config.js";
import { type Feed, type User } from "../db/schema.js";
import { createFeedFollow, getFeedFollowsForUser } from "../db/queries/feed_follows.js";
import { getFeedsWithUsers } from "../db/queries/helper.js";


export async function handlerAgg(_: string): Promise<void> {
  const feedURL = "https://www.wagslane.dev/index.xml";

  const feedData = await fetchFeed(feedURL);
  const feedDataStr = JSON.stringify(feedData, null, 2);
  console.log(feedDataStr);
}


export async function handlerAddFeed(cmdName:string, Feedname: string, Feedurl: string): Promise<void> {
  if (!Feedname || !Feedurl) {
    throw new Error(`usage: ${cmdName} <name> <url>`);
  }

  const config = readConfig()
   
  const currentUser = config.currentUserName 

  const userEntry = await getUser(currentUser)

  const feedEntry = await createFeed(Feedname, Feedurl, userEntry.id)
  const feedFollow = await createFeedFollow(userEntry.id, feedEntry.id)

  printFeed(feedEntry, userEntry)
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


export async function handlerFeeds(): Promise<void> {

  const joinedData = await getFeedsWithUsers()

  for(const joinedRow of joinedData){

    console.log(`Feedname: ${joinedRow.feeds.name}`)
    console.log(`Feedurl: ${joinedRow.feeds.url}`)
    console.log(`User: ${joinedRow.users.name}`)
    console.log("----------")

   

  }

}

export async function handlerFollow(cmdName: string, ...args: string[]): Promise<void> {
  if (args.length !== 1) {
    throw new Error(`usage: ${cmdName} <url>`);
  }

  const feedURL = args[0]
  const config = readConfig()
  const currentUser = config.currentUserName

  const userEntry = await getUser(currentUser)
  const feedEntry = await getFeedByURL(feedURL)
  const feedFollow = await createFeedFollow(userEntry.id, feedEntry.id)

  console.log(`${feedFollow.username} is now following ${feedFollow.feed}`)
}

export async function handlerFollowing(): Promise<void> {
  const config = readConfig()
  const currentUser = config.currentUserName
  const userEntry = await getUser(currentUser)
  const feedFollows = await getFeedFollowsForUser(userEntry.id)

  for (const feedFollow of feedFollows) {
    console.log(feedFollow.feed)
  }
}
