import { writeFileSync } from "node:fs";
import { billContentsR8_4Giin } from "../../../../packages/seed/main/bill-contents-r8-4-giin-data";

writeFileSync(process.argv[2], JSON.stringify(billContentsR8_4Giin, null, 2));
