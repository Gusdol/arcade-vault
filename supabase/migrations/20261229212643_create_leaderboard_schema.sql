-- SPEC 06: catálogo de juegos, perfiles y puntuaciones, de solo lectura.

-- Tablas

create table public.games (
  id         text primary key,
  title      text not null,
  short      text not null,
  long       text not null,
  cat        text not null check (cat in ('ARCADE', 'PUZZLE', 'SHOOTER', 'VERSUS')),
  cover      text not null,
  color      text not null check (color in ('cyan', 'magenta', 'yellow', 'green')),
  controls   text,                    -- null: "TECLADO / TÁCTIL"
  sort_order integer not null unique  -- orden del catálogo
);

create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  name       text not null unique check (char_length(name) between 1 and 10 and name = upper(name)),
  created_at timestamptz not null default now()
);

create table public.scores (
  id         bigint generated always as identity primary key,
  game_id    text not null references public.games (id),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  score      integer not null check (score >= 0),
  created_at timestamptz not null default now()
);

-- Índices

create index scores_ranking_idx on public.scores (game_id, user_id, score desc, created_at);
create index scores_user_id_idx on public.scores (user_id);

-- Vistas

-- La mejor partida de cada jugador en cada juego. Si repite su mejor marca, cuenta la más antigua.
create view public.leaderboard
with (security_invoker = true) as
select
  best.game_id,
  row_number() over (
    partition by best.game_id
    order by best.score desc, best.created_at, best.id
  ) as rank,
  profiles.name,
  best.score,
  best.created_at
from (
  select distinct on (game_id, user_id) id, game_id, user_id, score, created_at
  from public.scores
  order by game_id, user_id, score desc, created_at, id
) as best
join public.profiles on profiles.id = best.user_id;

-- Una fila por juego, también sin partidas.
create view public.game_stats
with (security_invoker = true) as
select
  games.id as game_id,
  max(scores.score) as best,
  count(scores.id) as plays
from public.games
left join public.scores on scores.game_id = games.id
group by games.id;

-- Row Level Security: solo lectura. Las políticas de escritura llegan en specs posteriores.

alter table public.games enable row level security;
alter table public.profiles enable row level security;
alter table public.scores enable row level security;

create policy "Lectura pública de juegos" on public.games
  for select to anon, authenticated using (true);
create policy "Lectura pública de perfiles" on public.profiles
  for select to anon, authenticated using (true);
create policy "Lectura pública de puntuaciones" on public.scores
  for select to anon, authenticated using (true);

-- Permisos explícitos, sin depender de los permisos por defecto del proyecto.

revoke all on public.games, public.profiles, public.scores, public.leaderboard, public.game_stats
  from anon, authenticated;
grant select on public.games, public.profiles, public.scores, public.leaderboard, public.game_stats
  to anon, authenticated;
