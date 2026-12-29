import { motion } from "framer-motion";
import { Gamepad2, ExternalLink, Monitor, Sparkles, Play } from "lucide-react";
import bgImage from "@/assets/img/bg.jpeg";
import TiltCard3D from "./TiltCard3D";

const GAME_URL =
  "https://play.unity.com/en/games/603eca37-a5cd-4cc5-9167-0b1692b5abe7/output";

const games = [
  {
    title: "Midnight Spark",
    platform: "Unity WebGL",
    thumbnail: "/games/midnight-spark.jpg",
    url: "https://play.unity.com/api/v1/games/game/cd6ff8bd-f52f-4813-a550-6b7fe3e40bc5/build/latest/frame",
  },
  {
    title: "The Lamplighter of Fogmere",
    platform: "Unity WebGL",
    thumbnail: "/games/lamplighter-of-fogmere.jpg",
    url: "https://play.unity.com/api/v1/games/game/ebad82b5-88d1-452e-922a-1009b43a3ea2/build/latest/frame",
  },
  {
    title: "Chess 10 Dominion",
    platform: "Google Labs · Pillowfort",
    thumbnail: "/games/chess-10-dominion.jpg",
    url: "https://labs.google.com/pillowfort/g/86c8e520-1d5d-4f18-b104-ba474baca4d8",
  },
  {
    title: "Whispering Woods",
    platform: "Google Labs · Pillowfort",
    thumbnail: "/games/whispering-woods.jpg",
    url: "https://labs.google.com/pillowfort/g/76186f7a-7f31-4e75-b916-1294d1e9619f",
  },
  {
    title: "Fogmere Postman",
    platform: "Google Labs · Pillowfort",
    thumbnail: "/games/fogmere-postman.jpg",
    url: "https://labs.google.com/pillowfort/g/60ca06ba-932d-4000-8d2f-c20023787171",
  },
  {
    title: "Fogmere Lamplighter",
    platform: "Google Labs · Pillowfort",
    thumbnail: "/games/fogmere-lamplighter.jpg",
    url: "https://labs.google.com/pillowfort/g/bee41325-53c2-42f7-9fc3-71224fca59df",
  },
  {
    title: "Void Wreck Salvage",
    platform: "Google Labs · Pillowfort",
    thumbnail: "/games/void-wreck-salvage.jpg",
    url: "https://labs.google.com/pillowfort/g/49e5690d-b042-4a66-9da1-0da7be360899",
  },
  {
    title: "Keeper of the Tides",
    platform: "Google Labs · Pillowfort",
    thumbnail: "/games/keeper-of-the-tides.jpg",
    url: "https://labs.google.com/pillowfort/g/7aeca5c4-94d3-4a77-a6aa-8ccae2ec59c9",
  },
  {
    title: "Christmas Gokart",
    platform: "Unity WebGL",
    thumbnail: "/games/christmas-gokart.jpg",
    url: "https://play.unity.com/en/games/b4835f1f-a886-498f-a1b3-eceb1c40f8cc/christmas-gokart",
  },
  {
    title: "The Last Ark",
    platform: "Unity WebGL",
    thumbnail: "/games/the-last-ark.jpg",
    url: "https://play.unity.com/en/games/b0e2dee0-0ecd-4bd9-8119-d5aca78a13f7/the-last-ark",
  },
];

const GameSection = () => {
  return (
    <section id="game" className="section-padding">
      <div className="max-w-6xl mx-auto">
        {/* Section heading */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-2">
            Interactive <span className="text-gradient">Games</span>
          </h2>
          <div className="w-16 h-1 bg-primary rounded mb-4" />
          <p className="flex items-center gap-2 text-sm text-muted-foreground mb-10">
            <Monitor className="w-4 h-4 shrink-0 text-primary" />
            Playable 3D worlds &amp; interactive prototypes built with Unity WebGL and Google Labs Pillowfort.
          </p>
        </motion.div>

        {/* Featured Game card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          <TiltCard3D maxTilt={4} className="rounded-2xl">
            <a
              href={GAME_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group block glass rounded-2xl overflow-hidden cursor-pointer"
            >
              {/* Image container */}
              <div className="relative overflow-hidden">
                <img
                  src={bgImage}
                  alt="Basic Car Game — Playable Unity WebGL Racing Game"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-64 md:h-80 object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent transition-opacity duration-300" />

                {/* Play button overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="w-20 h-20 rounded-full bg-primary/95 backdrop-blur-sm flex items-center justify-center shadow-lg shadow-primary/30 transition-transform duration-300 group-hover:scale-110">
                    <Play className="w-8 h-8 text-primary-foreground ml-1 fill-current" />
                  </div>
                </div>

                {/* Bottom info bar */}
                <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-black/65 border border-white/15 px-3 py-1 mb-2.5 backdrop-blur-md">
                      <Gamepad2 className="w-4 h-4 text-orange-400" />
                      <span className="text-[11px] font-semibold uppercase tracking-widest text-orange-300">
                        Featured · Unity WebGL
                      </span>
                    </div>
                    <h3 className="text-xl md:text-2xl font-bold text-white">
                      Basic Car Game
                    </h3>
                    <p className="text-sm text-gray-200 mt-1">
                      Click to launch &amp; play directly in your browser
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-2 rounded-lg bg-white/10 border border-white/20 px-4 py-2 text-sm font-medium text-white backdrop-blur-md group-hover:bg-primary group-hover:border-primary group-hover:text-primary-foreground transition-colors duration-300">
                    <span className="hidden sm:inline">Play Now</span>
                    <ExternalLink className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </a>
          </TiltCard3D>
        </motion.div>

        {/* Playable Games Grid with Individual Thumbnails */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game, index) => {
            const isUnity = game.platform.includes("Unity");
            return (
              <motion.div
                key={game.url}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(index * 0.04, 0.24) }}
              >
                <TiltCard3D maxTilt={6} className="rounded-xl">
                  <a
                    href={game.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full flex-col overflow-hidden rounded-xl border border-border/70 bg-card/90 shadow-sm transition-all duration-300 hover:border-primary/60 dark:bg-card/65 dark:shadow-none"
                  >
                    {/* Game Thumbnail */}
                    <div className="relative aspect-video w-full overflow-hidden bg-muted">
                      <img
                        src={game.thumbnail}
                        alt={`${game.title} thumbnail`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

                      {/* Platform badge */}
                      <span
                        className={`absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-md ${
                          isUnity ? "text-orange-300" : "text-purple-200"
                        }`}
                      >
                        {isUnity ? (
                          <Gamepad2 className="h-3 w-3 text-orange-400" />
                        ) : (
                          <Sparkles className="h-3 w-3 text-purple-300" />
                        )}
                        {game.platform}
                      </span>

                      {/* Index number */}
                      <span className="absolute top-3 right-3 rounded-full bg-black/55 px-2 py-0.5 font-mono text-[10px] text-white/80 backdrop-blur-md">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      {/* Hover play icon */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/95 text-primary-foreground shadow-lg shadow-primary/30 transition-transform duration-300 group-hover:scale-110">
                          <Play className="ml-0.5 h-5 w-5 fill-current" />
                        </div>
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="flex flex-1 items-center justify-between gap-3 p-4">
                      <h3 className="text-base font-bold text-foreground transition-colors group-hover:text-primary">
                        {game.title}
                      </h3>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-muted-foreground transition-colors group-hover:text-primary">
                        Play
                        <ExternalLink className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </a>
                </TiltCard3D>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default GameSection;
