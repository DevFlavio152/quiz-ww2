import { createClient } from '@supabase/supabase-js'

// Cole aqui as chaves que você pegou no painel do Supabase
const SUPABASE_URL = 'https://ckolumvxbkxqxsmmohmm.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNrb2x1bXZ4Ymt4cXhzbW1vaG1tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY5NzI5OTksImV4cCI6MjEwMjU0ODk5OX0.xSr4cCMPZmoyhM8nTWoLALa0oa18_iI_eE9FshtCqMI'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)