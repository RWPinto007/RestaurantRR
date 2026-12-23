export function docId(doc: { id?: string; _id?: { toString(): string } | string }) {
  if (doc.id) {
    return doc.id;
  }
  if (!doc._id) {
    return '';
  }
  return typeof doc._id === 'string' ? doc._id : doc._id.toString();
}
