"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Fixture } from "@gauntlet/txline";
import { clsx } from "clsx";

const WORLD_CUP_COMPETITION_ID = 500001; // TxLINE World Cup competition ID

export function MatchLobby() {
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchFixtures() {
      try {
        const res = await fetch(
          `/api/fixtures?competitionId=${WORLD_CUP_COMPETITION_ID}`
        );
        const data = await res.json();
        setFixtures(data);
      } catch (err) {
        console.error("Failed to fetch fixtures:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchFixtures();
  }, []);

  // Separate live vs upcoming
  const now = Date.now();
  const liveFixtures = fixtures.filter((f) => {
    const start = new Date(f.StartTime).getTime();
    return start <= now && now <= start + 120 * 60 * 1000; // within 2 hours of kickoff
  });
  const upcomingFixtures = fixtures
    .filter((f) => new Date(f.StartTime).getTime() > now)
    .slice(0, 5);

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-20 bg-card rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {liveFixtures.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-volt animate-pulse" />
            <span className="text-sm font-mono text-volt uppercase tracking-widest">
              Live Now
            </span>
          </div>
          {liveFixtures.map((f) => (
            <FixtureCard
              key={f.FixtureId}
              fixture={f}
              isLive
              onClick={() => router.push(`/match/${f.FixtureId}`)}
            />
          ))}
        </div>
      )}

      {upcomingFixtures.length > 0 && (
        <div className="space-y-3">
          <span className="text-sm font-mono text-white/40 uppercase tracking-widest">
            Upcoming
          </span>
          {upcomingFixtures.map((f) => (
            <FixtureCard
              key={f.FixtureId}
              fixture={f}
              isLive={false}
              onClick={() => router.push(`/match/${f.FixtureId}`)}
            />
          ))}
        </div>
      )}

      {fixtures.length === 0 && (
        <div className="text-center py-16 text-white/30">
          <p>No fixtures available right now.</p>
          <p className="text-sm mt-1">Check back on match day.</p>
        </div>
      )}
    </div>
  );
}

function FixtureCard({
  fixture,
  isLive,
  onClick,
}: {
  fixture: Fixture;
  isLive: boolean;
  onClick: () => void;
}) {
  const kickoff = new Date(fixture.StartTime);

  return (
    <button
      onClick={onClick}
      className={clsx(
        "w-full text-left bg-card border rounded-xl p-4 transition-all duration-150",
        isLive
          ? "border-volt/30 hover:border-volt/60 hover:bg-pitch-light"
          : "border-white/5 hover:border-white/15 hover:bg-pitch-light"
      )}
    >
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold text-base">
              {fixture.Participant1}
            </span>
            <span className="text-white/30 text-sm">vs</span>
            <span className="font-display font-semibold text-base">
              {fixture.Participant2}
            </span>
          </div>
          <div className="text-white/40 text-xs font-mono">
            {isLive ? (
              <span className="text-volt">LIVE</span>
            ) : (
              kickoff.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })
            )}
          </div>
        </div>

        <div
          className={clsx(
            "text-xs font-mono px-3 py-1 rounded-full",
            isLive
              ? "bg-volt text-pitch font-bold"
              : "bg-white/5 text-white/40"
          )}
        >
          {isLive ? "ENTER" : "SOON"}
        </div>
      </div>
    </button>
  );
}
