-- ShieldSense Database Schema for Supabase with pgvector
-- Run this in Supabase SQL Editor

-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Voice Embeddings Table
CREATE TABLE voice_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    speaker_name TEXT NOT NULL,
    embedding vector(512), -- Adjust dimension based on your embedding model
    sample_count INTEGER DEFAULT 1,
    confidence_score REAL DEFAULT 1.0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, speaker_name)
);

-- Transcript Embeddings Table
CREATE TABLE transcript_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transcript_text TEXT NOT NULL,
    embedding vector(384), -- Adjust for sentence transformer dimension
    language TEXT DEFAULT 'en',
    source TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Threat Analyses Table
CREATE TABLE threat_analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    source TEXT NOT NULL,
    threat_score REAL NOT NULL,
    threat_level TEXT NOT NULL,
    confidence REAL NOT NULL,
    manipulation_signals JSONB DEFAULT '[]'::jsonb,
    scam_type TEXT,
    transcript TEXT,
    caller_id TEXT,
    duration_seconds REAL,
    deepfake_probability REAL,
    speaker_match BOOLEAN,
    speaker_similarity REAL,
    ai_signals_breakdown JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scam Patterns Table
CREATE TABLE scam_patterns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pattern_type TEXT NOT NULL,
    category TEXT NOT NULL,
    keywords JSONB DEFAULT '[]'::jsonb,
    embedding vector(384),
    severity_score REAL DEFAULT 0.5,
    frequency_count INTEGER DEFAULT 1,
    first_seen TIMESTAMPTZ DEFAULT NOW(),
    last_seen TIMESTAMPTZ DEFAULT NOW(),
    active BOOLEAN DEFAULT TRUE
);

-- User Trust Scores Table
CREATE TABLE user_trust_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT UNIQUE NOT NULL,
    overall_trust REAL DEFAULT 0.5,
    voice_trust REAL DEFAULT 0.5,
    behavioral_trust REAL DEFAULT 0.5,
    network_trust REAL DEFAULT 0.5,
    last_call_score REAL,
    total_calls_analyzed INTEGER DEFAULT 0,
    false_positive_count INTEGER DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_voice_embeddings_user_id ON voice_embeddings(user_id);
CREATE INDEX idx_threat_analyses_user_id ON threat_analyses(user_id);
CREATE INDEX idx_threat_analyses_created_at ON threat_analyses(created_at);
CREATE INDEX idx_scam_patterns_category ON scam_patterns(category);
CREATE INDEX idx_scam_patterns_active ON scam_patterns(active);

-- Vector indexes for similarity search
CREATE INDEX idx_voice_embeddings_embedding ON voice_embeddings USING ivfflat (embedding vector_cosine_ops);
CREATE INDEX idx_transcript_embeddings_embedding ON transcript_embeddings USING ivfflat (embedding vector_cosine_ops);
CREATE INDEX idx_scam_patterns_embedding ON scam_patterns USING ivfflat (embedding vector_cosine_ops);

-- Function for voice embedding search
CREATE OR REPLACE FUNCTION search_voice_embeddings(
    query_embedding vector(512),
    user_id TEXT,
    limit_count INTEGER DEFAULT 5
)
RETURNS TABLE(
    id UUID,
    user_id TEXT,
    speaker_name TEXT,
    embedding vector(512),
    sample_count INTEGER,
    confidence_score REAL,
    similarity REAL
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT
        ve.id,
        ve.user_id,
        ve.speaker_name,
        ve.embedding,
        ve.sample_count,
        ve.confidence_score,
        1 - (ve.embedding <=> query_embedding) as similarity
    FROM voice_embeddings ve
    WHERE ve.user_id = search_voice_embeddings.user_id
    ORDER BY ve.embedding <=> query_embedding
    LIMIT limit_count;
END;
$$;

-- Function for transcript similarity search
CREATE OR REPLACE FUNCTION search_similar_transcripts(
    query_embedding vector(384),
    source_filter TEXT DEFAULT NULL,
    limit_count INTEGER DEFAULT 10
)
RETURNS TABLE(
    id UUID,
    transcript_text TEXT,
    embedding vector(384),
    language TEXT,
    source TEXT,
    similarity REAL
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT
        te.id,
        te.transcript_text,
        te.embedding,
        te.language,
        te.source,
        1 - (te.embedding <=> query_embedding) as similarity
    FROM transcript_embeddings te
    WHERE (source_filter IS NULL OR te.source = source_filter)
    ORDER BY te.embedding <=> query_embedding
    LIMIT limit_count;
END;
$$;

-- Function for scam pattern matching
CREATE OR REPLACE FUNCTION match_scam_patterns(
    query_embedding vector(384),
    category_filter TEXT DEFAULT NULL,
    threshold REAL DEFAULT 0.8
)
RETURNS TABLE(
    id UUID,
    pattern_type TEXT,
    category TEXT,
    keywords JSONB,
    severity_score REAL,
    similarity REAL
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT
        sp.id,
        sp.pattern_type,
        sp.category,
        sp.keywords,
        sp.severity_score,
        1 - (sp.embedding <=> query_embedding) as similarity
    FROM scam_patterns sp
    WHERE sp.active = TRUE
      AND (category_filter IS NULL OR sp.category = category_filter)
      AND (1 - (sp.embedding <=> query_embedding)) >= threshold
    ORDER BY sp.embedding <=> query_embedding;
END;
$$;

-- Row Level Security (RLS) Policies
ALTER TABLE voice_embeddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE threat_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_trust_scores ENABLE ROW LEVEL SECURITY;

-- Users can only access their own data
CREATE POLICY "Users can access own voice embeddings" ON voice_embeddings
    FOR ALL USING (auth.uid()::text = user_id);

CREATE POLICY "Users can access own threat analyses" ON threat_analyses
    FOR ALL USING (auth.uid()::text = user_id);

CREATE POLICY "Users can access own trust scores" ON user_trust_scores
    FOR ALL USING (auth.uid()::text = user_id);

-- Public read access for scam patterns and transcript embeddings
-- (These are general knowledge that can be shared)

-- Insert some initial scam patterns (optional)
INSERT INTO scam_patterns (pattern_type, category, keywords, severity_score) VALUES
('text', 'authority_impersonation', '["police", "bank", "government", "official", "irs", "fbi", "court", "warrant"]', 0.9),
('text', 'credential_phishing', '["otp", "password", "pin", "code", "verify", "confirm", "login"]', 0.8),
('text', 'urgency_manipulation', '["urgent", "immediately", "now", "deadline", "expires", "limited time", "act fast"]', 0.7),
('text', 'social_engineering', '["family", "children", "emergency", "help", "trouble", "accident", "hospital"]', 0.8),
('voice', 'deepfake_detection', '["synthetic", "generated", "artificial", "voice clone"]', 0.95);