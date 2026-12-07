import { formHandler } from "@/lib/server/handle";
import { validateContact } from "@/lib/validation";
export const POST = formHandler("contact", validateContact);
