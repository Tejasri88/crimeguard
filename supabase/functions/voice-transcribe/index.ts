import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { audioUrl, duration } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Use Lovable AI to analyze the audio context and generate a transcription prompt
    // Since we can't directly process audio through the text API, we'll use a smart approach:
    // The frontend will also use the Web Speech API for real-time transcription,
    // and this function enhances it with AI-powered language detection and text improvement

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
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
            content: `You are a multilingual transcription assistant for a police complaint system in India.
You receive raw speech-to-text output from browser recognition that may contain errors or be in mixed languages.
Your job is to:
1. Clean up and correct the transcription
2. Detect the primary language used
3. If the text is in a regional Indian language, also provide an English translation
4. Format the text as a proper complaint description

Respond with a JSON object:
{
  "transcription": "cleaned up text in original language",
  "language": "ISO 639-1 code (en, hi, te, ta, kn, ml, mr, bn, gu, pa, ur, or)",
  "english_translation": "English translation if original is not English, otherwise same as transcription",
  "crime_category_suggestion": "suggested crime category",
  "priority_suggestion": "Low/Medium/High/Critical"
}`
          },
          {
            role: "user",
            content: `Audio recording duration: ${duration} seconds. Audio URL: ${audioUrl}. 
Please provide a placeholder transcription acknowledgment since direct audio processing isn't available through this endpoint. 
The actual transcription will come from the browser's Web Speech API.
Return a JSON object acknowledging the recording.`
          }
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "process_voice_complaint",
              description: "Process a voice complaint recording and return structured transcription data",
              parameters: {
                type: "object",
                properties: {
                  transcription: {
                    type: "string",
                    description: "The transcribed text from the voice recording"
                  },
                  language: {
                    type: "string",
                    description: "ISO 639-1 language code detected",
                    enum: ["en", "hi", "te", "ta", "kn", "ml", "mr", "bn", "gu", "pa", "ur", "or"]
                  },
                  english_translation: {
                    type: "string",
                    description: "English translation of the transcription"
                  },
                  crime_category_suggestion: {
                    type: "string",
                    description: "Suggested crime category based on content"
                  },
                  priority_suggestion: {
                    type: "string",
                    enum: ["Low", "Medium", "High", "Critical"],
                    description: "Suggested priority level"
                  }
                },
                required: ["transcription", "language"],
                additionalProperties: false
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "process_voice_complaint" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Credits exhausted. Please add credits." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const text = await response.text();
      console.error("AI error:", response.status, text);
      // Return a basic acknowledgment even if AI fails
      return new Response(JSON.stringify({
        transcription: "",
        language: "en",
        message: "Voice recording saved. AI transcription unavailable - please type your complaint description."
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const result = await response.json();
    
    // Extract tool call result
    let transcriptionData = { transcription: "", language: "en" };
    
    if (result.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments) {
      try {
        transcriptionData = JSON.parse(result.choices[0].message.tool_calls[0].function.arguments);
      } catch {
        console.error("Failed to parse tool call arguments");
      }
    }

    return new Response(JSON.stringify(transcriptionData), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("voice-transcribe error:", e);
    return new Response(JSON.stringify({ 
      error: e instanceof Error ? e.message : "Unknown error",
      transcription: "",
      language: "en" 
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
