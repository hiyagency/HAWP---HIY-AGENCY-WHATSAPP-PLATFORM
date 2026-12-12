/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Database types.
 *
 * Permissive placeholder until the schema is live. Once the migrations are
 * applied, regenerate the real, fully-typed file from the project:
 *
 *   supabase gen types typescript --linked > src/lib/supabase/types.ts
 *
 * The generated file lists every table/column explicitly and gives full
 * read/write type-safety. Until then this shape keeps the typed Supabase
 * clients compiling for both reads and writes.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: { PostgrestVersion: "12" };
  public: {
    Tables: {
      [key: string]: {
        Row: Record<string, any>;
        Insert: Record<string, any>;
        Update: Record<string, any>;
        Relationships: [];
      };
    };
    Views: {
      [key: string]: { Row: Record<string, any>; Relationships: [] };
    };
    Functions: {
      [key: string]: { Args: Record<string, any>; Returns: any };
    };
    Enums: { [key: string]: string };
    CompositeTypes: { [key: string]: Record<string, any> };
  };
};
