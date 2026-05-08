import { fetchFeed } from "../../db/queries/feeds.js";

export async function handlerAgg(_: string): Promise<void> {
  const feedURL = "https://www.wagslane.dev/index.xml";

  const feedData = await fetchFeed(feedURL);
  const feedDataStr = JSON.stringify(feedData, null, 2);
  console.log(feedDataStr);
}
