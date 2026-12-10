import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const name = new URL(request.url).searchParams.get("name")?.trim();

  if (!name) {
    return NextResponse.json({ domain: null });
  }

  try {
    const response = await fetch(
      `https://autocomplete.clearbit.com/v1/companies/suggest?query=${encodeURIComponent(name)}`,
      {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(5000),
        next: { revalidate: 86400 },
      },
    );

    if (!response.ok) {
      return NextResponse.json({ domain: null });
    }

    const results = (await response.json()) as Array<{
      name?: string;
      domain?: string;
    }>;
    const match =
      results.find(
        (item) => item.name?.toLowerCase() === name.toLowerCase(),
      ) ?? results[0];

    return NextResponse.json({ domain: match?.domain ?? null });
  } catch {
    return NextResponse.json({ domain: null });
  }
}
