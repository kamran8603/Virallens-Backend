import mongoose from "mongoose";

export const getGridFSBucket = () => {
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error("Database is not connected");
  }
  return new mongoose.mongo.GridFSBucket(db, {
    bucketName: "pdfs",
  });
};
export const uploadFile = async (
  fileName: string,
  buffer: Buffer,
): Promise<string> => {
  const bucket = getGridFSBucket();
  const uploadStream = bucket.openUploadStream(fileName);
  return new Promise<string>((resolve, reject) => {
    uploadStream.on("finish", () => {
      resolve(uploadStream.id.toString());
    });

    uploadStream.on("error", (error) => {
      reject(error);
    });
    uploadStream.end(buffer);
  });
};

export const deleteFile = async(
    storageKey:string
):Promise<void>=>{
const bucket = getGridFSBucket();
const fileId = new mongoose.Types.ObjectId(storageKey);
await bucket.delete(fileId)
}
