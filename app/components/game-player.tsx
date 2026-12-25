"use client";

import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { GameCanvas } from "@/app/components/game-canvas";
import type { Game } from "@/app/data/games";
import { getMountGame } from "@/app/games/registry";
import type { GameStats } from "@/app/games/types";

const PLAYER_NAME = "INVITADO";
const INITIAL_STATS: GameStats = { score: 0, lives: 3, level: 1 };

export function GamePlayer({ game }: { game: Game }) {
  const mount = getMountGame(game.id);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);
  const [over, setOver] = useState(false);
  const [saved, setSaved] = useState(false);
  const [name, setName] = useState(PLAYER_NAME);

  // After the last life the engine only animates the final explosion, so let it finish.
  const running = !paused && (!over || stats.lives === 0);
  const score = stats.score.toLocaleString("es-ES");

  const restart = () => {
    setRun((r) => r + 1);
    setStats(INITIAL_STATS);
    setPaused(false);
    setOver(false);
    setSaved(false);
    setName(PLAYER_NAME);
  };

  // With cacheComponents, Next keeps this route mounted (hidden) after navigating away.
  // Reset on hide so coming back doesn't reopen the pause overlay or the modal.
  useLayoutEffect(() => {
    return () => {
      setStats(INITIAL_STATS);
      setPaused(false);
      setOver(false);
      setSaved(false);
      setName(PLAYER_NAME);
    };
  }, []);

  return (
    <div className="av-player animate-fade-in">
      <div className="player-hud">
        <div className="flex flex-wrap gap-6">
          <div className="hud-stat">
            <div className="stat-label">Jugador</div>
            <div className="stat-value text-ink">{PLAYER_NAME}</div>
          </div>
          <div className="hud-stat">
            <div className="stat-label">Puntuación</div>
            <div className="stat-value">{score}</div>
          </div>
          <div className="hud-stat lives">
            <div className="stat-label">Vidas</div>
            <div className="stat-value">
              {stats.lives > 0 ? Array(stats.lives).fill("♥").join(" ") : "—"}
            </div>
          </div>
          <div className="hud-stat level">
            <div className="stat-label">Nivel</div>
            <div className="stat-value">{String(stats.level).padStart(2, "0")}</div>
          </div>
        </div>
        <div className="hud-actions">
          <button type="button" className="btn yellow" onClick={() => setPaused((p) => !p)}>
            {paused ? "REANUDAR" : "PAUSA"}
          </button>
          <button type="button" className="btn magenta" onClick={() => setOver(true)}>
            FIN
          </button>
          <Link className="btn ghost" href={`/juegos/${game.id}`}>
            SALIR
          </Link>
        </div>
      </div>

      <div className="crt">
        <div className="crt-screen">
          {mount ? (
            <GameCanvas
              key={run}
              mount={mount}
              label={`Pantalla de juego de ${game.title}`}
              running={running}
              onStatsChange={setStats}
              onGameOver={() => setOver(true)}
            />
          ) : (
            <div className="game-arena" aria-hidden="true">
              <div className="grid-floor" />
              <div className="enemy e1" />
              <div className="enemy e2" />
              <div className="enemy e3" />
              <div className="player-ship" />
            </div>
          )}
          {paused && (
            <div className="crt-content z-[5] bg-black/60">
              <div>
                <div className="pixel neon-yellow text-[22px]">EN PAUSA</div>
                <div className="mono mt-2.5 text-[11px] tracking-[0.16em] text-ink-dim">
                  PULSA REANUDAR PARA CONTINUAR
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="crt-bottom">
          <span className="led">SEÑAL OK</span>
          <span>{game.title} · CRT-83 · 60 HZ</span>
          <span>CARGA · 1MB</span>
        </div>
      </div>

      {over && (
        <div className="modal-bd">
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="game-over-title">
            <h2 id="game-over-title" className="font-bold">
              FIN DEL JUEGO
            </h2>
            <div className="final-label">PUNTUACIÓN FINAL</div>
            <div className="final">{score}</div>
            {!saved ? (
              <div className="input-row">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value.toUpperCase().slice(0, 10))}
                  placeholder="TUS INICIALES"
                  aria-label="Tus iniciales"
                />
                <button type="button" className="btn yellow" onClick={() => setSaved(true)}>
                  GUARDAR PUNTUACIÓN
                </button>
              </div>
            ) : (
              <div className="toast-saved" role="status">
                ▸ PUNTUACIÓN GUARDADA_
              </div>
            )}
            <div className="actions">
              <button type="button" className="btn" onClick={restart}>
                JUGAR DE NUEVO
              </button>
              <Link className="btn magenta" href="/juegos">
                VOLVER AL VAULT
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
