import { and, eq, isNull, or } from "drizzle-orm";

export const getUserOwnershipFilter = ({
  userId,
  userEmail,
  userIdColumn,
  legacyEmailColumn,
}) => {
  if (!userEmail) {
    return eq(userIdColumn, userId);
  }

  return or(
    eq(userIdColumn, userId),
    and(isNull(userIdColumn), eq(legacyEmailColumn, userEmail))
  );
};
