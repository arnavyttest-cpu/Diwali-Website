CREATE TABLE IF NOT EXISTS responses (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    city       TEXT,
    rating     INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    favourite  TEXT    NOT NULL,
    message    TEXT    NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
