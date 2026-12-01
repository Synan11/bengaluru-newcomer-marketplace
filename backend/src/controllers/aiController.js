const { processChatMessage } = require('../services/aiAgent');
const bookingController = require('./bookingController');

/**
 * Handle incoming chat message for Bengaluru AI Newcomer Assistant
 */
async function chat(req, res) {
  try {
    const { message, history, context } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'A message string is required.'
      });
    }

    const result = await processChatMessage({
      message: message.trim(),
      history: Array.isArray(history) ? history : [],
      user: req.user || null,
      context: context || {}
    });

    // Provide relevant suggested follow-up questions based on returned data
    const suggestedQuestions = [];
    if (result.data && result.data.experts && result.data.experts.length > 0) {
      const topExp = result.data.experts[0];
      suggestedQuestions.push(`Check ${topExp.name}'s availability`);
      suggestedQuestions.push(`Book ${topExp.name} for PG inspection`);
      suggestedQuestions.push(`Show me ${topExp.name}'s verified reviews`);
    } else if (result.data && result.data.settlementPlan) {
      suggestedQuestions.push('Who are the best housing experts in Koramangala?');
      suggestedQuestions.push('How do I update my Aadhaar address in Bengaluru?');
      suggestedQuestions.push('Check transit routes to Whitefield tech parks');
    } else if (result.data && result.data.bookingDraft) {
      suggestedQuestions.push('Confirm this booking');
      suggestedQuestions.push('What is the cancellation policy?');
    } else {
      suggestedQuestions.push('Find student PG help in Koramangala');
      suggestedQuestions.push('Plan my IT relocation to Whitefield');
      suggestedQuestions.push('Check Kavitha Rao\'s availability on Saturday');
      suggestedQuestions.push('Help me avoid Bengaluru rental broker scams');
    }

    return res.json({
      success: true,
      message: result.message,
      toolCalls: result.toolCalls || [],
      data: result.data || {},
      model: result.model,
      suggestedQuestions
    });
  } catch (err) {
    console.error('[AI CONTROLLER CHAT ERROR]:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'An error occurred while communicating with the AI Assistant.'
    });
  }
}

/**
 * Check AI Agent status and configured provider
 */
async function getStatus(req, res) {
  const geminiKey = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;
  const isKeyConfigured = Boolean(geminiKey && geminiKey.trim().length > 10);

  return res.json({
    success: true,
    agent_name: 'Bengaluru AI Newcomer Assistant',
    configured_llm: isKeyConfigured ? 'Google Gemini (Live Function Calling)' : 'Local Tool-Calling Engine',
    has_api_key: isKeyConfigured,
    available_tools: [
      {
        name: 'search_experts',
        purpose: 'Multi-factor Bayesian recommendation ranking matching locality, services, languages, and slots.'
      },
      {
        name: 'get_expert_details',
        purpose: 'Deep profile inspection with verified reviews, ratings, and hourly prices.'
      },
      {
        name: 'check_availability',
        purpose: 'Real-time schedule check verifying weekly slots and conflict detection.'
      },
      {
        name: 'get_settlement_plan',
        purpose: 'Personalized 4-phase milestone roadmap connecting verified experts.'
      },
      {
        name: 'initiate_booking_draft',
        purpose: 'Prepares draft booking with commission breakdown and requires user confirmation.'
      }
    ],
    hint: isKeyConfigured
      ? 'Live Gemini model active.'
      : 'To activate live Gemini function-calling, add GEMINI_API_KEY=your_key in backend/.env'
  });
}

/**
 * Confirm and finalize a draft booking
 */
async function confirmBooking(req, res) {
  // Pass directly to the existing booking controller transaction logic
  return bookingController.createBooking(req, res);
}

module.exports = {
  chat,
  getStatus,
  confirmBooking
};
