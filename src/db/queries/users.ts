import { eq } from "drizzle-orm";
import { db } from "../client.js";
import { users, type User } from "../schema.js";

type DatabaseError = {
  cause?: {
    constraint_name?: string;
  };
};


export async function createUser(name: string): Promise<User> {
  try {
    const [result] = await db.insert(users).values({ name }).returning();
    return result;
  } catch (err) {
    const constraint = (err as DatabaseError).cause?.constraint_name;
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


export async function getUser(name: string): Promise<User> {
  const [result] = await db
    .select()
    .from(users)
    .where(eq(users.name, name));

  if (!result) {
    throw new Error(`User "${name}" does not exist.`);
  }

  return result;
}


export async function deleteAllUsers(): Promise<void> {

  await db.delete(users)


}

export async function getUsers(): Promise<User[]> {
  
  return await db
    .select()
    .from(users)

}

  
