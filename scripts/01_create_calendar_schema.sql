-- Create events table
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  color TEXT DEFAULT '#3b82f6',
  recurrence_type TEXT NOT NULL DEFAULT 'none', -- 'none', 'daily', 'weekly', 'monthly', 'yearly'
  recurrence_end_date DATE,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_recurrence_type CHECK (recurrence_type IN ('none', 'daily', 'weekly', 'monthly', 'yearly'))
);

-- Create event_instances table (specific day/time occurrences)
CREATE TABLE IF NOT EXISTS event_instances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  scheduled_date DATE NOT NULL,
  scheduled_time TIME NOT NULL,
  status TEXT NOT NULL DEFAULT 'active', -- 'active', 'stashed', 'completed'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_status CHECK (status IN ('active', 'stashed', 'completed'))
);

-- Create reservoir_items table (stashed/unplugged instances)
CREATE TABLE IF NOT EXISTS reservoir_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_instance_id UUID NOT NULL REFERENCES event_instances(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  original_date DATE NOT NULL,
  notes TEXT,
  stashed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_events_user_id ON events(user_id);
CREATE INDEX idx_event_instances_user_id ON event_instances(user_id);
CREATE INDEX idx_event_instances_event_id ON event_instances(event_id);
CREATE INDEX idx_event_instances_scheduled_date ON event_instances(scheduled_date);
CREATE INDEX idx_event_instances_status ON event_instances(status);
CREATE INDEX idx_reservoir_items_user_id ON reservoir_items(user_id);
CREATE INDEX idx_reservoir_items_event_instance_id ON reservoir_items(event_instance_id);

-- Enable Row Level Security (RLS)
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservoir_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for events table
CREATE POLICY "Users can only view their own events"
  ON events FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own events"
  ON events FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own events"
  ON events FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own events"
  ON events FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for event_instances table
CREATE POLICY "Users can only view their own event instances"
  ON event_instances FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own event instances"
  ON event_instances FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own event instances"
  ON event_instances FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own event instances"
  ON event_instances FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for reservoir_items table
CREATE POLICY "Users can only view their own reservoir items"
  ON reservoir_items FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own reservoir items"
  ON reservoir_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reservoir items"
  ON reservoir_items FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reservoir items"
  ON reservoir_items FOR DELETE
  USING (auth.uid() = user_id);
