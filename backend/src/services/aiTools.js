const { query } = require('../db/pool');
const { rankExperts, calculateTrust, DEFAULT_M, DEFAULT_C } = require('./ranking');

/**
 * Normalizes string for fuzzy/case-insensitive matching
 */
function cleanStr(str) {
  return String(str || '').trim().toLowerCase();
}

/**
 * Resolves area name to area_id
 */
async function resolveArea(areaIdentifier) {
  if (!areaIdentifier) return null;
  if (typeof areaIdentifier === 'number' || !isNaN(Number(areaIdentifier))) {
    const rows = await query('SELECT area_id, area_name FROM areas WHERE area_id = ?', [Number(areaIdentifier)]);
    if (rows.length > 0) return rows[0];
  }
  const clean = cleanStr(areaIdentifier);
  const rows = await query('SELECT area_id, area_name FROM areas WHERE LOWER(area_name) LIKE ?', [`%${clean}%`]);
  return rows.length > 0 ? rows[0] : null;
}

/**
 * Resolves language names to language_ids
 */
async function resolveLanguages(languageIdentifiers) {
  if (!languageIdentifiers) return [];
  const list = Array.isArray(languageIdentifiers) 
    ? languageIdentifiers 
    : String(languageIdentifiers).split(',').map(s => s.trim()).filter(Boolean);
  
  const results = [];
  for (const item of list) {
    if (!isNaN(Number(item))) {
      const rows = await query('SELECT language_id, name FROM languages WHERE language_id = ?', [Number(item)]);
      if (rows.length > 0) results.push(rows[0]);
    } else {
      const clean = cleanStr(item);
      const rows = await query('SELECT language_id, name FROM languages WHERE LOWER(name) LIKE ?', [`%${clean}%`]);
      if (rows.length > 0) results.push(rows[0]);
    }
  }
  return results;
}

/**
 * Resolves service needs / keywords to service_ids
 */
async function resolveNeeds(needsIdentifiers, category) {
  const allServices = await query('SELECT service_id, service_name, category, description FROM services');
  const matchedServiceIds = new Set();

  if (category) {
    const cleanCat = cleanStr(category);
    allServices.filter(s => cleanStr(s.category).includes(cleanCat)).forEach(s => matchedServiceIds.add(s.service_id));
  }

  if (needsIdentifiers) {
    const list = Array.isArray(needsIdentifiers) ? needsIdentifiers : [needsIdentifiers];
    for (const item of list) {
      if (!isNaN(Number(item))) {
        matchedServiceIds.add(Number(item));
        continue;
      }
      const clean = cleanStr(item);
      for (const s of allServices) {
        if (
          cleanStr(s.service_name).includes(clean) ||
          cleanStr(s.description).includes(clean) ||
          cleanStr(s.category).includes(clean) ||
          (clean.includes('pg') && cleanStr(s.service_name).includes('pg')) ||
          (clean.includes('hostel') && cleanStr(s.service_name).includes('pg')) ||
          (clean.includes('rental') && cleanStr(s.service_name).includes('rental')) ||
          (clean.includes('flat') && cleanStr(s.service_name).includes('rental')) ||
          (clean.includes('commute') && cleanStr(s.category).includes('transport')) ||
          (clean.includes('metro') && cleanStr(s.service_name).includes('metro')) ||
          (clean.includes('bus') && cleanStr(s.service_name).includes('bus')) ||
          (clean.includes('aadhaar') && cleanStr(s.service_name).includes('aadhaar')) ||
          (clean.includes('bescom') && cleanStr(s.service_name).includes('bescom')) ||
          (clean.includes('electricity') && cleanStr(s.service_name).includes('bescom')) ||
          (clean.includes('food') && cleanStr(s.service_name).includes('eateries')) ||
          (clean.includes('walk') && cleanStr(s.service_name).includes('walk'))
        ) {
          matchedServiceIds.add(s.service_id);
        }
      }
    }
  }

  return Array.from(matchedServiceIds);
}

/**
 * TOOL 1: search_experts
 * Uses the exact existing ranking algorithm from ranking.js
 */
