const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  throw new Error("REDIS_URL is missing from environment variables.");
}

const parsedUrl = new URL(redisUrl);

export const redisOptions = {
  host: parsedUrl.hostname,
  port: Number(parsedUrl.port || 6379),
  username: parsedUrl.username || undefined,
  password: parsedUrl.password || undefined,
  db: parsedUrl.pathname.length > 1
    ? Number(parsedUrl.pathname.slice(1))
    : 0,
  ...(parsedUrl.protocol === "rediss:" ? { tls: {} } : {})
};
