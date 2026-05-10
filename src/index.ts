import {
  type CommandsRegistry,
  registerCommand,
  runCommand,
} from "./Commands/main/registry.js";
import { middlewareLoggedIn } from "./Commands/main/middleware.js";
import { handlerAgg } from "./Commands/handlers/aggregation.js";
import { handlerLogin, handlerRegister, handlerReset, handlerListUsers } from "./Commands/handlers/users.js";
import {
  handlerAddFeed,
  handlerListFeedsWithUsers,
  handlerFollow,
  handlerUnfollow,
  handlerListCurrentUserFeedFollows,
  handlerBrowse,
} from "./Commands/handlers/feeds.js";

async function main(): Promise<void> {
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.log("usage: cli <command> [args...]");
    process.exit(1);
  }

  const cmdName = args[0];
  const cmdArgs = args.slice(1);
  const commandsRegistry: CommandsRegistry = {};

  registerCommand(commandsRegistry, "login", handlerLogin);
  registerCommand(commandsRegistry, "register", handlerRegister);
  registerCommand(commandsRegistry, "delete", handlerReset);
  registerCommand(commandsRegistry, "list", handlerListUsers)
  registerCommand(commandsRegistry, "agg", handlerAgg);
  registerCommand(commandsRegistry, "feeds", handlerListFeedsWithUsers)
  registerCommand(commandsRegistry, "follow", middlewareLoggedIn(handlerFollow))
  registerCommand(commandsRegistry, "unfollow", middlewareLoggedIn(handlerUnfollow))
  registerCommand(commandsRegistry, "following", middlewareLoggedIn(handlerListCurrentUserFeedFollows))
  registerCommand(commandsRegistry, "browse", middlewareLoggedIn(handlerBrowse))
  registerCommand(commandsRegistry,"addfeed", middlewareLoggedIn(handlerAddFeed));


  try {
    await runCommand(commandsRegistry, cmdName, ...cmdArgs);
  } catch (err) {
    if (err instanceof Error) {
      console.error(`Error running command ${cmdName}: ${err.message}`);
    } else {
      console.error(`Error running command ${cmdName}: ${err}`);
    }
    process.exit(1);
  }

  process.exit(0);
}

void main();