async function searchExpertsTool(args = {}) {
  const { needs, area, language, day, slot, category, strict, limit = 5 } = args;

  // Resolve filters against DB
  const resolvedArea = await resolveArea(area);
  const resolvedLanguages = await resolveLanguages(language);
  const resolvedNeedIds = await resolveNeeds(needs, category);

  let requestedSlot = null;
  if (day && slot) {
    requestedSlot = `${day}_${slot}`;
  } else if (day && !slot) {
    // If only day is provided, we can leave slot null or check general day availability
  }

  // Fetch verified experts
  let sql = `
    SELECT e.expert_id, e.user_id, e.photo_url, e.occupation, e.intro, 
           e.years_in_city, e.rating_sum, e.rating_count,
           u.name, u.email, u.phone
    FROM experts e
    JOIN users u ON e.user_id = u.user_id
    WHERE e.verification_status = 'verified' 
      AND u.status = 'active'
  `;
  const expertRows = await query(sql);

  if (expertRows.length === 0) {
    return {
      count: 0,
      experts: [],
      message: 'No verified experts currently available.'
    };
  }

  const expertIds = expertRows.map(e => e.expert_id);

  // Fetch relational details
  const [servicesRows, areasRows, languagesRows, slotsRows, avgRows] = await Promise.all([
    query(`SELECT es.expert_id, es.service_id, es.price, es.unit, s.service_name, s.category 
           FROM expert_services es 
           JOIN services s ON es.service_id = s.service_id 
           WHERE es.expert_id IN (${expertIds.join(',')})`),
    query(`SELECT ea.expert_id, ea.area_id, a.area_name 
           FROM expert_areas ea 
           JOIN areas a ON ea.area_id = a.area_id 
           WHERE ea.expert_id IN (${expertIds.join(',')})`),
    query(`SELECT el.expert_id, el.language_id, l.name as language_name 
           FROM expert_languages el 
           JOIN languages l ON el.language_id = l.language_id 
           WHERE el.expert_id IN (${expertIds.join(',')})`),
    query(`SELECT expert_id, weekday, time_slot 
           FROM availability_slots 
           WHERE expert_id IN (${expertIds.join(',')})`),
    query(`SELECT AVG(rating_sum / rating_count) as avg_rating 
           FROM experts 
           WHERE verification_status = 'verified' AND rating_count > 0`)
  ]);

  const platformAverage = (avgRows.length > 0 && avgRows[0].avg_rating)
    ? Number(Number(avgRows[0].avg_rating).toFixed(2))
    : DEFAULT_M;

  // Assemble candidates
  const candidates = expertRows.map(e => {
    const eServices = servicesRows.filter(s => s.expert_id === e.expert_id);
    const eAreas = areasRows.filter(a => a.expert_id === e.expert_id);
    const eLanguages = languagesRows.filter(l => l.expert_id === e.expert_id);
    const eSlots = slotsRows.filter(s => s.expert_id === e.expert_id);

    const minPrice = eServices.length > 0 
      ? Math.min(...eServices.map(s => Number(s.price))) 
      : 400;

    return {
      ...e,
      services: eServices.map(s => s.service_id),
      servicesDetails: eServices,
      areas: eAreas.map(a => a.area_id),
      areasDetails: eAreas.map(a => a.area_name),
      languages: eLanguages.map(l => l.language_id),
      languagesDetails: eLanguages.map(l => l.language_name),
      freeSlots: eSlots.map(s => `${s.weekday}_${s.time_slot}`),
      slotsDetails: eSlots,
      startingPrice: minPrice,
      ratingSum: Number(e.rating_sum),
      ratingCount: Number(e.rating_count)
    };
  });

  const searchRequest = {
    needs: resolvedNeedIds,
    areaId: resolvedArea ? resolvedArea.area_id : null,
    areaName: resolvedArea ? resolvedArea.area_name : null,
    languages: resolvedLanguages.map(l => l.language_id),
    slot: requestedSlot,
    strict: Boolean(strict)
  };

  // Run existing ranking algorithm
  const ranked = rankExperts(candidates, searchRequest, {
    platformAverage,
    C: DEFAULT_C
  });

  const topExperts = ranked.slice(0, Number(limit) || 5).map(e => ({
    expert_id: e.expert_id,
    name: e.name,
    occupation: e.occupation,
    intro: e.intro,
    years_in_city: e.years_in_city,
    photo_url: e.photo_url,
    starting_price: e.startingPrice,
    score: e.ranking.score,
    raw_score: e.ranking.rawScore,
    smoothed_rating: e.ranking.smoothedRating,
    trust_score: e.ranking.components ? e.ranking.components.T : 0.8,
    rating_count: e.rating_count,
    reason_chips: e.ranking.reasonChips,
    score_breakdown: e.ranking.components,
    services: e.servicesDetails.map(s => ({
      service_id: s.service_id,
      name: s.service_name,
      price: Number(s.price),
      unit: s.unit
    })),
    areas: e.areasDetails,
    languages: e.languagesDetails,
    available_slots: e.slotsDetails.map(s => `${s.weekday} ${s.time_slot}`)
  }));

  return {
    count: topExperts.length,
    search_criteria: {
      area: resolvedArea ? resolvedArea.area_name : 'All Bengaluru',
      needs_matched: resolvedNeedIds.length,
      languages: resolvedLanguages.map(l => l.name),
      requested_slot: requestedSlot || (day ? `${day} (any slot)` : 'Any day')
    },
    platform_baseline: platformAverage,
    experts: topExperts
  };
}

