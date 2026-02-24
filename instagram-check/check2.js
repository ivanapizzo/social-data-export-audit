const fs = require("fs");

// === INPUT FILES ===
const followersRaw = JSON.parse(fs.readFileSync("./followers_1.json", "utf8"));
const followingRaw = JSON.parse(fs.readFileSync("./following.json", "utf8"));

// === HELPERS ===
function norm(u) {
  return String(u).replace(/^@/, "").trim().toLowerCase().normalize("NFKC");
}

// Followers: username viene en string_list_data[0].value y timestamp en string_list_data[0].timestamp
function extractFollowersWithTimestamp(arr) {
  if (!Array.isArray(arr)) throw new Error("followers_1.json no es un array");
  return arr
    .map((item) => {
      const s = item?.string_list_data?.[0];
      const user = s?.value ? norm(s.value) : null;
      const ts = typeof s?.timestamp === "number" ? s.timestamp : null;
      if (!user) return null;
      return { user, timestamp: ts };
    })
    .filter(Boolean);
}

// Following: en tu export el username viene en item.title
// El timestamp suele venir en string_list_data[0].timestamp (aunque el href no tenga value)
function extractFollowingWithTimestamp(arr) {
  if (!Array.isArray(arr))
    throw new Error("relationships_following no es un array");
  return arr
    .map((item) => {
      const user = item?.title ? norm(item.title) : null;
      const s = item?.string_list_data?.[0];
      const ts = typeof s?.timestamp === "number" ? s.timestamp : null;
      if (!user) return null;
      return { user, timestamp: ts };
    })
    .filter(Boolean);
}

// === EXTRACT ===
const followersWithTs = extractFollowersWithTimestamp(followersRaw);

const followingList = followingRaw?.relationships_following;
if (!Array.isArray(followingList)) {
  throw new Error("following.json no tiene relationships_following como array");
}
const followingWithTs = extractFollowingWithTimestamp(followingList);

// User-only arrays (normalizados)
const followersArr = followersWithTs.map((x) => x.user);
const followingArr = followingWithTs.map((x) => x.user);

// === STATS ===
console.log("followers extracted:", followersArr.length);
console.log("following extracted:", followingArr.length);
console.log("sample following:", followingWithTs.slice(0, 5));

// === DIFF: following - followers ===
const followersSet = new Set(followersArr);

const notFollowingBackWithTs = followingWithTs.filter(
  (item) => !followersSet.has(item.user)
);

// === OUTPUT (FULL LIST) ===
console.log("\nNo te siguen de vuelta:\n");
console.log(notFollowingBackWithTs.map((x) => x.user).join("\n"));
console.log(`\nTotal: ${notFollowingBackWithTs.length}\n`);

// === SORT BY TIME (IF AVAILABLE) ===
// Nota: "timestamp" puede ser null en algunos items. Los mandamos al final.
function sortByTimestampAsc(a, b) {
  if (a.timestamp == null && b.timestamp == null) return 0;
  if (a.timestamp == null) return 1;
  if (b.timestamp == null) return -1;
  return a.timestamp - b.timestamp;
}

function sortByTimestampDesc(a, b) {
  if (a.timestamp == null && b.timestamp == null) return 0;
  if (a.timestamp == null) return 1;
  if (b.timestamp == null) return -1;
  return b.timestamp - a.timestamp;
}

// Más antiguos primero
const notFollowingBackOldestFirst = [...notFollowingBackWithTs].sort(
  sortByTimestampAsc
);
// Más recientes primero
const notFollowingBackNewestFirst = [...notFollowingBackWithTs].sort(
  sortByTimestampDesc
);

// Mostrar top 20 (ajustá si querés)
console.log("\n--- No follow back (más antiguos primero) TOP 20 ---");
notFollowingBackOldestFirst.slice(0, 20).forEach((x) => {
  const date = x.timestamp
    ? new Date(x.timestamp * 1000).toISOString().slice(0, 10)
    : "sin-ts";
  console.log(`${date}  ${x.user}`);
});

console.log("\n--- No follow back (más recientes primero) TOP 50 ---");
notFollowingBackNewestFirst.slice(0, 50).forEach((x) => {
  const date = x.timestamp
    ? new Date(x.timestamp * 1000).toISOString().slice(0, 10)
    : "sin-ts";
  console.log(`${date}  ${x.user}`);
});

// === OPTIONAL: EXPORT TXT WITH TIMESTAMP ===
const lines = notFollowingBackNewestFirst.map((x) => {
  const date = x.timestamp ? new Date(x.timestamp * 1000).toISOString() : "";
  return `${x.user}${date ? " | " + date : ""}`;
});
fs.writeFileSync("./no_me_siguen_con_timestamp.txt", lines.join("\n"), "utf8");
console.log("\nGuardado en no_me_siguen_con_timestamp.txt\n");

// === AUDIT ===
console.log("\n--- AUDIT ---");
console.log("in followingArr:", followingArr.includes(suspect));
console.log("in followersArr:", followersArr.includes(suspect));
console.log(
  "in notFollowingBack:",
  notFollowingBackWithTs.some((x) => x.user === suspect)
);
console.log("followersSet has:", followersSet.has(suspect));
