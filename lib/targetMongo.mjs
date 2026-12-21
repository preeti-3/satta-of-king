export function isAffectedMongoUri(uri) {
  const match = uri?.match(/^mongodb\+srv:\/\/([^/]+)\/([^?]*)(?:\?.*)?$/);
  if (!match) return false;
  const host = match[1].slice(match[1].lastIndexOf("@") + 1).toLowerCase();
  try {
    return host === "cluster0.szokn.mongodb.net" && decodeURIComponent(match[2]) === "goodluck";
  } catch {
    return false;
  }
}

