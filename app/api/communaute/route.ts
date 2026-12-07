import { formHandler } from "@/lib/server/handle";
import { validateWall } from "@/lib/validation";
// Les messages partent en modération (webhook / e-mail) avant d'être ajoutés au mur.
export const POST = formHandler("communaute", validateWall);
