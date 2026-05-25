export type Question = {
  id: string;
  content: string;
  likes: number;
  created_at: string;
};

export type Answer = {
  id: string;
  question_id: string;
  content: string;
  created_at: string;
};

export type Place = {
  id: string;
  name: string;
  address: string;
  latitude: string; // numeric stored as string from Supabase
  longitude: string;
  rating_sum: number;
  rating_count: number;
  created_at: string;
};
