import { text } from "node:stream/consumers";
import { PDFParse } from "pdf-parse";
export interface PdfPage {
    pageNumber: number;
    text: string;
}
export const extractPdfText = async (
    buffer: Buffer
): Promise<PdfPage[]> => {
 const parser = new PDFParse({
    data:buffer
 });
 try{
 const result = await parser.getText();
 return result.pages.map((page)=>{
    return{
pageNumber:page.num,
    text:page.text
    }
    
 })
 }
  finally {
        await parser.destroy();
    }
};
