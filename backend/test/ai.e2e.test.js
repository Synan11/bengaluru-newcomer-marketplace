const { testConnection } = require('../src/db/pool');
const aiController = require('../src/controllers/aiController');
const authController = require('../src/controllers/authController');

// Helper to mock express req/res
function createMockReqRes({ body = {}, headers = {}, user = null, params = {}, query = {} } = {}) {
  let statusCode = 200;
  let responseData = null;

  const req = {
    body,
    headers,
    user,
    params,
    query
  };

  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(data) {
      responseData = data;
      return this;
    },
    getStatusCode() {
      return statusCode;
    },
    getData() {
      return responseData;
    }
  };

  return { req, res };
}

async function runTests() {
  console.log('====================================================');
  console.log('CONTROLLER & AI AGENT INTEGRATION TESTS (IN-MEMORY)');
  console.log('====================================================\n');

  await testConnection();

  // 1. Test getStatus controller
  console.log('1. Testing aiController.getStatus...');
  const { req: req1, res: res1 } = createMockReqRes();
  await aiController.getStatus(req1, res1);
  const statusData = res1.getData();
  console.log('   Agent name:', statusData.agent_name, '| Mode:', statusData.configured_llm);
  if (!statusData.success || !statusData.available_tools) {
    throw new Error('FAIL: getStatus failed.');
  }

  // 2. Test chat controller (search query)
  console.log('\n2. Testing aiController.chat (Search query)...');
  const { req: req2, res: res2 } = createMockReqRes({
    body: {
      message: 'I need someone in Koramangala to help me check PGs and speak Hindi on Saturday morning'
    }
  });
  await aiController.chat(req2, res2);
  const chatData = res2.getData();
  console.log('   Status code:', res2.getStatusCode());
  console.log('   Tools called:', chatData.toolCalls?.map(t => t.name));
  console.log('   Experts count:', chatData.data?.experts?.length);
  console.log('   Top Expert:', chatData.data?.experts?.[0]?.name, '(Match:', chatData.data?.experts?.[0]?.score, ')');
  if (!chatData.success || !chatData.data.experts || chatData.data.experts.length === 0) {
    throw new Error('FAIL: Chat controller search failed.');
  }

  // 3. Test chat controller (settlement plan)
  console.log('\n3. Testing aiController.chat (Settlement plan)...');
  const { req: req3, res: res3 } = createMockReqRes({
    body: {
      message: 'Give me a 4-phase settlement plan for moving to Whitefield as a software engineer'
    }
  });
  await aiController.chat(req3, res3);
  const planData = res3.getData();
  console.log('   Plan title:', planData.data?.settlementPlan?.title);
  console.log('   Phases count:', planData.data?.settlementPlan?.phases?.length);
  if (!planData.success || !planData.data.settlementPlan) {
    throw new Error('FAIL: Settlement plan generation failed.');
  }

  // 4. Test chat controller (draft booking)
  console.log('\n4. Testing aiController.chat (Draft booking)...');
  const { req: req4, res: res4 } = createMockReqRes({
    body: {
      message: 'I want to book Kavitha Rao for Saturday morning'
    }
  });
  await aiController.chat(req4, res4);
  const draftData = res4.getData();
  console.log('   Draft booking expert:', draftData.data?.bookingDraft?.expert_name);
  console.log('   Requires confirmation:', draftData.data?.requiresConfirmation);
  if (!draftData.data?.bookingDraft || !draftData.data?.requiresConfirmation) {
    throw new Error('FAIL: Draft booking did not enforce confirmation.');
  }

  // 5. Test confirmBooking controller (with authenticated user)
  console.log('\n5. Testing aiController.confirmBooking (Transactional execution)...');
  const testUser = { user_id: 8, name: 'Rohit Verma', email: 'rohit.student@gmail.com', role: 'user', status: 'active' };
  const futureDate = `2027-01-${String((Date.now() % 25) + 1).padStart(2, '0')}`;
  const { req: req5, res: res5 } = createMockReqRes({
    user: testUser,
    body: {
      expert_id: 1, // Kavitha Rao
      service_id: 1,
      booking_date: futureDate,
      time_slot: 'morning',
      notes: 'Confirmed via AI Assistant in integration test'
    }
  });
  await aiController.confirmBooking(req5, res5);
  const confirmData = res5.getData();
  console.log('   Confirmed booking ID:', confirmData.booking?.booking_id, '| Status:', confirmData.booking?.status);
  console.log('   Commission split: Amount ₹' + confirmData.booking?.amount + ' (Platform: ₹' + confirmData.booking?.commission + ', Expert: ₹' + confirmData.booking?.expert_earning + ')');
  if (!confirmData.success || !confirmData.booking?.booking_id) {
    throw new Error(`FAIL: Booking confirmation failed: ${confirmData.message}`);
  }

  console.log('\n====================================================');
  console.log(' ALL CONTROLLER & AI INTEGRATION TESTS PASSED (5/5)');
  console.log('====================================================\n');
  process.exit(0);
}

runTests().catch(err => {
  console.error('\n❌ INTEGRATION TEST FAILED:', err);
  process.exit(1);
});
