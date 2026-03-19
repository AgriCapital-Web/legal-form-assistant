import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { topic, category } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const systemPrompt = `Tu es un rédacteur juridique expert spécialisé dans le droit des affaires en Côte d'Ivoire et dans la zone OHADA.
Génère un article complet, professionnel et bien structuré en HTML.
Utilise des balises HTML: <h2>, <h3>, <p>, <ul>, <li>, <strong>, <em>, <table>, <thead>, <tbody>, <tr>, <th>, <td>.
L'article doit contenir au minimum 1500 mots, avec des sections bien définies, des exemples concrets et des tableaux comparatifs si pertinent.
Catégorie: ${category || 'Juridique'}.
Réponds UNIQUEMENT avec un objet JSON contenant: { "content": "...", "excerpt": "résumé en 2 phrases" }`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Rédige un article complet sur le sujet suivant: ${topic}` },
        ],
        tools: [{
          type: "function",
          function: {
            name: "generate_article",
            description: "Generate a complete article with HTML content and excerpt",
            parameters: {
              type: "object",
              properties: {
                content: { type: "string", description: "Full HTML article content" },
                excerpt: { type: "string", description: "Short 2-sentence summary" }
              },
              required: ["content", "excerpt"]
            }
          }
        }],
        tool_choice: { type: "function", function: { name: "generate_article" } }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Trop de requêtes, veuillez réessayer dans quelques instants." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Crédits épuisés." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }
      throw new Error(`AI error: ${response.status}`);
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    
    let result;
    if (toolCall) {
      result = JSON.parse(toolCall.function.arguments);
    } else {
      // Fallback: try to parse content directly
      const rawContent = data.choices?.[0]?.message?.content || "";
      try {
        result = JSON.parse(rawContent);
      } catch {
        result = { content: rawContent, excerpt: topic };
      }
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  } catch (e) {
    console.error("generate-article error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
