const fs = require("fs");

const followersRaw = JSON.parse(fs.readFileSync("./followers_1.json", "utf8"));
const followingRaw = JSON.parse(fs.readFileSync("./following.json", "utf8"));

function extractUsernamesFromFollowers(arr) {
  return arr
    .map((item) => item?.string_list_data?.[0]?.value)
    .filter(Boolean)
    .map((u) => String(u).replace(/^@/, ""));
}

function extractUsernamesFromFollowing(arr) {
  return arr
    .map((item) => item?.title)
    .filter(Boolean)
    .map((u) => String(u).replace(/^@/, ""));
}

const followersArr = extractUsernamesFromFollowers(followersRaw);

const followingList = followingRaw?.relationships_following;
if (!Array.isArray(followingList)) {
  throw new Error("following.json no tiene relationships_following como array");
}
const followingArr = extractUsernamesFromFollowing(followingList);

console.log("followers extracted:", followersArr.length);
console.log("following extracted:", followingArr.length);
console.log("sample following:", followingArr.slice(0, 5));

const followersSet = new Set(followersArr);
const notFollowingBack = followingArr.filter((u) => !followersSet.has(u));

console.log("\nNo te siguen de vuelta:\n");
console.log(notFollowingBack.join("\n"));
console.log(`\nTotal: ${notFollowingBack.length}\n`);

const suspect = "maguifloresp";

console.log("\n--- AUDIT ---");
console.log("suspect:", suspect);
console.log("in followingArr:", followingArr.includes(suspect));
console.log("in followersArr:", followersArr.includes(suspect));
console.log("in notFollowingBack:", notFollowingBack.includes(suspect));
console.log("followersSet has:", followersSet.has(suspect));
