import { XMLParser } from "fast-xml-parser";
import { eq } from "drizzle-orm";
import { db } from "../index.js";
import { feeds, type Feed } from "../schema.js";

type DatabaseError = {
  cause?: {
    column_name?: string;
    constraint_name?: string;
  };
};

export type RSSFeed = {
  channel: {
    title: string;
    link: string;
    description: string;
    item: RSSItem[];
  };
};

export type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};


export async function fetchFeed(feedURL: string): Promise<RSSFeed> {
  try {
    const res = await fetch(feedURL, {headers: {"user-agent": "gator", accept: "application/rss+xml"}})
    if (!res.ok) {
    throw new Error(`failed to fetch feed: ${res.status} ${res.statusText}`);
  }
    const xml = await res.text()
    const parser = new XMLParser({processEntities: false})
    const parsedXML = parser.parse(xml)
    const channel = parsedXML.rss?.channel

    if(
      !channel ||
      !channel.title ||
      !channel.link ||
      !channel.description ||
      !channel.item ) {
    throw new Error("failed to parse channel");
  }

      const {title, link, description, item} = channel

      const items =  Array.isArray(item) ? item : [item]

      const rss: RSSFeed = {
        channel: {
          title: title,
          link: link,
          description: description,
          item:[]
        }
      }

      for(let item of items) {
        if(!item.title || !item.link || !item.description || !item.pubDate) continue

        const {title, link, description, pubDate} = item

        rss.channel.item.push({title, link, description, pubDate})
      }

      return rss
   
  } catch (error) {
    if(error instanceof Error){
      console.log(error.message)
    }

    throw error
  }
}


export async function createFeed(name: string, url: string, userId: string): Promise<Feed> {
  if (!name || !url || !userId) {
    throw new Error("Please pass the full required informaton to create a feed")
  
  }
  

  try {
    const [result] = await db.insert(feeds).values({ name, url, userId }).returning();
    return result;
  } catch (err) {
    const constraint = (err as DatabaseError).cause?.constraint_name;
    const column = (err as DatabaseError).cause?.column_name;

    if (constraint === "feeds_name_unique") {
      throw new Error(`feed "${name}" already exists`, { cause: err });
    }

    if (constraint === "feeds_url_unique") {
      throw new Error(`feed url "${url}" already exists`, { cause: err });
    }

    if (column === "name") {
      throw new Error("feed name cannot be empty", { cause: err });
    }

    if (column === "url") {
      throw new Error("feed url cannot be empty", { cause: err });
    }

    throw err;
  }
}

export async function getFeedByURL(url: string): Promise<Feed> {
  const [result] = await db
    .select()
    .from(feeds)
    .where(eq(feeds.url, url));

  if (!result) {
    throw new Error(`feed with url "${url}" does not exist`);
  }

  return result;
}


  





