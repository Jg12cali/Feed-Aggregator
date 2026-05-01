import { eq } from "drizzle-orm";
import { db } from "../index.js";
import { users } from "../schema.js";
import { listen } from "node:quic";

// For createuser i like handeling the errros back here because i like keeping the main line clean
// i would say let me just throw my own error instead of exiting though with a clean message to the user 



export async function createUser(name: string) {
  try {
    const [result] = await db.insert(users).values({ name }).returning();
    return result;
  } catch (err: any) {
   const constraint = err?.cause?.constraint_name;
    if (constraint === 'users_name_unique') {
      console.error(`Error: username "${name}" already exists.`);
    } else if (constraint === 'users_name_not_numeric') {  
      console.error(`Error: username cannot contain only numbers.`);
    } else {
      console.error('Unknown error creating user:', err);
    }
    process.exit(1);
  }

}


export async function getUser(name: string) {
  const [result] = await db
    .select({ user: users.name })
    .from(users)
    .where(eq(users.name, name));

  if (!result) {
    throw new Error(`User "${name}" does not exist.`);
  }

  const { user } = result;
  return user;
}


export async function deleteAllUsers(){

  await db.delete(users)


}

export async function getUsers(){
  
  return await db
    .select()
    .from(users)

}

  


