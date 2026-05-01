import { XMLParser } from "fast-xml-parser";

type RSSFeed = {
  channel: {
    title: string;
    link: string;
    description: string;
    item: RSSItem[];
  };
};

type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};


async function fetchFeed(feedURL: string): Promise<RSSFeed> {
  try {
    const res = await fetch(feedURL, {headers: {"user-agent": "gator"}})
    const text = await res.text()
    const parser = new XMLParser({processEntities: false})
    const data = parser.parse(text)

    if("channel" in data.rss && ["title", "link", "description"].every(key => key in data.rss.channel)){
      const channel = data.rss.channel

      const {title, link, description, item} = channel

      const items = !item
        ? []
        : Array.isArray(item)
          ? item
          : [item]

      const ob: RSSFeed = {
        channel: {
          title: title,
          link: link,
          description: description,
          item:[]
        }
      }

      for(let item of items) {
        if(!["title", "link", "description", "pubDate"].every(key => key in item)) continue

        const {title, link, description, pubDate} = item

        ob.channel.item.push({title, link, description, pubDate})
      }

      return ob
    } else {
      throw new Error("property does not exist on data")}
  } catch (error) {
    if(error instanceof Error){
      console.log(error.message)
    }

    throw error
  }
}









