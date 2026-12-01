import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  FlatList, KeyboardAvoidingView, Platform, ActivityIndicator,
  Image, Alert, ScrollView
} from 'react-native';
import { sendChatMessage, getAiAgentStatus, confirmAiBooking } from '../../api/ai';

const INITIAL_SUGGESTIONS = [
  'Find student PG help in Koramangala for Saturday',
  'Plan my tech worker relocation to Whitefield',
  'Is Kavitha Rao available on Saturday morning?',
  'Help me avoid Bengaluru rental broker scams'
];

export default function AiAssistantScreen({ navigation }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Namaskara! 👋 I am your **Bengaluru AI Newcomer Assistant**.\n\nI can help you navigate the city safely, avoid broker scams, generate a personalized settlement plan, and match you with identity-verified local residents.\n\nWhat are you looking for help with?',
      suggestedQuestions: INITIAL_SUGGESTIONS
    }
  ]);

  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [agentStatus, setAgentStatus] = useState(null);
  const [confirmingBookingId, setConfirmingBookingId] = useState(null);

  const flatListRef = useRef(null);

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    try {
      const res = await getAiAgentStatus();
      if (res.success) {
        setAgentStatus(res);
      }
    } catch (err) {
      console.warn('AI status load notice:', err.message);
    }
  };

  const handleSend = async (textToSend) => {
    const query = (textToSend || inputText).trim();
    if (!query || loading) return;

    setInputText('');

    // Append user message
    const userMsg = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: query
    };

    const newThread = [...messages, userMsg];
    setMessages(newThread);
    setLoading(true);

    try {
      // Build conversation history for context
      const history = newThread
        .filter(m => m.id !== 'welcome')
        .map(m => ({ role: m.role, content: m.content }));

      const response = await sendChatMessage(query, history.slice(-6));

      if (response.success) {
        const assistantMsg = {
          id: `assistant_${Date.now()}`,
          role: 'assistant',
          content: response.message,
          toolCalls: response.toolCalls || [],
          data: response.data || {},
          suggestedQuestions: response.suggestedQuestions || []
        };
        setMessages(prev => [...prev, assistantMsg]);
      } else {
        throw new Error(response.message || 'Failed to get answer from assistant.');
      }
    } catch (err) {
      const errorMsg = {
        id: `err_${Date.now()}`,
        role: 'assistant',
        content: `⚠️ Sorry, I encountered an issue: ${err.message}. Please try again.`
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  };

  const handleConfirmDraftBooking = async (draft) => {
    try {
      setConfirmingBookingId(draft.expert_id);
      const res = await confirmAiBooking({
        expert_id: draft.expert_id,
        service_id: draft.service_id,
        booking_date: draft.booking_date,
        time_slot: draft.time_slot,
        notes: draft.notes || 'Confirmed via AI Assistant'
      });

      if (res.success) {
        Alert.alert(
          '🎉 Booking Confirmed!',
          `Your request has been sent to ${draft.expert_name}. Total amount: ₹${draft.amount}. You can view the status in My Bookings.`,
          [
            { text: 'View My Bookings', onPress: () => navigation.navigate('MyBookings') },
            { text: 'OK' }
          ]
        );

        // Add confirmation message to chat
        setMessages(prev => [
          ...prev,
          {
            id: `sys_${Date.now()}`,
            role: 'assistant',
            content: `✅ **Booking #${res.booking.booking_id} Placed Successfully!**\n\nYour session with **${draft.expert_name}** for *${draft.service_name}* on **${draft.booking_date} (${draft.time_slot})** has been requested.\n\nYou can track and manage this request in the **My Bookings** tab.`
          }
        ]);
      } else {
        throw new Error(res.message || 'Booking confirmation failed.');
      }
    } catch (err) {
      Alert.alert('Booking Notice', err.message || 'Please log in to confirm your booking.');
    } finally {
      setConfirmingBookingId(null);
    }
  };

  const renderMessageItem = ({ item }) => {
    const isUser = item.role === 'user';

    return (
      <View style={[styles.messageRow, isUser ? styles.userRow : styles.assistantRow]}>
        {!isUser && (
          <View style={styles.assistantAvatarBadge}>
            <Text style={{ fontSize: 16 }}>🤖</Text>
          </View>
        )}

        <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
          <Text style={[styles.messageText, isUser ? styles.userText : styles.assistantText]}>
            {item.content}
          </Text>

          {/* Render Tool Calls Badge if available */}
          {item.toolCalls && item.toolCalls.length > 0 && (
            <View style={styles.toolTraceContainer}>
              <Text style={styles.toolTraceLabel}>⚡ Tools Executed on Real DB:</Text>
              {item.toolCalls.map((t, idx) => (
                <View key={idx} style={styles.toolChip}>
                  <Text style={styles.toolChipText}>⚙️ {t.name}()</Text>
                </View>
              ))}
            </View>
          )}

          {/* Render Embedded Expert Recommendation Cards */}
          {item.data && item.data.experts && item.data.experts.length > 0 && (
            <View style={styles.cardsContainer}>
              <Text style={styles.sectionHeading}>🌟 Matched Local Experts:</Text>
              {item.data.experts.map(exp => (
                <View key={exp.expert_id} style={styles.expertCard}>
                  <View style={styles.expertHeader}>
                    <Image
                      source={{ uri: exp.photo_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200' }}
                      style={styles.expertImg}
                    />
                    <View style={styles.expertDetails}>
                      <View style={styles.nameRow}>
                        <Text style={styles.expertName}>{exp.name}</Text>
                        <View style={styles.scorePill}>
                          <Text style={styles.scorePillText}>{(exp.score * 100).toFixed(0)}% Match</Text>
                        </View>
                      </View>
                      <Text style={styles.expertOccupation}>{exp.occupation}</Text>
                      <Text style={styles.expertMeta}>{exp.years_in_city} yrs resident • ⭐ {exp.smoothed_rating} ({exp.rating_count} reviews)</Text>
                    </View>
                  </View>

                  {/* Reason Chips */}
                  {exp.reason_chips && exp.reason_chips.length > 0 && (
                    <View style={styles.chipsRow}>
                      {exp.reason_chips.map((chip, cIdx) => (
                        <View key={cIdx} style={styles.reasonBadge}>
                          <Text style={styles.reasonBadgeText}>✓ {chip}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Card Actions */}
                  <View style={styles.cardActionsRow}>
                    <Text style={styles.cardPriceText}>From ₹{exp.starting_price}</Text>
                    <View style={styles.actionButtons}>
                      <TouchableOpacity
                        style={styles.outlineBtn}
                        onPress={() => navigation.navigate('SearchTab', {
                          screen: 'ExpertProfile',
                          params: { expertId: exp.expert_id }
                        })}
                      >
                        <Text style={styles.outlineBtnText}>View Profile</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.primaryBtn}
                        onPress={() => navigation.navigate('SearchTab', {
                          screen: 'Book',
                          params: { expertId: exp.expert_id, serviceId: exp.services && exp.services[0] ? exp.services[0].service_id : 1 }
                        })}
                      >
                        <Text style={styles.primaryBtnText}>Book Expert</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Render Settlement Plan Card */}
          {item.data && item.data.settlementPlan && (
            <View style={styles.settlementContainer}>
              <Text style={styles.planTitle}>🗺️ {item.data.settlementPlan.title}</Text>
              {item.data.settlementPlan.phases.map((ph, pIdx) => (
                <View key={pIdx} style={styles.phaseCard}>
                  <Text style={styles.phaseHeader}>Phase {ph.phase}: {ph.title}</Text>
                  <Text style={styles.phaseGoal}>{ph.goal}</Text>
                  <View style={styles.checklist}>
                    {ph.checklist.map((c, cIdx) => (
                      <Text key={cIdx} style={styles.checkItem}>• {c}</Text>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Render Draft Booking Confirmation Card */}
          {item.data && item.data.bookingDraft && (
            <View style={styles.draftBookingCard}>
              <View style={styles.draftBadge}>
                <Text style={styles.draftBadgeText}>⚠️ Action Required: Confirmation</Text>
              </View>
              <Text style={styles.draftTitle}>Booking Summary Review</Text>
              <Text style={styles.draftDetail}>• **Expert**: {item.data.bookingDraft.expert_name}</Text>
              <Text style={styles.draftDetail}>• **Service**: {item.data.bookingDraft.service_name}</Text>
              <Text style={styles.draftDetail}>• **Date**: {item.data.bookingDraft.booking_date} ({item.data.bookingDraft.time_slot})</Text>
              <Text style={styles.draftDetail}>• **Total Price**: ₹{item.data.bookingDraft.amount} ({item.data.bookingDraft.unit})</Text>
              <Text style={styles.draftDetail}>• **Platform Commission**: ₹{item.data.bookingDraft.commission} (20%)</Text>

              <TouchableOpacity
                style={styles.confirmBtn}
                disabled={confirmingBookingId === item.data.bookingDraft.expert_id}
                onPress={() => handleConfirmDraftBooking(item.data.bookingDraft)}
              >
                {confirmingBookingId === item.data.bookingDraft.expert_id ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.confirmBtnText}>Confirm & Request Booking</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Render Suggested Questions */}
          {item.suggestedQuestions && item.suggestedQuestions.length > 0 && (
            <View style={styles.suggestionsContainer}>
              <Text style={styles.suggestionsTitle}>💡 Suggested follow-ups:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestionsScroll}>
                {item.suggestedQuestions.map((sug, sIdx) => (
                  <TouchableOpacity
                    key={sIdx}
                    style={styles.suggestionChip}
                    onPress={() => handleSend(sug)}
                  >
                    <Text style={styles.suggestionChipText}>{sug}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Top Status Bar */}
      <View style={styles.statusBar}>
        <View style={styles.statusLeft}>
          <View style={styles.onlineDot} />
          <Text style={styles.statusTitle}>Bengaluru Settlement AI</Text>
        </View>
        <Text style={styles.statusModel}>
          {agentStatus ? (agentStatus.has_api_key ? 'Gemini 2.0 Flash' : 'Local Tool Engine') : 'Connecting...'}
        </Text>
      </View>

      {/* Messages Feed */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={renderMessageItem}
        contentContainerStyle={styles.listContent}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />

      {/* Loading Indicator */}
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#2563EB" />
          <Text style={styles.loadingText}>Analyzing database & evaluating verified experts...</Text>
        </View>
      )}

      {/* Input Field */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Ask anything about settling in Bengaluru..."
          placeholderTextColor="#94A3B8"
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendButton, (!inputText.trim() || loading) && styles.sendButtonDisabled]}
          onPress={() => handleSend()}
          disabled={!inputText.trim() || loading}
        >
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC'
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0'
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981'
  },
  statusTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A'
  },
  statusModel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500'
  },
  listContent: {
    padding: 16,
    paddingBottom: 24
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-start'
  },
  userRow: {
    justifyContent: 'flex-end'
  },
  assistantRow: {
    justifyContent: 'flex-start'
  },
  assistantAvatarBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#C7D2FE'
  },
  bubble: {
    maxWidth: '85%',
    padding: 14,
    borderRadius: 18
  },
  userBubble: {
    backgroundColor: '#2563EB',
    borderBottomRightRadius: 4
  },
  assistantBubble: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20
  },
  userText: {
    color: '#FFFFFF'
  },
  assistantText: {
    color: '#1E293B'
  },
  toolTraceContainer: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9'
  },
  toolTraceLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 4
  },
  toolChip: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignSelf: 'flex-start',
    marginBottom: 4
  },
  toolChipText: {
    fontSize: 11,
    color: '#475569',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace'
  },
  cardsContainer: {
    marginTop: 12
  },
  sectionHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8
  },
  expertCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    marginBottom: 10
  },
  expertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  expertImg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#CBD5E1'
  },
  expertDetails: {
    flex: 1
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  expertName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A'
  },
  scorePill: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6
  },
  scorePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1E40AF'
  },
  expertOccupation: {
    fontSize: 12,
    color: '#475569',
    marginTop: 1
  },
  expertMeta: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 8
  },
  reasonBadge: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#DCFCE7'
  },
  reasonBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#166534'
  },
  cardActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0'
  },
  cardPriceText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A'
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8
  },
  outlineBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF'
  },
  outlineBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155'
  },
  primaryBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#2563EB'
  },
  primaryBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF'
  },
  settlementContainer: {
    marginTop: 12,
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    padding: 12
  },
  planTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#166534',
    marginBottom: 8
  },
  phaseCard: {
    marginBottom: 8,
    backgroundColor: '#FFFFFF',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DCFCE7'
  },
  phaseHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A'
  },
  phaseGoal: {
    fontSize: 11,
    color: '#475569',
    marginTop: 2
  },
  checklist: {
    marginTop: 4
  },
  checkItem: {
    fontSize: 11,
    color: '#334155',
    lineHeight: 16
  },
  draftBookingCard: {
    marginTop: 12,
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
    padding: 12
  },
  draftBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 6
  },
  draftBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309'
  },
  draftTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#92400E',
    marginBottom: 4
  },
  draftDetail: {
    fontSize: 12,
    color: '#451A03',
    lineHeight: 18
  },
  confirmBtn: {
    marginTop: 10,
    backgroundColor: '#D97706',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center'
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700'
  },
  suggestionsContainer: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9'
  },
  suggestionsTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 6
  },
  suggestionsScroll: {
    flexDirection: 'row'
  },
  suggestionChip: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE'
  },
  suggestionChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1D4ED8'
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8
  },
  loadingText: {
    fontSize: 12,
    color: '#64748B',
    fontStyle: 'italic'
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 10,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    gap: 8
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 14,
    color: '#0F172A'
  },
  sendButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center'
  },
  sendButtonDisabled: {
    backgroundColor: '#94A3B8'
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600'
  }
});
