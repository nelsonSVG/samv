import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL;
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY;

// Only initialize if keys are present to prevent "supabaseUrl is required" error
export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Helper to check if Supabase is configured
 */
export const isSupabaseConfigured = () => !!supabase;

/**
 * SQL Schema for Supabase:
 * 
 * -- Investigaciones
 * create table investigaciones (
 *   id uuid default uuid_generate_v4() primary key,
 *   created_at timestamp with time zone default timezone('utc'::text, now()) not null,
 *   nicho text,
 *   avatar text,
 *   dolores text[],
 *   informe_md text
 * );
 * 
 * -- Productos
 * create table productos (
 *   id uuid default uuid_generate_v4() primary key,
 *   created_at timestamp with time zone default timezone('utc'::text, now()) not null,
 *   nombre text,
 *   descripcion text,
 *   precio decimal,
 *   stripe_price_id text,
 *   assets jsonb -- { ebook_url: string, cover_url: string }
 * );
 * 
 * -- Funnels
 * create table funnels (
 *   id uuid default uuid_generate_v4() primary key,
 *   created_at timestamp with time zone default timezone('utc'::text, now()) not null,
 *   producto_id uuid references productos(id),
 *   url text,
 *   estado text default 'draft' -- 'draft', 'published'
 * );
 * 
 * -- Leads
 * create table leads (
 *   id uuid default uuid_generate_v4() primary key,
 *   created_at timestamp with time zone default timezone('utc'::text, now()) not null,
 *   email text unique,
 *   nombre text,
 *   funnel_id uuid references funnels(id)
 * );
 * 
 * -- Logs Agentes
 * create table logs_agentes (
 *   id uuid default uuid_generate_v4() primary key,
 *   created_at timestamp with time zone default timezone('utc'::text, now()) not null,
 *   agente text, -- 'investigador', 'creador', 'tecnico', 'operativo'
 *   actividad text,
 *   status text -- 'info', 'success', 'error'
 * );
 */
