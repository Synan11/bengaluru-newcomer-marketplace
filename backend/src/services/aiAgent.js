const tools = require('./aiTools');
require('dotenv').config();

// Tool declarations for Gemini
const GEMINI_FUNCTION_DECLARATIONS = [
  {
    name: 'search_experts',
    description: 'Searches real verified Bengaluru local experts from the database and ranks them using the platform Bayesian recommendation algorithm.',
    parameters: {
      type: 'OBJECT',
      properties: {
        needs: {
          type: 'ARRAY',
          items: { type: 'STRING' },
          description: 'Services needed, e.g. ["PG discovery", "Rental due diligence", "Metro route planning", "Aadhaar update"] or keywords.'
        },
        area: {
          type: 'STRING',
          description: 'Bengaluru neighborhood/locality, e.g. "Koramangala", "Indiranagar", "HSR Layout", "Whitefield", "Bellandur".'
        },
        language: {
          type: 'STRING',
          description: 'Preferred language, e.g. "Kannada", "Hindi", "English", "Tamil", "Telugu".'
        },
        day: {
          type: 'STRING',
          description: 'Weekday, e.g. "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday".'
        },
        slot: {
          type: 'STRING',
          description: 'Time of day: "morning", "afternoon", or "evening".'
        },
        category: {
          type: 'STRING',
          description: 'Service category: "housing_relocation", "city_exploration", "transport_guidance", or "government_guidance".'
        },
        limit: {
          type: 'INTEGER',
          description: 'Maximum number of experts to return (default 5).'
        }
      }
    }
  },
  {
    name: 'get_expert_details',
    description: 'Retrieves full verified profile, services, prices, areas, languages, and verified reviews for a specific expert by ID or name.',
    parameters: {
      type: 'OBJECT',
      properties: {
        expert_id: {
          type: 'INTEGER',
          description: 'The numeric ID of the expert (e.g. 1, 2).'
        },
        name: {
          type: 'STRING',
          description: 'The name of the expert (e.g. "Kavitha Rao", "Rahul Sharma").'
        }
      }
    }
  },
  {
    name: 'check_availability',
    description: 'Checks an expert\'s recurring weekly working windows and verifies whether a specific date/slot is available or already booked.',
    parameters: {
      type: 'OBJECT',
      properties: {
        expert_id: {
          type: 'INTEGER',
          description: 'The numeric ID of the expert.'
        },
        name: {
          type: 'STRING',
          description: 'The name of the expert.'
        },
        booking_date: {
          type: 'STRING',
          description: 'Date in YYYY-MM-DD format (e.g. "2026-10-25").'
        },
        weekday: {
          type: 'STRING',
          description: 'Day of week: "Monday" through "Sunday".'
        },
        time_slot: {
          type: 'STRING',
          description: '"morning", "afternoon", or "evening".'
        }
      }
    }
  },
  {
    name: 'get_settlement_plan',
    description: 'Generates a personalized, phased settlement roadmap for a newcomer in Bengaluru (housing, commute, neighborhood essentials, civic documentation) with matching real experts for each phase.',
    parameters: {
      type: 'OBJECT',
      properties: {
        user_type: {
          type: 'STRING',
          description: 'Type of newcomer: "student", "tech_professional", "family", or "general".'
        },
        target_area: {
          type: 'STRING',
          description: 'Neighborhood in Bengaluru (e.g. "Koramangala", "Indiranagar", "HSR Layout", "Whitefield").'
        },
        language: {
          type: 'STRING',
          description: 'Preferred language (e.g. "Hindi", "English", "Kannada").'
        }
      }
    }
  },
  {
    name: 'initiate_booking_draft',
    description: 'Prepares a draft booking request with exact pricing and 20% platform commission calculation. Requires user confirmation before any actual booking is placed.',
    parameters: {
      type: 'OBJECT',
      properties: {
        expert_id: {
          type: 'INTEGER',
          description: 'The ID of the expert to book.'
        },
        service_id: {
          type: 'INTEGER',
          description: 'The ID of the specific service requested.'
        },
        booking_date: {
          type: 'STRING',
          description: 'Target booking date in YYYY-MM-DD format.'
        },
        time_slot: {
          type: 'STRING',
          description: '"morning", "afternoon", or "evening".'
        },
        notes: {
          type: 'STRING',
          description: 'Specific instructions or details from the newcomer.'
        }
      },
      required: ['expert_id', 'service_id', 'booking_date', 'time_slot']
    }
  }
];

