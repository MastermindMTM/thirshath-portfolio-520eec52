import { motion } from "framer-motion";
import { Gamepad2, ExternalLink, Monitor } from "lucide-react";
import bgImage from "@/assets/img/bg.jpeg";

const GAME_URL =
  "https://play.unity.com/en/games/603eca37-a5cd-4cc5-9167-0b1692b5abe7/output";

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
            <span className="text-gradient">Game</span>
          </h2>
          <div className="w-16 h-1 bg-primary rounded mb-4" />
          <p className="flex items-center gap-2 text-sm text-muted-foreground mb-10">
            <Monitor className="w-4 h-4" />
            This game is best experienced on a PC browser — not supported on mobile devices.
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
      </div>
    </section>
  );
};

export default GameSection;
