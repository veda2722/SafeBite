import { supabase } from "@/lib/supabase";

const handleRecommendation = async () => {
  try {
    const { data } = await supabase.auth.getUser();
    const userId = data?.user?.id;
    const { data: custDetails } = await supabase
      .from("Customerdetails")
      .select()
      .eq("id", userId);
    const allergies = custDetails?.[0]?.allergies || [];
    const conditions = custDetails?.[0].medical_conditions;
    const dietary = custDetails?.[0].dietary_restrictions;

    const res = await fetch(
      "https://safebite-28tg.onrender.com/api/recommendation",
      // "http://192.168.162.52:3000/api/recommendation",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userProfile: {
            allergies: allergies,
            conditions: conditions,
            dietary: dietary,
          },
        }),
      },
    );
    const result = await res.json();
    console.log("Recommendation Result:", result);
    // Normalize response so callers always receive an object with finalProductIds
    return {
      finalProductIds: result?.finalProductIds || result?.productIds || [],
      // keep legacy `productIds` key for callers that referenced it previously
      productIds: result?.productIds || result?.finalProductIds || [],
      raw: result,
    };
  } catch (error) {
    console.error("Error handling recommendation:", error);
    // Return a safe default so callers won't attempt to read properties of undefined
    return { finalProductIds: [], productIds: [] };
  }
};
export default handleRecommendation;