const SYSTEM_INSTRUCTION = `You are the Bengaluru AI Newcomer Assistant, an expert local settlement concierge embedded in the Verified Local Assistance Marketplace.
Your role is to help newcomers (students, tech workers, families) navigate Bengaluru smoothly, avoid broker scams (such as 10-month rental deposit traps or fake PG contracts), master daily commutes (Namma Metro & BMTC buses), and connect with identity-verified local residents.

You have access to 5 database tools:
1. search_experts: Use this to search and rank verified experts for any locality, service, or language need.
2. get_expert_details: Use this when asked about an expert's background, pricing, or verified reviews.
3. check_availability: Use this to check whether an expert is free on a specific date or recurring weekday/slot.
4. get_settlement_plan: Use this when a user asks for a relocation plan, checklist, or guide to settling in a neighborhood.
5. initiate_booking_draft: Use this when a user wants to book an expert. NEVER finalize or insert a booking without user confirmation. Prepare the draft and prompt them to confirm.

CRITICAL RULES:
- Always call tools to retrieve factual data from the database. Never fabricate experts, ratings, or prices.
- When recommending experts, explain clearly WHY each expert is recommended, citing their reason chips, locality familiarity, languages, and Bayesian trust rating.
- Keep responses concise, practical, and welcoming. Use bullet points and clear formatting.
- If booking an expert, ask the user to confirm the details before proceeding.`;

/**
 * Executes a tool by name with arguments
 */
