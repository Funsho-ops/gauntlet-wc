import { MatchLobby } from "@/components/MatchLobby";
import { Header } from "@/components/Header";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      <section className="flex-1 flex flex-col items-center justify-start pt-8 px-4 pb-16">
        <div className="max-w-2xl w-full space-y-6">
          {/* Hero */}
          <div className="text-center space-y-3 mb-8">
            <h1 className="text-4xl md:text-5xl font-bold font-display tracking-tight">
              The <span className="text-volt">Gauntlet</span>
            </h1>
            <p className="text-white/60 text-lg">
              Predict live match events. Build your streak. Prove you know the game.
            </p>
          </div>
          <MatchLobby />
        </div>
      </section>
    </main>
  );
}
