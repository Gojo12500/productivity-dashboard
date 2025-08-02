-- Create study_tasks table
CREATE TABLE IF NOT EXISTS study_tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  subject TEXT,
  status TEXT DEFAULT 'pending' NOT NULL, -- 'pending', 'in-progress', 'completed'
  due_date DATE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security for study_tasks
ALTER TABLE study_tasks ENABLE ROW LEVEL SECURITY;

-- Create policies for study_tasks
CREATE POLICY "Users can view own study tasks" ON study_tasks
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own study tasks" ON study_tasks
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own study tasks" ON study_tasks
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own study tasks" ON study_tasks
  FOR DELETE USING (auth.uid() = user_id);
