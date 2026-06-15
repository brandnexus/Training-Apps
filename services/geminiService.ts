import { JourneyMapData, EmotionType } from "../types";

/**
 * Smart client-side heuristic generator that builds contextual, fully editable journey maps 
 * based on input prompt when API key or backend is unavailable.
 */
export const generateLocalHeuristicJourney = (prompt: string): JourneyMapData => {
  const normalized = prompt.toLowerCase();
  
  // Default values
  let title = "Custom Experience Journey";
  let description = `Interactive experience blueprint designed around: "${prompt.substring(0, 75)}"`;
  let stageNames = ["Discovery", "Consideration", "Engagement", "Retention"];
  
  let tps = [
    ["Google Search", "Social Media Ad", "Word of Mouth"], 
    ["Marketing Website", "Product Documentation", "Video Overview"], 
    ["Account Creation", "Onboarding Wizard", "First Transaction"], 
    ["Email Analytics", "Help Desk Support", "Loyalty Program"]
  ];
  
  let emotions = [
    EmotionType.NEUTRAL, 
    EmotionType.EXCITED, 
    EmotionType.HAPPY, 
    EmotionType.HAPPY
  ];
  
  let painPoints = [
    ["Low search visibility", "Inconsistent brand messaging"],
    ["Complex pricing model", "Sparse initial customer reviews"],
    ["Dense user onboarding checklist", "Lengthy signup confirmation latency"],
    ["Isolated client support channels", "Slow feedback response loops"]
  ];
  
  let opportunities = [
    ["Refine primary target keywords and organic SEO structure", "Launch content outreach"],
    ["Provide interactive cost transparency calculator", "Embed authenticated social proof reviews"],
    ["Allow lazy signup options with progressive data saving", "Embed context guide tips"],
    ["Launch integrated customer chat support channel", "Automate personalized follow-ups"]
  ];

  // SaaS or Software keywords
  if (normalized.includes("saas") || normalized.includes("software") || normalized.includes("app") || normalized.includes("subscription") || normalized.includes("b2b")) {
    title = "SaaS Product Engagement Lifecycle";
    description = `User subscription flow optimized for: "${prompt.substring(0, 60)}"`;
    stageNames = ["Discovery", "Onboarding", "Active Value", "Renewal"];
    tps = [
      ["Product Hunt Listing", "Tech Blog Post", "Search Ad"],
      ["Credentials Signup Screen", "Interactive Product Tour", "Welcome Email"],
      ["Core Usage Dashboard", "In-App Quick Settings", "Weekly Support Digests"],
      ["Subscription Portal", "Renewal Notification Email", "Customer Check-in Call"]
    ];
    emotions = [EmotionType.EXCITED, EmotionType.CONFUSED, EmotionType.HAPPY, EmotionType.HAPPY];
    painPoints = [
      ["Vague concrete pricing comparison online", "Unfocused landing page value pitch"],
      ["Product tour is too long and cannot be skipped", "High initial configuration effort"],
      ["Advanced product features are hidden deep in menus", "Data sync lag"],
      ["Payment card expiration warnings resemble spam alerts", "Difficult cancellation sequence"]
    ];
    opportunities = [
      ["Build simplified feature matrices with visual comparison sliders", "Incorporate live demo sandboxes"],
      ["Allow users to exit & resume onboarding checklists", "Add single sign-on (SSO) integrations"],
      ["Deploy global search command bar (Command+K)", "Suggest contextual feature recommendations based on user role"],
      ["Embed clean management dashboard for billing transparency", "Establish clear proactive value digests"]
    ];
  } 
  // Medical, Healthcare or Clinical keywords
  else if (normalized.includes("medical") || normalized.includes("hospital") || normalized.includes("patient") || normalized.includes("health") || normalized.includes("doctor")) {
    title = "Patient Healthcare Journey";
    description = `Patient clinical experience flow personalized for: "${prompt.substring(0, 60)}"`;
    stageNames = ["Scheduling", "Clinic Arrival", "Physician Care", "Follow-up"];
    tps = [
      ["Interactive Care Website", "Patient Booking Hub", "SMS Appointment Confirmation"],
      ["Front Desk Reception", "Clinical Waiting Area", "Digital Intake Tablet"],
      ["Consultation Room", "Biometrics/Diagnostic Vitals Screen", "Printed Prescription"],
      ["Retail Pharmacy", "Patient Care Web Portal", "Post-treatment Feedback survey"]
    ];
    emotions = [EmotionType.CONFUSED, EmotionType.FRUSTRATED, EmotionType.NEUTRAL, EmotionType.HAPPY];
    painPoints = [
      ["Long phone holds for scheduling slots", "Difficult navigation on booking site"],
      ["Redundant paper registration documents", "Extended waiting room latency"],
      ["Dense, jargon-heavy diagnosis communication", "Feeling rushed during doctor discussion"],
      ["Confusing multi-pill medication schedules", "Unclear path for asking post-care follow-up questions"]
    ];
    opportunities = [
      ["Integrate seamless online scheduling portals with auto waitlist alerts", "Deploy automated SMS assistants"],
      ["Introduce secure patient check-in app for digital document presubmission", "Enhance lobby with comforting visual aesthetic"],
      ["Deploy interactive visual summaries describing health indicators", "Offer recordable audio consult summaries"],
      ["Create customized visual dosage calendars", "Schedule personalized proactive recovery check-ins"]
    ];
  } 
  // Hotel, Travel, Boutique or Booking keywords
  else if (normalized.includes("hotel") || normalized.includes("guest") || normalized.includes("travel") || normalized.includes("booking") || normalized.includes("stay")) {
    title = "Hotel Guest Experience Lifecycle";
    description = `Guest hospitality experience mapping for: "${prompt.substring(0, 60)}"`;
    stageNames = ["Booking", "Check-in", "In-Room Stay", "Checkout"];
    tps = [
      ["Online Travel Agent (OTA)", "Official Brand Website", "Booking Confirmation Email"],
      ["Lobby Reception desk", "Baggage Porter service", "Digital RFID Room Keycard"],
      ["Guest Guestroom", "In-room Digital Tablet", "Pool & Gym Amenities"],
      ["Expedited Express Drop-box", "Emailed Invoice PDF", "Taxi Concierge Station"]
    ];
    emotions = [EmotionType.NEUTRAL, EmotionType.HAPPY, EmotionType.EXCITED, EmotionType.HAPPY];
    painPoints = [
      ["Hidden resort fees displayed only in small-print", "Complex cancellation guidelines"],
      ["Overcrowded front desk lines at peak checking hours", "Room not cleaned in time"],
      ["Unreliable hotel Wi-Fi coverage", "Noisy adjacent hallway or ventilation sound"],
      ["Long queue to check billing accuracy before departing", "Inconvenient checkout deadlines"]
    ];
    opportunities = [
      ["Establish clear all-inclusive upfront pricing display", "Engage guests with interactive virtual room previews"],
      ["Introduce secure contactless mobile keyless entries", "Offer welcome drink during peak lobby waiting times"],
      ["Deploy dedicated high-bandwidth fiber Wi-Fi networks", "Install white noise devices inside guest rooms"],
      ["Empower automated checkout via interactive inroom tablets", "Enable automatic digital luggage trackers"]
    ];
  } 
  // Custom based on prompt
  else {
    const capitalizedPrompt = prompt.trim().charAt(0).toUpperCase() + prompt.trim().slice(1);
    title = capitalizedPrompt.length > 35 ? `${capitalizedPrompt.substring(0, 35)}... Journey` : `${capitalizedPrompt} Journey`;
  }

  const stages = stageNames.map((name, index) => ({
    id: `stage-heur-${index}-${Date.now()}`,
    name,
    description: `Customer actions, expectations, and activities during the ${name.toLowerCase()} stage of the journey.`,
    touchpoints: tps[index] || ["Interactive Page", "Email Update"],
    emotion: emotions[index] || EmotionType.NEUTRAL,
    painPoints: painPoints[index] || ["Minor procedural delays"],
    opportunities: opportunities[index] || ["Identify automation shortcuts"]
  }));

  return {
    title,
    description,
    stages
  };
};

/**
 * Request the Express backend to generate a customer journey map using the Gemini API on the server.
 * Falls back to client-side smart heuristics if backend is unavailable or fails due to missing keys.
 */
export const generateJourneyMap = async (prompt: string): Promise<JourneyMapData> => {
  try {
    const response = await fetch("/api/generate-journey", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const message = errorData.error || `Server responded with status ${response.status}`;
      throw new Error(message);
    }

    const data = await response.json();
    return data as JourneyMapData;
  } catch (error) {
    console.warn("Gemini API backend call failed. Falling back to local Heuristic Engine:", error);
    // Return high-quality, fully editable local heuristic mock instead of breaking the app
    return generateLocalHeuristicJourney(prompt);
  }
};
