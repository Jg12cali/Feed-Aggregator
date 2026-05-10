import { setUser, readConfig } from "../../config.js";
import { createUser, getUser, deleteAllUsers, getUsers} from "../../db/queries/users.js";

export async function handlerLogin(cmdName: string, ...args: string[]): Promise<void> {
  if (args.length !== 1) {
    throw new Error(`usage: ${cmdName} <name>`);
  }

  const userName = args[0];
  try {
       await getUser(userName)
  } catch (err) {
    if (err instanceof Error && err.message === `User "${userName}" does not exist.`) {
      console.error(err.message);
      process.exit(1)
    }

  }

  setUser(userName);
  console.log(`User switched successfully to ${userName}!`);
}

export async function handlerRegister(cmdName: string, ...args: string[]): Promise<void> {
    if (args.length !== 1) {
      throw new Error(`usage: ${cmdName} <name>`);
    }

    const userName = args[0]

    const createdUser = await createUser(userName)

    setUser(createdUser.name)

    console.log(`User ${createdUser.name} has been registered!`)
    console.log(createdUser)

}

export async function handlerListUsers(): Promise<void> {

    const config = readConfig()
   
    let currentUser = config.currentUserName 
   
    let users = await getUsers()

    if (users.length === 0) {
      console.log("No users found.");
      return;
    }

    for(const user of users) {

          if(user.name === currentUser) {

         user.name = user.name + "" + "(current)"
    }
    
    console.log(`* ${user.name}`)

   }


  }


export async function handlerReset(): Promise<void> {

  await deleteAllUsers()
  console.log("Database has been reset")



}


