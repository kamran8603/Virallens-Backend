import { model, Types, Schema } from "mongoose";

interface IDocument{
    userId:Types.ObjectId,
    fileName:string,
    storageKey:string,
    fileSize:number,
    mimeType:string,
    status:string,
    version:number,
}
const documentSchema = new Schema<IDocument>(
    {
        userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
},
        fileName:{
            type:String,
            required:true,
        },
        storageKey:{
            type:String,
            required:true,
        },
        fileSize:{
            type:Number,
            required:true,
        },
        mimeType:{
            type:String,
            required:true,
        },
       status: {
    type: String,
    enum: ["pending", "processing", "completed", "failed"],
    default: "pending"
},
      version: {
    type: Number,
    default: 1
}

    },{timestamps:true},
)

const Document = model<IDocument>("Document", documentSchema);
export default Document;