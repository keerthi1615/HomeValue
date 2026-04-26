import { db, propertiesTable, usersTable } from "@workspace/db";
import { eq, isNull } from "drizzle-orm";

async function main() {
  const [riya] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, "riya@homevalue.in"));
  if (!riya) {
    console.log("Demo user not found");
    return;
  }
  const r = await db
    .update(propertiesTable)
    .set({ userId: riya.id })
    .where(isNull(propertiesTable.userId))
    .returning();
  console.log("Linked", r.length, "properties to", riya.email);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
