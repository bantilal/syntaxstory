import { PDFDocument } from 'pdf-lib';

export async function pageCount(data: ArrayBuffer) { return (await PDFDocument.load(data)).getPageCount(); }
export async function merge(files: ArrayBuffer[]) {
  const out = await PDFDocument.create();
  for (const data of files) {
    const doc = await PDFDocument.load(data);
    (await out.copyPages(doc, doc.getPageIndices())).forEach((p) => out.addPage(p));
  }
  return out.save();
}
