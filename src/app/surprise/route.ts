import { surpriseMe } from "@/app/actions/surprise";

export async function GET() {
  await surpriseMe();
}
