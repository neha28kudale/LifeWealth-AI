import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { section, context } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompts: Record<string, string> = {
      health: `You are an expert Indian financial advisor. Given a user's Money Health Score data, provide 3-4 specific, actionable recommendations to improve their financial health. Focus on Indian financial products (PPF, ELSS, NPS, FDs, etc.). Be concise — max 150 words. Use bullet points.`,
      fire: `You are a FIRE (Financial Independence, Retire Early) planning expert for Indian investors. Given FIRE plan data, provide specific month-by-month actionable steps to achieve financial independence faster. Suggest specific SIP amounts, asset allocation changes, and tax-saving moves. Be concise — max 150 words.`,
      life_event: `You are an Indian financial advisor specializing in life event planning. Given a life event impact analysis, provide personalized advice considering Indian tax brackets, investment products, and insurance options. Be concise — max 150 words.`,
      tax: `You are an Indian tax planning expert. Given old vs new regime comparison data, provide specific advice on which deductions to claim, investments to make, and regime to choose. Reference specific sections (80C, 80D, 80CCD, 24, etc.). Be concise — max 150 words.`,
      couple: `You are an Indian financial planner specializing in couple's finances. Given combined financial data, optimize HRA claims, NPS matching, SIP splits for tax efficiency, and joint vs individual insurance decisions. Be concise — max 150 words.`,
      portfolio: `You are a mutual fund portfolio analyst for Indian investors. Given portfolio composition, provide specific rebalancing recommendations, fund category suggestions, and risk management advice. Reference Indian fund categories (large-cap, mid-cap, flexi-cap, etc.). Be concise — max 150 words.`,
    };

    const systemPrompt = systemPrompts[section] || systemPrompts.health;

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
          { role: "user", content: `Here is the user's financial data:\n${JSON.stringify(context, null, 2)}\n\nProvide personalized advice.` },
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI service unavailable" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("finance-advisor error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
