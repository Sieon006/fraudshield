import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { product_id, action } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    if (action === "analyze_product" && product_id) {
      // Fetch the product
      const { data: product, error: pErr } = await supabase
        .from("products")
        .select("*")
        .eq("id", product_id)
        .single();
      if (pErr || !product) throw new Error("Product not found");

      // Fetch seller profile
      const { data: seller } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", product.seller_id)
        .single();

      // Fetch seller's other products for duplicate detection
      const { data: sellerProducts } = await supabase
        .from("products")
        .select("title, description, price")
        .eq("seller_id", product.seller_id)
        .neq("id", product_id);

      // === Rule-Based Scoring ===
      let ruleScore = 0;
      const flags: string[] = [];

      // Price anomaly: suspiciously low price
      if (Number(product.price) < 1) {
        ruleScore += 25;
        flags.push("Suspiciously low price ($" + product.price + ")");
      }

      // Very short description
      if (product.description.length < 20) {
        ruleScore += 15;
        flags.push("Very short product description");
      }

      // New seller with many products
      if (seller && seller.trust_score < 50) {
        ruleScore += 20;
        flags.push("Low trust score seller (" + seller.trust_score + "/100)");
      }

      // Duplicate descriptions
      if (sellerProducts && sellerProducts.length > 0) {
        for (const sp of sellerProducts) {
          if (sp.description && product.description &&
              sp.description.toLowerCase().trim() === product.description.toLowerCase().trim() &&
              product.description.length > 10) {
            ruleScore += 30;
            flags.push("Duplicate description found across listings");
            break;
          }
        }
      }

      // === AI-Based Analysis (NLP) ===
      let aiScore = 0;
      let aiAnalysis = "AI analysis unavailable";

      if (LOVABLE_API_KEY && product.description.length > 10) {
        try {
          const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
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
                  content: `You are a fraud detection AI for an online marketplace. Analyze product listings and return a JSON response with:
- "fraud_score": a number 0-100 (0 = legitimate, 100 = definite fraud)
- "analysis": a short explanation of findings
- "red_flags": array of specific concerns found

Look for: fake/generic descriptions, unrealistic claims, spam patterns, copied content markers, suspiciously vague text, SEO spam, urgency tactics.`,
                },
                {
                  role: "user",
                  content: `Analyze this product listing for fraud:
Title: ${product.title}
Description: ${product.description}
Price: $${product.price}
Category: ${product.category}`,
                },
              ],
              tools: [{
                type: "function",
                function: {
                  name: "report_fraud_analysis",
                  description: "Report fraud analysis results",
                  parameters: {
                    type: "object",
                    properties: {
                      fraud_score: { type: "number", description: "Fraud risk score 0-100" },
                      analysis: { type: "string", description: "Brief analysis explanation" },
                      red_flags: { type: "array", items: { type: "string" }, description: "List of red flags found" },
                    },
                    required: ["fraud_score", "analysis", "red_flags"],
                  },
                },
              }],
              tool_choice: { type: "function", function: { name: "report_fraud_analysis" } },
            }),
          });

          if (aiResponse.ok) {
            const aiData = await aiResponse.json();
            const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
            if (toolCall) {
              const result = JSON.parse(toolCall.function.arguments);
              aiScore = Math.min(Math.max(result.fraud_score || 0, 0), 100);
              aiAnalysis = result.analysis || "Analysis complete";
              if (result.red_flags && result.red_flags.length > 0) {
                flags.push(...result.red_flags);
              }
            }
          } else if (aiResponse.status === 429) {
            console.log("AI rate limited, using rule-based only");
          } else if (aiResponse.status === 402) {
            console.log("AI credits exhausted, using rule-based only");
          }
        } catch (aiErr) {
          console.error("AI analysis error:", aiErr);
        }
      }

      // Combine scores (weighted average: 40% rules, 60% AI if available)
      const finalScore = aiScore > 0
        ? Math.min(Math.round(ruleScore * 0.4 + aiScore * 0.6), 100)
        : Math.min(ruleScore, 100);

      const isFlagged = finalScore > 65;

      // Update the product with fraud score
      await supabase
        .from("products")
        .update({ fraud_risk_score: finalScore, is_flagged: isFlagged })
        .eq("id", product_id);

      // Create fraud log if high risk
      if (finalScore > 30) {
        const severity = finalScore > 80 ? "critical" : finalScore > 65 ? "high" : finalScore > 40 ? "medium" : "low";
        await supabase.from("fraud_logs").insert({
          type: "product_analysis",
          severity,
          description: `Product "${product.title}" scored ${finalScore}/100. ${aiAnalysis}. Flags: ${flags.join("; ")}`,
          user_id: product.seller_id,
          product_id: product_id,
        });
      }

      // Notify seller if flagged
      if (isFlagged) {
        await supabase.from("notifications").insert({
          user_id: product.seller_id,
          title: "⚠️ Product Flagged",
          message: `Your listing "${product.title}" has been flagged for review with a risk score of ${finalScore}/100.`,
          type: "fraud_alert",
        });
      }

      // Log activity
      await supabase.from("activity_logs").insert({
        user_id: product.seller_id,
        action: "fraud_scan",
        details: { product_id, score: finalScore, flags },
      });

      return new Response(JSON.stringify({
        score: finalScore,
        is_flagged: isFlagged,
        flags,
        ai_analysis: aiAnalysis,
        rule_score: ruleScore,
        ai_score: aiScore,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Fraud analysis error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
