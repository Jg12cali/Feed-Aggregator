# Blog Aggregator

A terminal RSS feed aggregator. You can register users, add feeds, follow feeds, run a background scraper, and browse saved posts from the feeds you follow.

## Requirements

- Node.js `24.12.0` or compatible
- npm
- PostgreSQL

If you use `nvm`:

```sh
nvm use
```

## Setup

Install dependencies:

```sh
npm install
```

Create your local config file:

```sh
cp gatorconfig.example.json gatorconfig.json
```

Then edit `gatorconfig.json` with your PostgreSQL connection string and preferred current username. This file is ignored by Git so your local database details do not get committed.

Create the database if it does not exist:

```sh
createdb gator
```

Run migrations:

```sh
npx drizzle-kit migrate
```

You can also run migrations with a `DATABASE_URL` environment variable instead of `gatorconfig.json`:

```sh
DATABASE_URL="postgres://YOUR_USER:@localhost:5432/gator?sslmode=disable" npx drizzle-kit migrate
```

## Running Commands

Use `npm start --` followed by a command:

```sh
npm start -- <command> [args...]
```

## User Commands

Register a user:

```sh
npm start -- register lane
```

Log in as an existing user:

```sh
npm start -- login lane
```

List users:

```sh
npm start -- list
```

Delete all users and data:

```sh
npm start -- delete
```

## Feed Commands

Add a feed and automatically follow it:

```sh
npm start -- addfeed "Boot.dev Blog" "https://www.boot.dev/blog/index.xml"
```

List all feeds and the users who added them:

```sh
npm start -- feeds
```

Follow an existing feed:

```sh
npm start -- follow "https://news.ycombinator.com/rss"
```

Unfollow a feed:

```sh
npm start -- unfollow "https://news.ycombinator.com/rss"
```

List feeds followed by the current user:

```sh
npm start -- following
```

## Aggregating Posts

Start the feed scraper:

```sh
npm start -- agg 1m
```

The duration can use:

- `ms` for milliseconds, like `500ms`
- `s` for seconds, like `10s`
- `m` for minutes, like `1m`
- `h` for hours, like `1h`

The scraper runs forever until stopped. It fetches one feed immediately, then keeps fetching the next oldest feed on the interval you provide. Stop it with `Ctrl+C`.

A typical workflow is to leave this running in one terminal:

```sh
npm start -- agg 1m
```

Then use another terminal to browse posts or manage feeds.

## Browsing Posts

Show the latest 2 posts from feeds followed by the current user:

```sh
npm start -- browse
```

Show a custom number of posts:

```sh
npm start -- browse 10
```

Posts are ordered newest first by their published date.

## Example Feeds

```sh
npm start -- addfeed "TechCrunch" "https://techcrunch.com/feed/"
npm start -- addfeed "Hacker News" "https://news.ycombinator.com/rss"
npm start -- addfeed "Boot.dev Blog" "https://www.boot.dev/blog/index.xml"
```

## Development

Type-check the project:

```sh
npx tsc --noEmit
```

Generate a migration after changing the schema:

```sh
npx drizzle-kit generate
```

Apply migrations:

```sh
npx drizzle-kit migrate
```
