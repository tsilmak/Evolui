create table users (
    id              uuid primary key default gen_random_uuid(),
    username        varchar(30)  not null,
    email           varchar(255) not null,
    password_hash   varchar(100) not null,
    display_name    varchar(60)  not null,
    avatar_url      text,
    private_account boolean      not null default false
);

create unique index users_username_key on users (lower(username));
create unique index users_email_key on users (lower(email));

create table refresh_tokens (
    id         uuid primary key default gen_random_uuid(),
    user_id    uuid        not null references users (id) on delete cascade,
    token_hash varchar(64) not null unique,
    expires_at timestamptz not null,
    revoked_at timestamptz
);

create index refresh_tokens_user_idx on refresh_tokens (user_id);

create table follows (
    follower_id uuid        not null references users (id) on delete cascade,
    followee_id uuid        not null references users (id) on delete cascade,
    created_at  timestamptz not null default now(),
    primary key (follower_id, followee_id),
    check (follower_id <> followee_id)
);

create index follows_followee_idx on follows (followee_id);

create table follow_requests (
    requester_id uuid        not null references users (id) on delete cascade,
    target_id    uuid        not null references users (id) on delete cascade,
    created_at   timestamptz not null default now(),
    primary key (requester_id, target_id),
    check (requester_id <> target_id)
);

create index follow_requests_target_idx on follow_requests (target_id, created_at);

create table exercises (
    id         varchar(50)  primary key,
    name       varchar(100) not null,
    muscle     varchar(30)  not null,
    equipment  varchar(30)  not null,
    image_path varchar(100) not null
);

create table exercise_steps (
    exercise_id varchar(50) not null references exercises (id) on delete cascade,
    position    integer     not null,
    text        text        not null,
    primary key (exercise_id, position)
);

create table routines (
    id         uuid primary key default gen_random_uuid(),
    user_id    uuid         not null references users (id) on delete cascade,
    name       varchar(100) not null,
    position   integer      not null
);

create index routines_user_idx on routines (user_id, position);

create table routine_exercises (
    id           uuid primary key default gen_random_uuid(),
    routine_id   uuid        not null references routines (id) on delete cascade,
    exercise_id  varchar(50) not null references exercises (id),
    position     integer     not null,
    rest_seconds integer     not null default 90 check (rest_seconds >= 0)
);

create index routine_exercises_routine_idx on routine_exercises (routine_id);

create table routine_sets (
    id                  uuid primary key default gen_random_uuid(),
    routine_exercise_id uuid          not null references routine_exercises (id) on delete cascade,
    position            integer       not null,
    kg                  numeric(6, 2) not null default 0 check (kg >= 0),
    reps                integer       not null default 0 check (reps >= 0)
);

create index routine_sets_exercise_idx on routine_sets (routine_exercise_id);

create table workout_sessions (
    id          uuid primary key default gen_random_uuid(),
    user_id     uuid         not null references users (id) on delete cascade,
    routine_id  uuid         references routines (id) on delete set null,
    name        varchar(100) not null,
    started_at  timestamptz  not null,
    finished_at timestamptz  not null,
    check (finished_at >= started_at)
);

create index workout_sessions_user_idx on workout_sessions (user_id, finished_at desc);

create table session_exercises (
    id           uuid primary key default gen_random_uuid(),
    session_id   uuid        not null references workout_sessions (id) on delete cascade,
    exercise_id  varchar(50) not null references exercises (id),
    position     integer     not null,
    rest_seconds integer     not null default 90 check (rest_seconds >= 0)
);

create index session_exercises_session_idx on session_exercises (session_id);
create index session_exercises_exercise_idx on session_exercises (exercise_id);

create table session_sets (
    id                  uuid primary key default gen_random_uuid(),
    session_exercise_id uuid          not null references session_exercises (id) on delete cascade,
    position            integer       not null,
    kg                  numeric(6, 2) not null default 0 check (kg >= 0),
    reps                integer       not null default 0 check (reps >= 0)
);

create index session_sets_exercise_idx on session_sets (session_exercise_id);

create table posts (
    id              uuid primary key default gen_random_uuid(),
    author_id       uuid         not null references users (id) on delete cascade,
    workout_id      uuid         unique references workout_sessions (id) on delete set null,
    title           varchar(100) not null,
    caption         text,
    shared_with_gym boolean      not null default false,
    created_at      timestamptz  not null default now()
);

create index posts_author_idx on posts (author_id, created_at desc);
create index posts_created_idx on posts (created_at desc);

create table post_images (
    post_id  uuid    not null references posts (id) on delete cascade,
    position integer not null,
    url      text    not null,
    alt      text    not null default '',
    primary key (post_id, position)
);

create table post_likes (
    post_id uuid not null references posts (id) on delete cascade,
    user_id uuid not null references users (id) on delete cascade,
    primary key (post_id, user_id)
);

create table comments (
    id         uuid primary key default gen_random_uuid(),
    post_id    uuid        not null references posts (id) on delete cascade,
    author_id  uuid        not null references users (id) on delete cascade,
    text       text        not null,
    created_at timestamptz not null default now()
);

create index comments_post_idx on comments (post_id, created_at);

create table uploads (
    url        varchar(100) primary key,
    user_id    uuid         not null references users (id) on delete cascade,
    created_at timestamptz  not null default now()
);

create index uploads_user_idx on uploads (user_id);
