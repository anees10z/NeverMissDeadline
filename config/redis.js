const redisUrl = process.env.REDIS_URL;
if (!redisUrl) throw new Error("REDIS_URL is missing from environment variables.");

let parsedUrl;
try {
  parsedUrl = new URL(redisUrl);
  if (!["redis:", "rediss:"].includes(parsedUrl.protocol)) throw new Error("Unsupported protocol");
} catch {
  throw new Error("REDIS_URL must be a valid redis:// or rediss:// URL.");
}

export const redisOptions = {
  host: parsedUrl.hostname,
  port: Number(parsedUrl.port || 6379),
  username: parsedUrl.username ? decodeURIComponent(parsedUrl.username) : undefined,
  password: parsedUrl.password ? decodeURIComponent(parsedUrl.password) : undefined,
  db: parsedUrl.pathname.length > 1 ? Number(parsedUrl.pathname.slice(1)) : 0,
  maxRetriesPerRequest: null,
  ...(parsedUrl.protocol === "rediss:" ? { tls: { servername: parsedUrl.hostname } } : {})
};
