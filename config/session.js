
import session from "express-session";
import MongoStore from "connect-mongo";

export function createSessionMiddleware() {
  const isTest = process.env.NODE_ENV === "test";

  const mongoUrl = isTest
    ? process.env.TEST_MONGODB_URI
    : process.env.MONGODB_URI;

  if (!mongoUrl) {
    throw new Error(
      isTest
        ? "TEST_MONGODB_URI is missing in .env"
        : "MONGODB_URI is missing in .env"
    );
  }

  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
    throw new Error("SESSION_SECRET must be at least 32 characters.");
  }

  return session({
    name: "nmd.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    ...(isTest
      ? {}
      : {
          store: MongoStore.create({
            mongoUrl,
            collectionName: "sessions",
            ttl: 14 * 24 * 60 * 60,
            touchAfter: 24 * 60 * 60
          })
        }),

    cookie: {
      httpOnly: true,
      secure: !isTest && process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 14 * 24 * 60 * 60 * 1000
    }
  });
}