/**
 * TOOL 2: get_expert_details
 */
async function getExpertDetailsTool(args = {}) {
  const { expert_id, name } = args;

  let expert = null;
  if (expert_id) {
    const rows = await query(
      `SELECT e.*, u.name, u.email, u.phone, u.status as user_status 
       FROM experts e 
       JOIN users u ON e.user_id = u.user_id 
       WHERE e.expert_id = ?`,
      [Number(expert_id)]
    );
    if (rows.length > 0) expert = rows[0];
  } else if (name) {
    const rows = await query(
      `SELECT e.*, u.name, u.email, u.phone, u.status as user_status 
       FROM experts e 
       JOIN users u ON e.user_id = u.user_id 
       WHERE LOWER(u.name) LIKE ?`,
      [`%${cleanStr(name)}%`]
    );
    if (rows.length > 0) expert = rows[0];
  }

  if (!expert) {
    return {
      found: false,
      message: `Expert ${expert_id || name} not found.`
    };
  }

  const [services, areas, languages, slots, reviews] = await Promise.all([
    query(
      `SELECT es.service_id, es.price, es.unit, s.service_name, s.category, s.description 
       FROM expert_services es 
       JOIN services s ON es.service_id = s.service_id 
       WHERE es.expert_id = ?`,
      [expert.expert_id]
    ),
    query(
      `SELECT ea.area_id, a.area_name 
       FROM expert_areas ea 
       JOIN areas a ON ea.area_id = a.area_id 
       WHERE ea.expert_id = ?`,
      [expert.expert_id]
    ),
    query(
      `SELECT el.language_id, l.name as language_name 
       FROM expert_languages el 
       JOIN languages l ON el.language_id = l.language_id 
       WHERE el.expert_id = ?`,
      [expert.expert_id]
    ),
    query(
      `SELECT slot_id, weekday, time_slot FROM availability_slots WHERE expert_id = ?`,
      [expert.expert_id]
    ),
    query(
      `SELECT r.review_id, r.rating, r.comment, r.created_at, u.name as reviewer_name 
       FROM reviews r 
       JOIN users u ON r.user_id = u.user_id 
       WHERE r.expert_id = ? AND r.is_hidden = FALSE 
       ORDER BY r.created_at DESC LIMIT 5`,
      [expert.expert_id]
    )
  ]);

  const trust = calculateTrust(expert);

  return {
    found: true,
    expert: {
      expert_id: expert.expert_id,
      name: expert.name,
      photo_url: expert.photo_url,
      occupation: expert.occupation,
      intro: expert.intro,
      years_in_city: expert.years_in_city,
      verification_status: expert.verification_status,
      smoothed_rating: trust.smoothedRating,
      trust_score: Number(trust.trustScore.toFixed(3)),
      rating_count: expert.rating_count,
      services: services.map(s => ({
        service_id: s.service_id,
        name: s.service_name,
        category: s.category,
        description: s.description,
        price: Number(s.price),
        unit: s.unit
      })),
      areas: areas.map(a => a.area_name),
      languages: languages.map(l => l.language_name),
      weekly_slots: slots.map(s => `${s.weekday} ${s.time_slot}`),
      verified_reviews: reviews.map(r => ({
        reviewer: r.reviewer_name,
        rating: r.rating,
        comment: r.comment,
        date: r.created_at
      }))
    }
  };
}

/**
 * TOOL 3: check_availability
 */
