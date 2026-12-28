import { NextResponse } from "next/server";
import { getAllProviders } from "@/server/store";

export const GET = () => NextResponse.json({ items: getAllProviders() });