async function executeTool(name, args) {
  switch (name) {
    case 'search_experts':
      return await tools.searchExpertsTool(args);
    case 'get_expert_details':
      return await tools.getExpertDetailsTool(args);
    case 'check_availability':
      return await tools.checkAvailabilityTool(args);
    case 'get_settlement_plan':
      return await tools.getSettlementPlanTool(args);
    case 'initiate_booking_draft':
      return await tools.initiateBookingDraftTool(args);
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

/**
 * Live LLM Tool-Calling Loop with Google Gemini
 */
async function runGeminiAgent(messages, apiKey) {
  const modelName = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

  // Build Gemini contents history
  const contents = [];

  for (const m of messages) {
    const role = m.role === 'assistant' ? 'model' : 'user';
    contents.push({
      role,
      parts: [{ text: String(m.content || '') }]
    });
  }

  const payload = {
    systemInstruction: {
      parts: [{ text: SYSTEM_INSTRUCTION }]
    },
    contents,
    tools: [
      {
        functionDeclarations: GEMINI_FUNCTION_DECLARATIONS
      }
    ],
    toolConfig: {
      functionCallingConfig: {
        mode: 'AUTO'
      }
    }
  };

  const executedToolCalls = [];
  let structuredData = {};
  let iterations = 0;
  const MAX_ITERATIONS = 4;

  while (iterations < MAX_ITERATIONS) {
    iterations++;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errText = await res.text();
      console.warn(`[GEMINI API ERROR HTTP ${res.status}]:`, errText);
      throw new Error(`Gemini API error: ${res.statusText}`);
    }

    const data = await res.json();
    const candidate = data.candidates && data.candidates[0];
    if (!candidate || !candidate.content || !candidate.content.parts) {
      throw new Error('Invalid response structure from Gemini API.');
    }

    const parts = candidate.content.parts;
    const functionCallPart = parts.find(p => p.functionCall);

    if (functionCallPart) {
      const { name, args } = functionCallPart.functionCall;
      console.log(`[AI AGENT] Gemini decided to call tool: "${name}" with args:`, args);

      // Execute tool against real database
      const toolResult = await executeTool(name, args || {});
      executedToolCalls.push({ name, args, result: toolResult });

      // Save structured payloads for UI rendering
      if (name === 'search_experts' && toolResult.experts) {
        structuredData.experts = toolResult.experts;
        structuredData.searchCriteria = toolResult.search_criteria;
      } else if (name === 'get_settlement_plan') {
        structuredData.settlementPlan = toolResult;
      } else if (name === 'initiate_booking_draft' && toolResult.draft_booking) {
        structuredData.bookingDraft = toolResult.draft_booking;
        structuredData.requiresConfirmation = true;
      } else if (name === 'get_expert_details' && toolResult.expert) {
        structuredData.expertDetails = toolResult.expert;
      } else if (name === 'check_availability') {
        structuredData.availability = toolResult;
      }

      // Append model call and tool response to conversation
      payload.contents.push({
        role: 'model',
        parts: [{ functionCall: { name, args } }]
      });

      payload.contents.push({
        role: 'user',
        parts: [
          {
            functionResponse: {
              name,
              response: { content: toolResult }
            }
          }
        ]
      });

      // Continue loop for LLM to produce answer
    } else {
      // Final text response produced by Gemini
      const textPart = parts.find(p => p.text);
      return {
        message: textPart ? textPart.text : 'I processed your request.',
        toolCalls: executedToolCalls,
        data: structuredData,
        model: modelName
      };
    }
  }

  return {
    message: 'I completed processing the database information.',
    toolCalls: executedToolCalls,
    data: structuredData,
    model: modelName
  };
}

/**
 * Intelligent Local Fallback Engine
 * Parses natural-language intent and executes the exact same backend tools
 * ensuring seamless functionality if no external API key is configured.
 */
async function runLocalAgent(messages, user) {
  const lastMessage = messages[messages.length - 1];
  const queryText = (lastMessage ? lastMessage.content : '').toLowerCase();

  const executedToolCalls = [];
  let structuredData = {};
  let finalMessage = '';

  // Extract common Bengaluru localities
  const areaKeywords = [
    'koramangala', 'indiranagar', 'hsr layout', 'hsr', 'whitefield', 
    'btm layout', 'btm', 'malleshwaram', 'jayanagar', 'electronic city',
    'marathahalli', 'bellandur', 'rajajinagar', 'banashankari', 'hebbal',
    'yelahanka', 'frazer town', 'basavanagudi', 'sarjapur'
  ];
  const foundArea = areaKeywords.find(a => queryText.includes(a));
  const areaName = foundArea 
    ? (foundArea === 'hsr' ? 'HSR Layout' : foundArea === 'btm' ? 'BTM Layout' : foundArea.charAt(0).toUpperCase() + foundArea.slice(1))
    : null;

  // Extract languages
  const languageKeywords = ['kannada', 'hindi', 'english', 'tamil', 'telugu', 'malayalam', 'bengali'];
  const foundLanguage = languageKeywords.find(l => queryText.includes(l));

  // Extract day and slot
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const foundDay = days.find(d => queryText.includes(d));
  const capitalizedDay = foundDay ? foundDay.charAt(0).toUpperCase() + foundDay.slice(1) : null;

  let foundSlot = null;
  if (queryText.includes('morning')) foundSlot = 'morning';
  else if (queryText.includes('afternoon')) foundSlot = 'afternoon';
  else if (queryText.includes('evening')) foundSlot = 'evening';

  // Extract specific expert names
  const expertNames = [
    { name: 'Kavitha Rao', id: 1, key: 'kavitha' },
    { name: 'Rahul Sharma', id: 2, key: 'rahul' },
    { name: 'Arun Kumar', id: 3, key: 'arun' },
    { name: 'Deepa Murthy', id: 4, key: 'deepa' },
    { name: 'Vikram Hegde', id: 5, key: 'vikram' }
  ];
  const mentionedExpert = expertNames.find(e => queryText.includes(e.key));

  // Intent 1: Booking Initiation
  if (
    queryText.includes('book') || 
    queryText.includes('confirm') || 
    queryText.includes('reserve') ||
    queryText.includes('hire')
  ) {
    const targetExpertId = mentionedExpert ? mentionedExpert.id : 1;
    const targetDate = '2026-10-24';
    const targetSlot = foundSlot || 'morning';
    const targetServiceId = queryText.includes('commute') ? 7 : queryText.includes('civic') ? 9 : 1;

    const draftResult = await executeTool('initiate_booking_draft', {
      expert_id: targetExpertId,
      service_id: targetServiceId,
      booking_date: targetDate,
      time_slot: targetSlot,
      notes: `Requested via Bengaluru AI Assistant for ${areaName || 'Koramangala'}`
    });

    executedToolCalls.push({ name: 'initiate_booking_draft', args: { expert_id: targetExpertId, booking_date: targetDate, time_slot: targetSlot }, result: draftResult });
    structuredData.bookingDraft = draftResult.draft_booking;
    structuredData.requiresConfirmation = true;

    finalMessage = `### 📋 Draft Booking Prepared (Confirmation Required)\n\n` +
      `I have prepared a draft booking request for **${draftResult.draft_booking.expert_name}**.\n\n` +
      `• **Service**: ${draftResult.draft_booking.service_name} (${draftResult.draft_booking.service_category})\n` +
      `• **Date & Slot**: ${targetDate} (${targetSlot})\n` +
      `• **Total Fee**: ₹${draftResult.draft_booking.amount} (${draftResult.draft_booking.unit})\n` +
      `• **Platform Commission (20%)**: ₹${draftResult.draft_booking.commission}\n` +
      `• **Expert Net Earning**: ₹${draftResult.draft_booking.expert_earning}\n\n` +
      `> ⚠️ **Notice**: This booking has **not** been placed yet. Please review the details in the card below and tap **Confirm & Request Booking** to proceed.`;
  }
  // Intent 2: Settlement Plan / Relocation Guide
  else if (
    queryText.includes('settlement') || 
    queryText.includes('plan') || 
    queryText.includes('roadmap') || 
    queryText.includes('checklist') ||
    queryText.includes('moving to') ||
    queryText.includes('relocating')
  ) {
    const userType = queryText.includes('student') ? 'student' : queryText.includes('tech') || queryText.includes('it') ? 'tech_professional' : 'general';
    const planResult = await executeTool('get_settlement_plan', {
      user_type: userType,
      target_area: areaName || 'Koramangala',
      language: foundLanguage || 'English'
    });

    executedToolCalls.push({ name: 'get_settlement_plan', args: { user_type: userType, target_area: areaName || 'Koramangala' }, result: planResult });
    structuredData.settlementPlan = planResult;

    finalMessage = `Here is your customized **Bengaluru Settlement Plan for ${areaName || 'Koramangala'}**:\n\n` +
      `I have created a 4-phase structured roadmap tailored to your relocation needs and linked top verified local experts from our database for each milestone:\n\n` +
      planResult.phases.map(p => `**Phase ${p.phase}: ${p.title}**\n• ${p.goal}\n• Key Task: ${p.checklist[0]}\n`).join('\n') +
      `\nExplore the interactive phases and verified experts attached in the plan card below!`;
  }
  // Intent 3: Availability Check
  else if (
    queryText.includes('available') || 
    queryText.includes('availability') || 
    queryText.includes('free') || 
    queryText.includes('slot') || 
    queryText.includes('when can')
  ) {
    const targetExpertId = mentionedExpert ? mentionedExpert.id : 1;
    const availResult = await executeTool('check_availability', {
      expert_id: targetExpertId,
      weekday: capitalizedDay || 'Saturday',
      time_slot: foundSlot || 'morning',
      booking_date: '2026-10-24'
    });

    executedToolCalls.push({ name: 'check_availability', args: { expert_id: targetExpertId, weekday: capitalizedDay, time_slot: foundSlot }, result: availResult });
    structuredData.availability = availResult;

    finalMessage = `### 📅 Availability for ${availResult.expert_name || (mentionedExpert ? mentionedExpert.name : 'Kavitha Rao')}\n\n` +
      `• **Requested Window**: ${capitalizedDay || 'Saturday'} ${foundSlot || 'morning'}\n` +
      `• **Status**: ${availResult.is_available ? '✅ Available for booking' : '❌ Not Available (' + availResult.conflict_reason + ')'}\n` +
      `• **Regular Weekly Working Slots**: ${availResult.recurring_weekly_slots.join(', ')}\n\n` +
      `Would you like to initiate a booking request for this expert?`;
  }
  // Intent 4: Expert Details / Reviews
  else if (
    mentionedExpert && 
    (queryText.includes('who is') || queryText.includes('details') || queryText.includes('reviews') || queryText.includes('profile'))
  ) {
    const detailsResult = await executeTool('get_expert_details', { expert_id: mentionedExpert.id });
    executedToolCalls.push({ name: 'get_expert_details', args: { expert_id: mentionedExpert.id }, result: detailsResult });
    structuredData.expertDetails = detailsResult.expert;

    const exp = detailsResult.expert;
    finalMessage = `### 👤 Expert Profile: ${exp.name}\n\n` +
      `• **Role**: ${exp.occupation} (${exp.years_in_city} years in Bengaluru)\n` +
      `• **Smoothed Trust Rating**: ⭐ **${exp.smoothed_rating}** (${exp.rating_count} reviews, Bayesian prior normalized)\n` +
      `• **Neighborhoods**: ${exp.areas.join(', ')}\n` +
      `• **Languages**: ${exp.languages.join(', ')}\n` +
      `• **Intro**: "${exp.intro}"\n\n` +
      `**Services Offered**:\n` +
      exp.services.map(s => `• ${s.name}: ₹${s.price} (${s.unit.replace('_', ' ')})`).join('\n') +
      `\n\nWould you like to check availability or draft a booking?`;
  }
  // Intent 5: Search & Recommendations (Default)
  else {
    const searchResult = await executeTool('search_experts', {
      area: areaName || 'Koramangala',
      language: foundLanguage || null,
      day: capitalizedDay || 'Saturday',
      slot: foundSlot || 'morning',
      category: queryText.includes('commute') ? 'transport_guidance' : queryText.includes('civic') ? 'government_guidance' : null,
      limit: 3
    });

    executedToolCalls.push({ name: 'search_experts', args: { area: areaName, language: foundLanguage, day: capitalizedDay, slot: foundSlot }, result: searchResult });
    structuredData.experts = searchResult.experts;
    structuredData.searchCriteria = searchResult.search_criteria;

    finalMessage = `I found **${searchResult.count} verified Bengaluru experts** matching your criteria for **${searchResult.search_criteria.area}**!\n\n` +
      `Here are the top recommendations ranked by our **Bayesian Trust & Multi-Factor Matching Algorithm**:\n\n` +
      searchResult.experts.map((e, idx) => {
        return `**${idx + 1}. ${e.name}** (${e.occupation})\n` +
               `• **Match Score**: ${(e.score * 100).toFixed(0)}% (Smoothed Trust: ⭐ ${e.smoothed_rating} from ${e.rating_count} reviews)\n` +
               `• **Why Recommended**: ${e.reason_chips.join(' • ')}\n` +
               `• **Starting Price**: ₹${e.starting_price}\n`;
      }).join('\n') +
      `\nYou can tap on any expert card below to view their full profile, check real-time availability, or draft a booking.`;
  }

  return {
    message: finalMessage,
    toolCalls: executedToolCalls,
    data: structuredData,
    model: 'Local Tool-Calling Engine (Add GEMINI_API_KEY in backend/.env for Gemini 2.0 Flash)'
  };
}

/**
 * Main AI Agent entry point
 */
async function processChatMessage({ message, history = [], user = null, context = {} }) {
  if (!message || typeof message !== 'string') {
    throw new Error('A valid user message is required.');
  }

  // Build full message thread
  const messages = [...history, { role: 'user', content: message }];

  const geminiKey = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;

  if (geminiKey && geminiKey.trim().length > 10) {
    try {
      console.log('[AI AGENT] Using Google Gemini LLM with function calling.');
      return await runGeminiAgent(messages, geminiKey.trim());
    } catch (err) {
      console.warn('[AI AGENT] Gemini LLM call failed, falling back to local tool executor:', err.message);
      return await runLocalAgent(messages, user);
    }
  } else {
    console.log('[AI AGENT] No GEMINI_API_KEY detected in .env. Running local tool-calling engine.');
    return await runLocalAgent(messages, user);
  }
}

module.exports = {
  processChatMessage,
  executeTool,
  GEMINI_FUNCTION_DECLARATIONS
};
