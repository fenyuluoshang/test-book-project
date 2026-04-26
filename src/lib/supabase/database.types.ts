export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      book_author: {
        Row: {
          bind_user: string | null
          created_at: string
          description: string | null
          id: number
          image: string | null
          name: string | null
          update_at: string | null
          uuid: string | null
        }
        Insert: {
          bind_user?: string | null
          created_at?: string
          description?: string | null
          id?: number
          image?: string | null
          name?: string | null
          update_at?: string | null
          uuid?: string | null
        }
        Update: {
          bind_user?: string | null
          created_at?: string
          description?: string | null
          id?: number
          image?: string | null
          name?: string | null
          update_at?: string | null
          uuid?: string | null
        }
        Relationships: []
      }
      read_history: {
        Row: {
          book_uid: string | null
          chapter_uid: string | null
          created_at: string
          id: number
          lines: number | null
          user_id: string | null
        }
        Insert: {
          book_uid?: string | null
          chapter_uid?: string | null
          created_at?: string
          id?: number
          lines?: number | null
          user_id?: string | null
        }
        Update: {
          book_uid?: string | null
          chapter_uid?: string | null
          created_at?: string
          id?: number
          lines?: number | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'read_history_book_uid_fkey'
            columns: ['book_uid']
            isOneToOne: false
            referencedRelation: 'books'
            referencedColumns: ['book_uid']
          },
          {
            foreignKeyName: 'read_history_chapter_uid_fkey'
            columns: ['chapter_uid']
            isOneToOne: false
            referencedRelation: 'book_chapters'
            referencedColumns: ['uuid']
          },
        ]
      }
      book_chapters: {
        Row: {
          book_uid: string
          chapter_no: string | null
          content: string | null
          created_at: string
          id: number
          title: string | null
          updated_at: string | null
          uuid: string | null
        }
        Insert: {
          book_uid: string
          chapter_no?: string | null
          content?: string | null
          created_at?: string
          id?: number
          title?: string | null
          updated_at?: string | null
          uuid?: string | null
        }
        Update: {
          book_uid?: string
          chapter_no?: string | null
          content?: string | null
          created_at?: string
          id?: number
          title?: string | null
          updated_at?: string | null
          uuid?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'book_chapters_book_uid_fkey'
            columns: ['book_uid']
            isOneToOne: false
            referencedRelation: 'books'
            referencedColumns: ['book_uid']
          },
        ]
      }
      books: {
        Row: {
          author: string | null
          book_uid: string
          cover: string | null
          created_at: string
          description: string | null
          id: number
          title: string | null
          update_at: string | null
        }
        Insert: {
          author?: string | null
          book_uid?: string
          cover?: string | null
          created_at?: string
          description?: string | null
          id?: number
          title?: string | null
          update_at?: string | null
        }
        Update: {
          author?: string | null
          book_uid?: string
          cover?: string | null
          created_at?: string
          description?: string | null
          id?: number
          title?: string | null
          update_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'books_author_fkey'
            columns: ['author']
            isOneToOne: false
            referencedRelation: 'book_author'
            referencedColumns: ['uuid']
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type PublicSchema = Database['public']

export type Tables<
  PublicTableNameOrOptions extends
    | keyof PublicSchema['Tables']
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions['schema']]['Tables']
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Row: infer Row
    }
    ? Row
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema['Tables']
    ? PublicSchema['Tables'][PublicTableNameOrOptions] extends {
        Row: infer Row
      }
      ? Row
      : never
    : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema['Tables']
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions['schema']]['Tables']
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer Insert
    }
    ? Insert
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema['Tables']
    ? PublicSchema['Tables'][PublicTableNameOrOptions] extends {
        Insert: infer Insert
      }
      ? Insert
      : never
    : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema['Tables']
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions['schema']]['Tables']
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer Update
    }
    ? Update
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema['Tables']
    ? PublicSchema['Tables'][PublicTableNameOrOptions] extends {
        Update: infer Update
      }
      ? Update
      : never
    : never