async function checkAvailabilityTool(args = {}) {
  const { expert_id, name, booking_date, weekday, time_slot } = args;

  let expertId = expert_id;
  let expertName = name;

  if (!expertId && name) {
    const rows = await query(
      `SELECT e.expert_id, u.name FROM experts e JOIN users u ON e.user_id = u.user_id WHERE LOWER(u.name) LIKE ?`,
      [`%${cleanStr(name)}%`]
    );
    if (rows.length > 0) {
      expertId = rows[0].expert_id;
      expertName = rows[0].name;
    }
  }

  if (!expertId) {
    return {
      success: false,
      message: 'Expert ID or name is required to check availability.'
    };
  }

  // Get recurring slots
  const slots = await query(
    `SELECT weekday, time_slot FROM availability_slots WHERE expert_id = ?`,
    [Number(expertId)]
  );

  let targetWeekday = weekday;
  if (booking_date && !targetWeekday) {
    const d = new Date(booking_date);
    if (!isNaN(d.getTime())) {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      targetWeekday = days[d.getDay()];
    }
  }

  // Check specific booking conflicts if date is given
  let bookedSlots = [];
  if (booking_date) {
    const conflicts = await query(
      `SELECT time_slot, status FROM bookings 
       WHERE expert_id = ? AND booking_date = ? AND status IN ('requested', 'accepted')`,
      [Number(expertId), booking_date]
    );
    bookedSlots = conflicts.map(c => c.time_slot);
  }

  const routineSlots = slots.map(s => ({
    weekday: s.weekday,
    time_slot: s.time_slot
  }));

  // Determine availability for specific request if slot/date specified
  let isAvailable = null;
  let conflictReason = null;

  if (targetWeekday && time_slot) {
    const routineMatch = routineSlots.some(
      s => cleanStr(s.weekday) === cleanStr(targetWeekday) && cleanStr(s.time_slot) === cleanStr(time_slot)
    );
    if (!routineMatch) {
      isAvailable = false;
      conflictReason = `Expert does not list ${targetWeekday} ${time_slot} as an active working window.`;
    } else if (bookedSlots.includes(time_slot)) {
      isAvailable = false;
      conflictReason = `Expert is already booked on ${booking_date} for the ${time_slot} slot.`;
    } else {
      isAvailable = true;
    }
  }

  return {
    expert_id: Number(expertId),
    expert_name: expertName,
    checked_date: booking_date || null,
    checked_weekday: targetWeekday || null,
    checked_slot: time_slot || null,
    is_available: isAvailable,
    conflict_reason: conflictReason,
    recurring_weekly_slots: routineSlots.map(s => `${s.weekday} ${s.time_slot}`),
    already_booked_slots_on_date: bookedSlots
  };
}

/**
 * TOOL 4: get_settlement_plan
 */
async function getSettlementPlanTool(args = {}) {
  const { user_type = 'general', target_area = 'Koramangala', language = 'English' } = args;

  const resolvedArea = await resolveArea(target_area);
  const areaName = resolvedArea ? resolvedArea.area_name : 'Bengaluru';

  // Find top matching experts in that area for housing, commute, and civic tasks
  const housingExperts = await searchExpertsTool({ area: areaName, category: 'housing_relocation', limit: 2 });
  const commuteExperts = await searchExpertsTool({ area: areaName, category: 'transport_guidance', limit: 2 });
  const civicExperts = await searchExpertsTool({ area: areaName, category: 'government_guidance', limit: 2 });

  const isStudent = cleanStr(user_type).includes('student');
  const isTechWorker = cleanStr(user_type).includes('tech') || cleanStr(user_type).includes('it') || cleanStr(user_type).includes('engineer');
  const isFamily = cleanStr(user_type).includes('family');

  const plan = {
    title: `Personalized ${isStudent ? 'Student' : isTechWorker ? 'Tech Professional' : isFamily ? 'Family' : 'Newcomer'} Settlement Plan for ${areaName}`,
    target_area: areaName,
    phases: [
      {
        phase: 1,
        title: 'Safe Landing & Housing Due-Diligence (Days 1 - 3)',
        goal: 'Avoid rental scams, check water supply reliability, and secure accommodation safely.',
        checklist: [
          'Verify PG / rental flat security, hygiene, and Cauvery vs borewell water tank status.',
          'Review lease agreement clauses (Bengaluru landlords often ask for 10 months deposit; negotiate down to 4-5 months standard).',
          'Physical walk of the immediate street at night for safety and lighting.'
        ],
        recommended_experts: housingExperts.experts.slice(0, 2).map(e => ({
          expert_id: e.expert_id,
          name: e.name,
          rating: e.smoothed_rating,
          starting_price: e.starting_price,
          reason: e.reason_chips[0] || 'Housing verification specialist'
        }))
      },
      {
        phase: 2,
        title: 'Daily Commute & Route Trial (Days 3 - 5)',
        goal: 'Master peak-hour routes and secure transit cards before work/classes begin.',
        checklist: [
          'Purchase a Namma Metro smart card at the nearest metro station (or BMTC Vajra bus pass).',
          'Conduct a real-time morning peak rush trial run from your doorstep to your office/campus.',
          'Identify dependable auto stands vs Rapido/Uber drop points to avoid surge gouging.'
        ],
        recommended_experts: commuteExperts.experts.slice(0, 2).map(e => ({
          expert_id: e.expert_id,
          name: e.name,
          rating: e.smoothed_rating,
          starting_price: e.starting_price,
          reason: e.reason_chips[0] || 'Commute & metro planning specialist'
        }))
      },
      {
        phase: 3,
        title: 'Neighborhood Living & Food Essentials (Days 5 - 7)',
        goal: 'Discover local markets, darshinis, pharmacies, and emergency services.',
        checklist: [
          'Visit iconic local darshinis for authentic and budget-friendly meals.',
          'Locate the nearest 24/7 medical store and local grocery market.',
          'Join neighborhood citizen WhatsApp / community groups for local civic alerts.'
        ],
        recommended_experts: housingExperts.experts.slice(0, 1)
      },
      {
        phase: 4,
        title: 'Civic Administration & Long-term Setup (Week 2)',
        goal: 'Update official documentation and utilities seamlessly.',
        checklist: [
          'Visit the nearest Bangalore One center with rental agreement + landlord electricity bill for Aadhaar address update.',
          'Initiate Bescom electricity meter account transfer or gas pipeline booking.',
          'Complete police tenant verification if required by apartment association.'
        ],
        recommended_experts: civicExperts.experts.slice(0, 2).map(e => ({
          expert_id: e.expert_id,
          name: e.name,
          rating: e.smoothed_rating,
          starting_price: e.starting_price,
          reason: e.reason_chips[0] || 'Civic procedures & documentation specialist'
        }))
      }
    ]
  };

  return plan;
}

