import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default async function Home() {
  const { data, error } = await supabase.from("test").select("*");

  console.log("DATA:", data);
  console.log("ERROR:", error);

  return (
    <div>
      <h1>Supabase Connected ✅</h1>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}
