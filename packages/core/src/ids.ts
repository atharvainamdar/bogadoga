import { randomBytes } from "node:crypto";

const ALPHABET = "0123456789abcdefghjkmnpqrstvwxyz";

/**
 * Prefixed, time-sortable, collision-resistant IDs: `bk_0h2k...`.
 * Sortability keeps ledger scans and pagination cheap without an extra index.
 */
export function newId(prefix: string): string {
  const time = Date.now();
  let timePart = "";
  let t = time;
  for (let i = 0; i < 9; i++) {
    timePart = ALPHABET[t % 32] + timePart;
    t = Math.floor(t / 32);
  }
  const rand = randomBytes(10);
  let randPart = "";
  for (let i = 0; i < 10; i++) {
    randPart += ALPHABET[(rand[i] as number) % 32];
  }
  return `${prefix}_${timePart}${randPart}`;
}

export const ID_PREFIXES = {
  user: "usr",
  session: "ses",
  penName: "pen",
  book: "bk",
  bookVersion: "bkv",
  chapter: "ch",
  gateRun: "gr",
  event: "evt",
  job: "job",
  suggestion: "sug",
  review: "rev",
  club: "club",
  clubPost: "cp",
  emailList: "el",
  emailSequence: "esq",
  subscriber: "sub",
  socialAccount: "soc",
  socialPost: "sp",
  arcTeam: "arc",
  arcMember: "arcm",
  adCampaign: "ad",
  launchPlan: "lp",
  site: "site",
  storePush: "push",
  universe: "uni",
  universeEntry: "une",
  course: "crs",
  courseLesson: "cl",
  byokKey: "key",
  imprint: "imp",
  imprintMember: "impm",
  royaltyEntry: "roy",
  shelfItem: "shf",
  readingProgress: "rp",
  chatMessage: "msg",
  incident: "inc",
} as const;
