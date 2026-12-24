"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchPublicProfile } from "@/lib/api/users";
import { useParams } from "next/navigation";
import Image from "next/image";
import { Loader2, Calendar, MapPin } from "lucide-react";
import { BookCard } from "@/components/books/BookCard";

export default function PublicProfilePage() {
  const params = useParams();
  const userId = params.userId as string;

  const { data, isLoading, isError } = useQuery({
    queryKey: ["publicProfile", userId],
    queryFn: () => fetchPublicProfile(userId),
    enabled: !!userId,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 text-ink animate-spin" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="text-center py-12">
        <p className="text-oxblood font-mono">User not found or suspended.</p>
      </div>
    );
  }

  const { user, activeListings } = data;
  const joinDate = new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <div className="max-w-5xl mx-auto py-8 px-4">
      {/* Profile Header */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 bg-paper border border-paper-line rounded-lg p-8 shadow-sm mb-8">
        <div className="relative w-32 h-32 shrink-0 rounded-full bg-paper-dark border-2 border-paper-line overflow-hidden">
          {user.avatarUrl ? (
            <Image
              src={user.avatarUrl}
              alt={user.username}
              fill
              sizes="128px"
              className="object-cover"
              unoptimized={user.avatarUrl.includes("ui-avatars.com") || user.avatarUrl.includes(".svg")}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl font-mono text-ink-muted bg-paper-dark">
              {user.username.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        
        <div className="flex-1 text-center md:text-left space-y-3">
          <h1 className="text-3xl font-bold font-mono tracking-tight text-ink">{user.username}</h1>
          
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-ink-muted text-sm font-mono uppercase tracking-wider">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" /> Joined {joinDate}
            </span>
            {user.location?.cityName && (
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" /> {user.location.cityName}
              </span>
            )}
            <span className="bg-leaf/10 text-leaf px-2 py-1 rounded-sm border border-leaf/20 font-bold">
              {user.pointsBalance} PTS
            </span>
          </div>

          {user.bio ? (
            <p className="text-ink max-w-2xl leading-relaxed mt-4">{user.bio}</p>
          ) : (
            <p className="text-ink-muted italic mt-4">This user hasn't added a bio yet.</p>
          )}
        </div>
      </div>

      {/* Active Listings */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-paper-line pb-4">
          <h2 className="text-xl font-bold font-mono uppercase tracking-wider text-ink">
            Active Listings ({activeListings.length})
          </h2>
        </div>

        {activeListings.length === 0 ? (
          <div className="text-center py-16 bg-paper border border-paper-line border-dashed rounded-lg">
            <p className="text-ink-muted font-mono uppercase tracking-widest text-sm">No active listings</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {activeListings.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
