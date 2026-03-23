import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { lessonId } = await req.json();
    if (!lessonId) {
      return new Response(JSON.stringify({ error: "lessonId required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch lesson metadata
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const lessonRes = await fetch(
      `${supabaseUrl}/rest/v1/lessons?id=eq.${lessonId}&select=*`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      }
    );
    const lessons = await lessonRes.json();
    if (!lessons?.length) {
      return new Response(JSON.stringify({ error: "Lesson not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const lesson = lessons[0];

    // If content already generated, return it
    if (lesson.content_generated) {
      return new Response(JSON.stringify(lesson), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Generate content via Lovable AI
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "AI not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const prompt = `Generate a comprehensive programming lesson for the following:
Language: ${lesson.language}
Title: ${lesson.title}
Topic: ${lesson.topic}
Difficulty: ${lesson.difficulty}
Lesson Number: ${lesson.lesson_order} of 150

You MUST respond using the following tool call. Generate all fields with real educational content.`;

    const aiRes = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            {
              role: "system",
              content: `You are an expert programming instructor creating lessons for a gamified coding platform called CodeWarrior. 
Your lessons must be engaging, concise, and practical. Always use the tool call to return structured content.`,
            },
            { role: "user", content: prompt },
          ],
          tools: [
            {
              type: "function",
              function: {
                name: "create_lesson_content",
                description: "Create structured lesson content",
                parameters: {
                  type: "object",
                  properties: {
                    theory: {
                      type: "string",
                      description:
                        "2-3 line theory explanation of the concept. Clear and beginner-friendly.",
                    },
                    syntax_example: {
                      type: "string",
                      description:
                        "A concise syntax example showing the key pattern. Include comments.",
                    },
                    example_program: {
                      type: "string",
                      description:
                        "A complete, runnable example program (15-30 lines) demonstrating the concept in practice.",
                    },
                    coding_challenge: {
                      type: "string",
                      description:
                        "A coding challenge description for the student to practice. Include expected input/output.",
                    },
                    quiz_questions: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          question: { type: "string" },
                          options: {
                            type: "array",
                            items: { type: "string" },
                          },
                          correctAnswer: { type: "number" },
                          explanation: { type: "string" },
                        },
                        required: [
                          "question",
                          "options",
                          "correctAnswer",
                          "explanation",
                        ],
                      },
                      description: "3 multiple-choice quiz questions",
                    },
                  },
                  required: [
                    "theory",
                    "syntax_example",
                    "example_program",
                    "coding_challenge",
                    "quiz_questions",
                  ],
                  additionalProperties: false,
                },
              },
            },
          ],
          tool_choice: {
            type: "function",
            function: { name: "create_lesson_content" },
          },
        }),
      }
    );

    if (!aiRes.ok) {
      const status = aiRes.status;
      if (status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limited, please try again later." }),
          {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      if (status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted." }),
          {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      const errText = await aiRes.text();
      console.error("AI error:", status, errText);
      return new Response(
        JSON.stringify({ error: "Failed to generate content" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const aiData = await aiRes.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall?.function?.arguments) {
      console.error("No tool call in AI response:", JSON.stringify(aiData));
      return new Response(
        JSON.stringify({ error: "Failed to parse AI content" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const content = JSON.parse(toolCall.function.arguments);

    // Cache the generated content in the database (using service role to bypass RLS)
    const updateRes = await fetch(
      `${supabaseUrl}/rest/v1/lessons?id=eq.${lessonId}`,
      {
        method: "PATCH",
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          theory: content.theory,
          syntax_example: content.syntax_example,
          example_program: content.example_program,
          coding_challenge: content.coding_challenge,
          quiz_questions: content.quiz_questions,
          content_generated: true,
        }),
      }
    );

    const updated = await updateRes.json();
    return new Response(JSON.stringify(updated?.[0] || { ...lesson, ...content, content_generated: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-lesson error:", e);
    return new Response(
      JSON.stringify({
        error: e instanceof Error ? e.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
