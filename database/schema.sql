CREATE TABLE car_models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  scale TEXT NOT NULL DEFAULT '1:64',
  color TEXT,
  manufacturer TEXT,
  country TEXT,
  condition TEXT NOT NULL DEFAULT 'new',
  purchase_price NUMERIC(10, 2),
  purchase_date DATE,
  purchase_channel TEXT,
  tags TEXT[] DEFAULT '{}',
  notes TEXT,
  recognition_confidence NUMERIC(3, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE car_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  car_id UUID NOT NULL REFERENCES car_models(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'other',
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE user_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  type TEXT NOT NULL,
  car_id UUID REFERENCES car_models(id),
  car_name TEXT,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  agent_type TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE ai_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE price_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  car_id UUID NOT NULL REFERENCES car_models(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  source TEXT NOT NULL
);

CREATE INDEX idx_car_models_user_id ON car_models(user_id);
CREATE INDEX idx_car_models_brand ON car_models(brand);
CREATE INDEX idx_car_models_year ON car_models(year);
CREATE INDEX idx_car_models_scale ON car_models(scale);
CREATE INDEX idx_car_images_car_id ON car_images(car_id);
CREATE INDEX idx_user_activities_user_id ON user_activities(user_id);
CREATE INDEX idx_ai_conversations_user_id ON ai_conversations(user_id);
CREATE INDEX idx_price_history_car_id ON price_history(car_id);

ALTER TABLE car_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE car_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own cars" ON car_models
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own cars" ON car_models
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own cars" ON car_models
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own cars" ON car_models
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own images" ON car_images
  FOR SELECT USING (auth.uid() = (SELECT user_id FROM car_models WHERE id = car_images.car_id));

CREATE POLICY "Users can insert their own images" ON car_images
  FOR INSERT WITH CHECK (auth.uid() = (SELECT user_id FROM car_models WHERE id = car_images.car_id));

CREATE POLICY "Users can delete their own images" ON car_images
  FOR DELETE USING (auth.uid() = (SELECT user_id FROM car_models WHERE id = car_images.car_id));