/**
 * TOOL 5: initiate_booking_draft
 * Requires confirmation before writing to DB!
 */
async function initiateBookingDraftTool(args = {}) {
  const { expert_id, service_id, booking_date, time_slot, notes = '' } = args;

  if (!expert_id || !service_id || !booking_date || !time_slot) {
    return {
      success: false,
      message: 'expert_id, service_id, booking_date, and time_slot are all required to draft a booking.'
    };
  }

  // 1. Fetch expert and user details
  const expertRows = await query(
    `SELECT e.expert_id, e.user_id, e.verification_status, u.name, u.phone 
     FROM experts e 
     JOIN users u ON e.user_id = u.user_id 
     WHERE e.expert_id = ?`,
    [Number(expert_id)]
  );

  if (expertRows.length === 0 || expertRows[0].verification_status !== 'verified') {
    return {
      success: false,
      message: 'Expert is not active or verified for booking.'
    };
  }

  const expert = expertRows[0];

  // 2. Fetch service details
  const serviceRows = await query(
    `SELECT es.price, es.unit, s.service_name, s.category 
     FROM expert_services es 
     JOIN services s ON es.service_id = s.service_id 
     WHERE es.expert_id = ? AND es.service_id = ?`,
    [Number(expert_id), Number(service_id)]
  );

  if (serviceRows.length === 0) {
    return {
      success: false,
      message: `Expert ${expert.name} does not offer the requested service (ID: ${service_id}).`
    };
  }

  const service = serviceRows[0];
  const amount = Number(service.price);
  const commission = Number((amount * 0.20).toFixed(2));
  const expertEarning = Number((amount - commission).toFixed(2));

  // 3. Check for conflict in bookings table
  const conflicts = await query(
    `SELECT booking_id FROM bookings 
     WHERE expert_id = ? AND booking_date = ? AND time_slot = ? AND status IN ('requested', 'accepted')`,
    [Number(expert_id), booking_date, time_slot]
  );

  if (conflicts.length > 0) {
    return {
      success: false,
      conflict: true,
      message: `Conflict: ${expert.name} already has a booking requested or confirmed on ${booking_date} during the ${time_slot} slot. Please select another slot or date.`
    };
  }

  // Return draft with confirmation requirement
  return {
    success: true,
    requires_confirmation: true,
    action: 'confirm_booking',
    draft_booking: {
      expert_id: Number(expert_id),
      expert_name: expert.name,
      service_id: Number(service_id),
      service_name: service.service_name,
      service_category: service.category,
      booking_date,
      time_slot,
      amount,
      commission,
      expert_earning: expertEarning,
      unit: service.unit,
      notes
    },
    message: `Draft booking prepared for ${expert.name} for "${service.service_name}" on ${booking_date} (${time_slot}). Amount: ₹${amount}. User confirmation is required to finalize this booking.`
  };
}

module.exports = {
  searchExpertsTool,
  getExpertDetailsTool,
  checkAvailabilityTool,
  getSettlementPlanTool,
  initiateBookingDraftTool
};
