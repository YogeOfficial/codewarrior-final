import { createClient } from "https://esm.sh/@supabase/supabase-js@2.98.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const codeChallenges = [
  { title: "FizzBuzz", code: "Write a function fizzBuzz(n) that returns an array from 1 to n where multiples of 3 are 'Fizz', 5 are 'Buzz', both are 'FizzBuzz'.", difficulty: "beginner" },
  { title: "Reverse String", code: "Write a function reverseString(str) that reverses a string without using .reverse().", difficulty: "beginner" },
  { title: "Two Sum", code: "Write a function twoSum(nums, target) that returns indices of two numbers adding up to target.", difficulty: "intermediate" },
  { title: "Palindrome Check", code: "Write a function isPalindrome(str) that checks if a string is a palindrome, ignoring spaces and case.", difficulty: "intermediate" },
  { title: "Flatten Array", code: "Write a function flatten(arr) that flattens a deeply nested array without using Array.flat().", difficulty: "advanced" },
  { title: "LRU Cache", code: "Implement a class LRUCache with get(key) and put(key, value) operations in O(1) time, with a given capacity.", difficulty: "advanced" },
];

function pickChallenge(difficulty: string) {
  const pool = codeChallenges.filter((c) => c.difficulty === difficulty);
  return pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : codeChallenges[0];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const json = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabase = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Unauthorized" }, 401);

    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user } } = await anonClient.auth.getUser();
    if (!user) return json({ error: "Unauthorized" }, 401);

    const body = await req.json();
    const { action, difficulty = "beginner", opponent_username, battle_id, solution } = body;

    // ── JOIN QUEUE ──
    if (action === "join_queue") {
      await supabase.from("matchmaking_queue").delete().eq("user_id", user.id).eq("status", "waiting");

      const { data: waiting } = await supabase
        .from("matchmaking_queue")
        .select("*")
        .eq("difficulty", difficulty)
        .eq("status", "waiting")
        .neq("user_id", user.id)
        .order("created_at", { ascending: true })
        .limit(1);

      if (waiting && waiting.length > 0) {
        const opponent = waiting[0];
        const challenge = pickChallenge(difficulty);

        const { data: battle, error } = await supabase
          .from("pvp_battles")
          .insert({
            challenger_id: opponent.user_id,
            opponent_id: user.id,
            difficulty,
            status: "active",
            challenge_title: challenge.title,
            challenge_code: challenge.code,
            time_limit_seconds: 300,
          })
          .select()
          .single();
        if (error) throw error;

        await supabase
          .from("matchmaking_queue")
          .update({ status: "matched", matched_battle_id: battle.id })
          .eq("id", opponent.id);

        return json({ matched: true, battle });
      }

      await supabase.from("matchmaking_queue").insert({ user_id: user.id, difficulty, status: "waiting" });
      return json({ matched: false, message: "Waiting for opponent..." });
    }

    // ── LEAVE QUEUE ──
    if (action === "leave_queue") {
      await supabase.from("matchmaking_queue").delete().eq("user_id", user.id).eq("status", "waiting");
      return json({ success: true });
    }

    // ── CHALLENGE USER ──
    if (action === "challenge_user") {
      const { data: opponentProfile } = await supabase
        .from("profiles")
        .select("user_id")
        .eq("username", opponent_username)
        .single();
      if (!opponentProfile) return json({ error: "User not found" }, 404);

      const challenge = pickChallenge(difficulty);
      const { data: battle, error } = await supabase
        .from("pvp_battles")
        .insert({
          challenger_id: user.id,
          opponent_id: opponentProfile.user_id,
          difficulty,
          status: "pending",
          challenge_title: challenge.title,
          challenge_code: challenge.code,
          time_limit_seconds: 300,
        })
        .select()
        .single();
      if (error) throw error;
      return json({ battle });
    }

    // ── ACCEPT CHALLENGE ──
    if (action === "accept_challenge") {
      const { error } = await supabase
        .from("pvp_battles")
        .update({ status: "active" })
        .eq("id", battle_id)
        .eq("opponent_id", user.id)
        .eq("status", "pending");
      if (error) throw error;
      return json({ success: true });
    }

    // ── SUBMIT SOLUTION ──
    if (action === "submit_solution") {
      const { data: battle } = await supabase
        .from("pvp_battles")
        .select("*")
        .eq("id", battle_id)
        .single();
      if (!battle) return json({ error: "Battle not found" }, 404);

      const isChallenger = battle.challenger_id === user.id;
      const updateData: Record<string, unknown> = isChallenger
        ? { challenger_solution: solution, challenger_submitted_at: new Date().toISOString() }
        : { opponent_solution: solution, opponent_submitted_at: new Date().toISOString() };

      // Check if other player already submitted
      const otherSubmitted = isChallenger ? battle.opponent_submitted_at : battle.challenger_submitted_at;
      if (otherSubmitted) {
        // Both submitted — first submitter wins (speed-based)
        const winnerId = isChallenger ? user.id : (battle.challenger_id);
        updateData.status = "completed";
        updateData.completed_at = new Date().toISOString();
        updateData.winner_id = otherSubmitted ? (isChallenger ? battle.challenger_id : battle.opponent_id) : user.id;
        // The one who submitted first (already has timestamp) wins
        updateData.winner_id = isChallenger ? battle.opponent_id : battle.challenger_id;
        // Award XP
        updateData.challenger_xp = battle.challenger_id === updateData.winner_id ? 25 : 10;
        updateData.opponent_xp = battle.opponent_id === updateData.winner_id ? 25 : 10;
      }

      const { error } = await supabase.from("pvp_battles").update(updateData).eq("id", battle_id);
      if (error) throw error;

      return json({ success: true, completed: !!otherSubmitted });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (err) {
    return json({ error: (err as Error).message }, 500);
  }
});
