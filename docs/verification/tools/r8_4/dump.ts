import { writeFileSync } from "node:fs";
import { billContentsR8_4 } from "../../../../packages/seed/main/bill-contents-r8-4-data";

writeFileSync(process.argv[2], JSON.stringify(billContentsR8_4, null, 2));
