const { testConnection } = require('../src/db/pool');
const { processChatMessage } = require('../src/services/aiAgent');
const tools = require('../src/services/aiTools');

async function runTests() {
  console.log('====================================================');
  console.log('TESTING BENGALURU AI NEWCOMER ASSISTANT & TOOLS');
  console.log('====================================================\n');

  await testConnection();

  // Test 1: Tool searchExpertsTool directly
  console.log('Test 1: Executing searchExpertsTool with Koramangala + Hindi + Saturday morning...');
  const searchResult = await tools.searchExpertsTool({
    area: 'Koramangala',
    language: 'Hindi',
    day: 'Saturday',
    slot: 'morning'
  });

  if (!searchResult || searchResult.count === 0) {
    throw new Error('FAIL: searchExpertsTool returned 0 experts.');
  }
  console.log(`PASS: Found ${searchResult.count} experts. Top expert: ${searchResult.experts[0].name} (Score: ${searchResult.experts[0].score})`);
  console.log(`      Reason chips: ${searchResult.experts[0].reason_chips.join(' | ')}`);

  // Test 2: Tool getSettlementPlanTool
  console.log('\nTest 2: Executing getSettlementPlanTool for student in Koramangala...');
  const planResult = await tools.getSettlementPlanTool({
    user_type: 'student',
    target_area: 'Koramangala'
  });

  if (!planResult || planResult.phases.length !== 4) {
    throw new Error(`FAIL: Expected 4 phases, got ${planResult ? planResult.phases.length : 0}`);
  }
  console.log(`PASS: Generated plan "${planResult.title}" with ${planResult.phases.length} phases.`);
  console.log(`      Phase 1 Experts: ${planResult.phases[0].recommended_experts.map(e => e.name).join(', ')}`);

  // Test 3: Tool checkAvailabilityTool
  console.log('\nTest 3: Checking availability for Expert 1 (Kavitha Rao)...');
  const availResult = await tools.checkAvailabilityTool({
    expert_id: 1,
    weekday: 'Saturday',
    time_slot: 'morning',
    booking_date: '2026-10-24'
  });

  if (availResult.is_available !== true) {
    throw new Error('FAIL: Kavitha Rao should be available Saturday morning in seed dataset.');
  }
  console.log(`PASS: Availability confirmed: free=${availResult.is_available}`);

  // Test 4: Tool initiateBookingDraftTool
  console.log('\nTest 4: Drafting booking for Expert 1 (Kavitha Rao)...');
  const draftResult = await tools.initiateBookingDraftTool({
    expert_id: 1,
    service_id: 1,
    booking_date: '2026-10-24',
    time_slot: 'morning'
  });

  if (!draftResult.requires_confirmation || draftResult.draft_booking.amount !== 499) {
    throw new Error('FAIL: Draft booking confirmation flag or amount incorrect.');
  }
  console.log(`PASS: Draft booking generated for ${draftResult.draft_booking.expert_name}. Amount: ₹${draftResult.draft_booking.amount}, Commission: ₹${draftResult.draft_booking.commission}`);

  // Test 5: End-to-end AI Agent Chat Processing
  console.log('\nTest 5: Testing AI Agent chat processing with natural language...');
  const chatResponse = await processChatMessage({
    message: 'I am moving to Koramangala. Can you give me a settlement plan and suggest verified local helpers?'
  });

  if (!chatResponse.message || !chatResponse.data.settlementPlan) {
    throw new Error('FAIL: AI Agent chat failed to produce settlement plan.');
  }
  console.log(`PASS: AI Agent processed message and called tools: [${chatResponse.toolCalls.map(t => t.name).join(', ')}]`);
  console.log(`      Model mode: ${chatResponse.model}`);

  console.log('\n====================================================');
  console.log(' ALL AI AGENT & BACKEND TOOL TESTS PASSED (5/5)');
  console.log('====================================================\n');
  process.exit(0);
}

runTests().catch(err => {
  console.error('\n❌ TEST FAILURE:', err);
  process.exit(1);
});
