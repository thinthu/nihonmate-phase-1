-- NihonMate core schema (PostgreSQL 14+)
-- Conventions: BIGINT identity keys (UUID for users), timestamptz, ON DELETE CASCADE from users
-- so that "delete my data" is a single DELETE on users or per-table deletes.

CREATE TABLE users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email         VARCHAR(255) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
    enabled       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    last_login_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX uq_users_email_lower ON users (lower(email));

CREATE TABLE refresh_tokens (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id    UUID         NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    token_hash VARCHAR(64)  NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ  NOT NULL,
    revoked    BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens (user_id);

CREATE TABLE user_profiles (
    user_id        UUID PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    display_name   VARCHAR(80)  NOT NULL,
    avatar_url     VARCHAR(500),
    native_language VARCHAR(5)  NOT NULL DEFAULT 'my' CHECK (native_language IN ('ja', 'en', 'my')),
    jlpt_level     VARCHAR(10)  NOT NULL DEFAULT 'BEGINNER'
                   CHECK (jlpt_level IN ('BEGINNER', 'N5', 'N4', 'N3', 'N2', 'N1', 'ADVANCED')),
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE user_preferences (
    user_id             UUID PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    interface_language  VARCHAR(5) NOT NULL DEFAULT 'en' CHECK (interface_language IN ('ja', 'en', 'my')),
    theme               VARCHAR(10) NOT NULL DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')),
    save_history        BOOLEAN NOT NULL DEFAULT TRUE,
    allow_location_history BOOLEAN NOT NULL DEFAULT FALSE,
    save_audio          BOOLEAN NOT NULL DEFAULT FALSE,
    save_images         BOOLEAN NOT NULL DEFAULT FALSE,
    share_anonymous_analytics BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Dictionary data (imported from JMdict / KANJIDIC2 by the seed importer in a later phase)
CREATE TABLE dictionary_entries (
    id          BIGINT PRIMARY KEY,                 -- JMdict ent_seq
    headword    VARCHAR(200) NOT NULL,              -- primary kanji or kana form
    reading     VARCHAR(200) NOT NULL,              -- hiragana reading
    romaji      VARCHAR(300),
    pos         TEXT[]       NOT NULL DEFAULT '{}',
    glosses_en  TEXT[]       NOT NULL DEFAULT '{}',
    glosses_my  TEXT[]       NOT NULL DEFAULT '{}',
    my_source   VARCHAR(20)  CHECK (my_source IN ('VERIFIED', 'MACHINE')),
    jlpt_level  SMALLINT     CHECK (jlpt_level BETWEEN 1 AND 5),
    common      BOOLEAN      NOT NULL DEFAULT FALSE,
    forms       TEXT[]       NOT NULL DEFAULT '{}'  -- all kanji/kana variants, for search
);
CREATE INDEX idx_dict_headword ON dictionary_entries (headword);
CREATE INDEX idx_dict_reading ON dictionary_entries (reading);
CREATE INDEX idx_dict_romaji ON dictionary_entries (romaji);
CREATE INDEX idx_dict_jlpt ON dictionary_entries (jlpt_level);
CREATE INDEX idx_dict_forms ON dictionary_entries USING GIN (forms);

CREATE TABLE kanji_entries (
    character     CHAR(1) PRIMARY KEY,
    on_readings   TEXT[]   NOT NULL DEFAULT '{}',
    kun_readings  TEXT[]   NOT NULL DEFAULT '{}',
    meanings_en   TEXT[]   NOT NULL DEFAULT '{}',
    meanings_my   TEXT[]   NOT NULL DEFAULT '{}',
    stroke_count  SMALLINT,
    grade         SMALLINT,
    jlpt_level    SMALLINT CHECK (jlpt_level BETWEEN 1 AND 5)
);

CREATE TABLE vocabulary_favorites (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id    UUID   NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    entry_id   BIGINT REFERENCES dictionary_entries (id) ON DELETE SET NULL,
    word       VARCHAR(200) NOT NULL,
    reading    VARCHAR(200),
    meaning    TEXT NOT NULL,
    note       TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, word, reading)
);
CREATE INDEX idx_fav_user ON vocabulary_favorites (user_id, created_at DESC);

CREATE TABLE vocabulary_collections (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id    UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    name       VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, name)
);

CREATE TABLE vocabulary_collection_items (
    collection_id BIGINT NOT NULL REFERENCES vocabulary_collections (id) ON DELETE CASCADE,
    favorite_id   BIGINT NOT NULL REFERENCES vocabulary_favorites (id) ON DELETE CASCADE,
    added_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (collection_id, favorite_id)
);

CREATE TABLE search_history (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id    UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    query      VARCHAR(500) NOT NULL,
    query_type VARCHAR(20) NOT NULL DEFAULT 'WORD',
    result_count INT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_search_history_user ON search_history (user_id, created_at DESC);

CREATE TABLE translation_history (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id         UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    source_lang     VARCHAR(5) NOT NULL CHECK (source_lang IN ('ja', 'en', 'my')),
    target_lang     VARCHAR(5) NOT NULL CHECK (target_lang IN ('ja', 'en', 'my')),
    source_text     TEXT NOT NULL,
    translated_text TEXT NOT NULL,
    provider        VARCHAR(50),
    origin          VARCHAR(20) NOT NULL DEFAULT 'TEXT' CHECK (origin IN ('TEXT', 'OCR', 'SPEECH', 'ASSISTANT')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_translation_history_user ON translation_history (user_id, created_at DESC);

CREATE TABLE scanned_images (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id         UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    extracted_text  TEXT,
    corrected_text  TEXT,
    avg_confidence  NUMERIC(4,3) CHECK (avg_confidence BETWEEN 0 AND 1),
    storage_path    VARCHAR(500),            -- NULL unless the user chose to save the image
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_scanned_user ON scanned_images (user_id, created_at DESC);

CREATE TABLE speech_history (
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id          UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    source_lang      VARCHAR(5) NOT NULL CHECK (source_lang IN ('ja', 'en', 'my')),
    target_lang      VARCHAR(5) NOT NULL CHECK (target_lang IN ('ja', 'en', 'my')),
    transcript       TEXT NOT NULL,
    translation      TEXT,
    duration_seconds NUMERIC(6,2),
    mode             VARCHAR(20) NOT NULL DEFAULT 'SINGLE' CHECK (mode IN ('SINGLE', 'TWO_WAY')),
    audio_path       VARCHAR(500),           -- NULL unless the user chose to save the recording
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_speech_user ON speech_history (user_id, created_at DESC);

CREATE TABLE conversation_sessions (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id     UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    mode        VARCHAR(20) NOT NULL CHECK (mode IN ('DICTIONARY', 'KAIWA', 'SURVIVAL')),
    scenario    VARCHAR(60),
    jlpt_level  VARCHAR(10),
    started_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    ended_at    TIMESTAMPTZ,
    feedback    JSONB
);
CREATE INDEX idx_conv_sessions_user ON conversation_sessions (user_id, started_at DESC);

CREATE TABLE conversation_messages (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    session_id BIGINT NOT NULL REFERENCES conversation_sessions (id) ON DELETE CASCADE,
    role       VARCHAR(12) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content    TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_conv_messages_session ON conversation_messages (session_id, id);

CREATE TABLE learning_progress (
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id          UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    activity_date    DATE NOT NULL,
    words_studied    INT NOT NULL DEFAULT 0 CHECK (words_studied >= 0),
    minutes_studied  INT NOT NULL DEFAULT 0 CHECK (minutes_studied >= 0),
    kaiwa_sessions   INT NOT NULL DEFAULT 0 CHECK (kaiwa_sessions >= 0),
    translations     INT NOT NULL DEFAULT 0 CHECK (translations >= 0),
    UNIQUE (user_id, activity_date)
);

CREATE TABLE learning_goals (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id     UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    goal_type   VARCHAR(30) NOT NULL CHECK (goal_type IN ('WORDS_PER_DAY', 'MINUTES_PER_DAY', 'KAIWA_PER_WEEK')),
    target      INT NOT NULL CHECK (target > 0),
    active      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_goals_user ON learning_goals (user_id) WHERE active;

CREATE TABLE jlpt_progress (
    user_id       UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    jlpt_level    SMALLINT NOT NULL CHECK (jlpt_level BETWEEN 1 AND 5),
    words_known   INT NOT NULL DEFAULT 0 CHECK (words_known >= 0),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, jlpt_level)
);

CREATE TABLE navigation_history (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id        UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    destination_name VARCHAR(255) NOT NULL,
    category       VARCHAR(40),
    dest_lat       DOUBLE PRECISION NOT NULL CHECK (dest_lat BETWEEN -90 AND 90),
    dest_lon       DOUBLE PRECISION NOT NULL CHECK (dest_lon BETWEEN -180 AND 180),
    distance_m     INT,
    duration_s     INT,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_nav_history_user ON navigation_history (user_id, created_at DESC);

CREATE TABLE saved_locations (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id    UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    label      VARCHAR(100) NOT NULL,
    address    VARCHAR(300),
    lat        DOUBLE PRECISION NOT NULL CHECK (lat BETWEEN -90 AND 90),
    lon        DOUBLE PRECISION NOT NULL CHECK (lon BETWEEN -180 AND 180),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_saved_loc_user ON saved_locations (user_id);

-- Intent predictions and analytics are anonymisable: user_id is nullable and SET NULL on delete.
CREATE TABLE intent_predictions (
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id          UUID REFERENCES users (id) ON DELETE SET NULL,
    input_text       VARCHAR(1000) NOT NULL,
    predicted_intent VARCHAR(40) NOT NULL,
    confidence       NUMERIC(4,3) CHECK (confidence BETWEEN 0 AND 1),
    model_name       VARCHAR(60) NOT NULL,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_intent_pred_created ON intent_predictions (created_at DESC);

CREATE TABLE analytics_events (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id     UUID REFERENCES users (id) ON DELETE SET NULL,
    event_type  VARCHAR(40) NOT NULL,
    detail      JSONB NOT NULL DEFAULT '{}',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_analytics_type_time ON analytics_events (event_type, created_at DESC);
