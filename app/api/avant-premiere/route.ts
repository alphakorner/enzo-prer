import { formHandler } from "@/lib/server/handle";
import { validateSignup } from "@/lib/validation";
export const POST = formHandler("avant-premiere", validateSignup);
