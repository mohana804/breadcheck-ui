import { createClient, RedisClientType } from "redis";

const cacheHostName = "qworks-dev.redis.cache.windows.net:6380";
const cachePassword = "u1D6NCxmEDJhwpblmhQw01iBMRI14EmJYAzCaBoaOF0=";

let redisClient: RedisClientType | undefined = undefined;

export async function initializeRedisClient(): Promise<void> {
  // Create the Redis client object
  redisClient = createClient({
    // rediss for TLS
    password: cachePassword,
    url: `rediss://${cacheHostName}`,
    // url: `redis://127.0.0.1:6379`, // Use the correct Redis URL format
  });

  redisClient.on("error", (e: Error) => {
    console.error(`Failed to create the Redis client with error:`);
    console.error(e);
  });

  try {
    // Connect to the Redis server
    await redisClient.connect();
    console.log(`Connected to Redis successfully!`);
  } catch (e) {
    console.error(`Connection to Redis failed with error:`);
    console.error(e);
  }
}

function isRedisWorking() {
  return !!redisClient?.isOpen;
}

export async function readDataByKey(key: string) {
  let cachedValue = undefined;

  if (isRedisWorking()) {
    const data = await redisClient?.get(key);
    
    if (data) {
      try {
        cachedValue = JSON.parse(data);
      } catch (error) {
        cachedValue = null;
      }
    }
  }

  return cachedValue;
}


export async function readAllData(key: string) {
  const startDate = new Date();
  // console.log("key:: ", key);
  return redisClient?.keys(key).then(async (data) => {
    // console.log("data:: ", data);
    if (data?.length === 0) {
      return [];
    }
    return await redisClient?.mGet(data).then((objs) => {
      // console.log("objs:: ", objs);
      const endDate = new Date();
      const seconds = (endDate.getTime() - startDate.getTime()) / 1000;
      // console.log("seconds :: ", seconds);
      // console.log(objs);
      return objs.map((obj) => JSON.parse(obj || "{message: 'Null value}"));
    });
  });
}

export async function readPaginatedData(
  key: string,
  page: number,
  size: number
) {
  const startIndex = page * size;
  const endIndex = startIndex + size;
  return redisClient?.keys(key).then(async (data) => {
    if (data?.length === 0) {
      return {
        content: [],
        currentPage: page,
        totalPages: 0,
        totalElements: 0,
      };
    }
    const slicedData = data.slice(startIndex, endIndex);

    return await redisClient?.mGet(slicedData).then((objs) => {
      return {
        content: objs.map((obj) => JSON.parse(obj || "{message: 'Null value}")),
        currentPage: page,
        totalPages: data.length / size,
        totalElements: data.length,
      };
    });
  });
}

export function disconnectRedisClient() {
  redisClient?.disconnect();
}
