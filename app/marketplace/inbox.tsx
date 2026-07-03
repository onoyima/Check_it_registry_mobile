import { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useAuth } from '../../src/contexts/AuthContext';
import { useToast } from '../../src/contexts/ToastContext';
import { Card, EmptyState, Badge } from '../../src/components';
import { useTheme } from '../../src/contexts/ThemeContext';
import { spacing, fontSize, borderRadius } from '../../src/constants/theme';

interface Conversation {
  listing_id: string;
  listing_title: string;
  other_user: string;
  last_message: string;
  last_message_at: string;
  unread: number;
}

interface Message {
  id: string;
  listing_id: string;
  sender_id: string;
  sender_name?: string;
  message: string;
  created_at: string;
}

export default function MarketplaceInboxScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);

  const fetchConversations = useCallback(async () => {
    try {
      const data = await api.get<Conversation[]>('/api/marketplace/inbox');
      setConversations(Array.isArray(data) ? data : []);
    } catch {} finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchConversations(); }, [fetchConversations]));

  const fetchMessages = async (listingId: string) => {
    try {
      const data = await api.get<Message[]>(`/api/marketplace/${listingId}/messages`);
      setMessages(Array.isArray(data) ? data : []);
    } catch (e: any) {
      showToast(e?.message || 'Failed to load messages', 'error');
    }
  };

  const openConversation = async (conv: Conversation) => {
    setSelectedConv(conv);
    await fetchMessages(conv.listing_id);
  };

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedConv) return;
    setSending(true);
    try {
      const msg = await api.post<Message>(`/api/marketplace/${selectedConv.listing_id}/messages`, { message: newMessage.trim() });
      setMessages((prev) => [...prev, msg]);
      setNewMessage('');
    } catch (e: any) {
      showToast(e?.message || 'Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50], justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
      </SafeAreaView>
    );
  }

  if (selectedConv) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
        <View style={{ backgroundColor: colors.primary[600], paddingHorizontal: spacing[6], paddingTop: 60, paddingBottom: spacing[4] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity onPress={() => { setSelectedConv(null); setMessages([]); }} style={{ marginRight: spacing[3] }}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: fontSize.lg, fontWeight: '700', color: '#fff' }} numberOfLines={1}>
                {selectedConv.listing_title}
              </Text>
              <Text style={{ fontSize: fontSize.xs, color: 'rgba(255,255,255,0.8)' }}>with {selectedConv.other_user}</Text>
            </View>
          </View>
        </View>

        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: spacing[4], paddingBottom: spacing[4] }}
          renderItem={({ item }) => {
            const isMine = item.sender_id === user?.id;
            return (
              <View style={{ alignItems: isMine ? 'flex-end' : 'flex-start', marginBottom: spacing[2] }}>
                <View style={{ maxWidth: '80%', backgroundColor: isMine ? colors.primary[600] : (isDark ? colors.gray[700] : '#fff'), borderRadius: borderRadius.xl, borderBottomRightRadius: isMine ? 4 : borderRadius.xl, borderBottomLeftRadius: isMine ? borderRadius.xl : 4, padding: spacing[3], borderWidth: isMine ? 0 : 1, borderColor: colors.gray[200] }}>
                  <Text style={{ fontSize: fontSize.base, color: isMine ? '#fff' : colors.gray[800] }}>{item.message}</Text>
                  <Text style={{ fontSize: fontSize.xs, color: isMine ? 'rgba(255,255,255,0.6)' : colors.gray[400], marginTop: spacing[1], textAlign: 'right' }}>
                    {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={<EmptyState icon="chatbubble-outline" title="No messages yet" message="Start a conversation about this listing" />}
        />

        <View style={{ flexDirection: 'row', alignItems: 'center', padding: spacing[4], borderTopWidth: 1, borderTopColor: colors.gray[200], backgroundColor: isDark ? colors.gray[800] : '#fff', gap: spacing[2] }}>
          <TextInput
            style={{ flex: 1, borderWidth: 1, borderColor: colors.gray[300], borderRadius: borderRadius.full, paddingHorizontal: spacing[4], paddingVertical: spacing[2], fontSize: fontSize.base, color: colors.gray[900], maxHeight: 80 }}
            placeholder="Type a message..." placeholderTextColor={colors.gray[400]}
            value={newMessage} onChangeText={setNewMessage}
            multiline
          />
          <TouchableOpacity
            onPress={handleSend}
            disabled={sending || !newMessage.trim()}
            style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: sending || !newMessage.trim() ? colors.gray[300] : colors.primary[600], justifyContent: 'center', alignItems: 'center' }}
          >
            {sending ? <ActivityIndicator color="#fff" size="small" /> : <Ionicons name="send" size={20} color="#fff" />}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ backgroundColor: colors.primary[600], paddingHorizontal: spacing[6], paddingTop: 60, paddingBottom: spacing[6] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing[3] }}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff', flex: 1 }}>Messages</Text>
        </View>
      </View>

      {conversations.length === 0 ? (
        <EmptyState icon="chatbubble-ellipses-outline" title="No conversations yet" message="Messages about your listings will appear here" />
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.listing_id}
          contentContainerStyle={{ padding: spacing[4] }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchConversations(); }} tintColor={colors.primary[600]} />}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => openConversation(item)}>
              <Card style={{ marginBottom: spacing[2] }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
                  <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primary[100], justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name="chatbubble" size={22} color={colors.primary[600]} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: colors.gray[900], flex: 1 }} numberOfLines={1}>
                        {item.listing_title}
                      </Text>
                      {item.unread > 0 && (
                        <View style={{ backgroundColor: colors.primary[600], borderRadius: 10, minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 }}>
                          <Text style={{ color: '#fff', fontSize: fontSize.xs, fontWeight: '700' }}>{item.unread}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={{ fontSize: fontSize.xs, color: colors.gray[500], marginTop: 2 }} numberOfLines={1}>
                      {item.other_user}: {item.last_message}
                    </Text>
                    <Text style={{ fontSize: fontSize.xs, color: colors.gray[400], marginTop: 1 }}>
                      {new Date(item.last_message_at).toLocaleDateString()}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.gray[400]} />
                </View>
              </Card>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}
