import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI || "";
const options = {};

let clientPromise: Promise<MongoClient>;

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

if (uri) {
  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClientPromise) {
      const client = new MongoClient(uri, options);
      global._mongoClientPromise = client.connect();
    }
    clientPromise = global._mongoClientPromise;
  } else {
    const client = new MongoClient(uri, options);
    clientPromise = client.connect();
  }
} else {
  // MONGODB_URI가 없으면 연결 시도 시 에러를 던지는 프록시
  clientPromise = new Promise((_, reject) => {
    reject(new Error("MONGODB_URI 환경 변수를 설정해주세요"));
  });
}

export default clientPromise;
