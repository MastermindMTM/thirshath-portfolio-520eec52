import { motion } from "framer-motion";
import { Gamepad2, ExternalLink, Monitor } from "lucide-react";
import bgImage from "@/assets/img/bg.jpeg";

const GAME_URL =
  "https://play.unity.com/en/games/603eca37-a5cd-4cc5-9167-0b1692b5abe7/output";

const games = [
  {
    title: "Unity WebGL Game 1",
    platform: "Unity WebGL",
    url: "https://play.unity.com/api/v1/games/game/cd6ff8bd-f52f-4813-a550-6b7fe3e40bc5/build/latest/frame",
  },
  {
    title: "Unity WebGL Game 2",
    platform: "Unity WebGL",
    url: "https://play.unity.com/api/v1/games/game/ebad82b5-88d1-452e-922a-1009b43a3ea2/build/latest/frame",
  },
  {
    title: "Pillowfort Experiment 1",
    platform: "Google Labs · Pillowfort",
    url: "https://labs.google.com/pillowfort/g/86c8e520-1d5d-4f18-b104-ba474baca4d8",
  },
  {
    title: "Pillowfort Experiment 2",
    platform: "Google Labs · Pillowfort",
    url: "https://labs.google.com/pillowfort/g/76186f7a-7f31-4e75-b916-1294d1e9619f",
  },
  {
    title: "Pillowfort Experiment 3",
    platform: "Google Labs · Pillowfort",
    url: "https://labs.google.com/pillowfort/g/60ca06ba-932d-4000-8d2f-c20023787171",
  },
  {
    title: "Pillowfort Experiment 4",
    platform: "Google Labs · Pillowfort",
    url: "https://labs.google.com/pillowfort/g/bee41325-53c2-42f7-9fc3-71224fca59df",
  },
  {
    title: "Pillowfort Experiment 5",
    platform: "Google Labs · Pillowfort",
    url: "https://labs.google.com/pillowfort/g/49e5690d-b042-4a66-9da1-0da7be360899",
  },
  {
    title: "Pillowfort Experiment 6",
    platform: "Google Labs · Pillowfort",
    url: "https://labs.google.com/pillowfort/g/7aeca5c4-94d3-4a77-a6aa-8ccae2ec59c9",
  },
  {
    title: "Christmas Gokart",
    platform: "Unity WebGL",
    url: "https://play.unity.com/en/games/b4835f1f-a886-498f-a1b3-eceb1c40f8cc/christmas-gokart",
  },
  {
    title: "The Last Ark",
    platform: "Unity WebGL",
    url: "https://play.unity.com/en/games/b0e2dee0-0ecd-4bd9-8119-d5aca78a13f7/the-last-ark",
  },
];

const GameSection = () => {
  return (
    <section id="game" className="section-padding">
      <div className="max-w-5xl mx-auto">
        {/* Section heading */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-2">
            <span className="text-gradient">Games</span>
          </h2>
          <div className="w-16 h-1 bg-primary rounded mb-4" />
          <p className="flex items-center gap-2 text-sm text-muted-foreground mb-10">
            <Monitor className="w-4 h-4" />
            Explore interactive projects created with Unity and Google Labs Pillowfort.
          </p>
        </motion.div>

        {/* Game card */}
        <motion.a
          href={GAME_URL}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="group block glass rounded-2xl overflow-hidden cursor-pointer"
        >
          {/* Image container */}
          <div className="relative overflow-hidden">
            <img
              src={bgImage}
              alt="Play the racing game"
              className="w-full h-64 md:h-80 object-cover transition-transform duration-500 group-hover:scale-105"
            />

            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent transition-opacity duration-300" />

            {/* Play button overlay */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <motion.div
                whileHover={{ scale: 1.1 }}
                className="w-20 h-20 rounded-full bg-primary/90 backdrop-blur-sm flex items-center justify-center shadow-lg shadow-primary/30"
              >
                <svg
                  className="w-8 h-8 text-primary-foreground ml-1"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </motion.div>
            </div>

            {/* Bottom info bar */}
            <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Gamepad2 className="w-5 h-5 text-primary" />
                  <span className="text-xs font-semibold uppercase tracking-widest text-primary">
                    Unity WebGL
                  </span>
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-white">
                  Basic Car Game
                </h3>
                <p className="text-sm text-gray-300 mt-1">
                  Click to play in your browser
                </p>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-300 group-hover:text-primary transition-colors duration-300">
                <span className="hidden md:inline">Play Now</span>
                <ExternalLink className="w-5 h-5" />
              </div>
            </div>
          </div>
        </motion.a>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game, index) => (
            <motion.a
              key={game.url}
              href={game.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: Math.min(index * 0.04, 0.24) }}
              className="group flex min-h-32 items-center justify-between gap-4 rounded-xl border border-border/70 bg-card/90 p-5 shadow-sm transition-colors hover:border-primary/60 hover:bg-secondary/60 dark:bg-card/60 dark:shadow-none"
            >
              <div>
                <span className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                  <Gamepad2 className="h-4 w-4" />
                  {game.platform}
                </span>
                <h3 className="font-semibold text-foreground">{game.title}</h3>
              </div>
              <ExternalLink className="h-5 w-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GameSection;
