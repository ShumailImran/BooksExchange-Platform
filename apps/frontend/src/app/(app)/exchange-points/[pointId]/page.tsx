import { cache } from "react";
import type { Metadata } from "next";
import { fetchExchangePointById } from "@/lib/api/exchangePoints";
import { StallDetailContent } from "@/components/stalls/StallDetailContent";

const getCachedStall = cache(async (id: string) => {
  try {
    const res = await fetchExchangePointById(id);
    return res.exchangePoint;
  } catch {
    return null;
  }
});

interface PageProps {
  params: Promise<{ pointId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { pointId } = await params;
  const stall = await getCachedStall(pointId);

  if (!stall) {
    return {
      title: "Exchange Stall Details | BooksExchange",
      description: "View community exchange stall details, coordinates, and operating hours.",
    };
  }

  return {
    title: `${stall.name} — Community Exchange Stall | BooksExchange`,
    description:
      stall.description || `Community book stall in ${stall.address}. Physical drop-off and pickup point.`,
    openGraph: {
      title: `${stall.name} — BooksExchange Stall`,
      description: stall.description || `Community book stall in ${stall.address}.`,
    },
    twitter: {
      card: "summary_large_image",
      title: `${stall.name} — BooksExchange Stall`,
      description: stall.description || `Community book stall in ${stall.address}.`,
    },
  };
}

export default async function ExchangePointDetailPage({ params }: PageProps) {
  const { pointId } = await params;
  return <StallDetailContent pointId={pointId} />;
}
