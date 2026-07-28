import { useState, useCallback, useRef, useEffect } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../../src/api/client';
import { useAuth } from '../../../src/contexts/AuthContext';
import { useTheme } from '../../../src/contexts/ThemeContext';
import { spacing, fontSize, borderRadius } from '../../../src/constants/theme';
import { EmptyState } from '../../../src/components/EmptyState';

interface Message {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

interface Listing {
  id: string;
  title: string;
  price: number;
  currency: string;
  images: string[];
  seller_name: string;
  seller_verified: boolean;
}

export default function MarketplaceThreadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuth();
  const flatListRef = useRef<FlatList>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [listing, setListing] = useState<Listing | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const fetchData = async () => {
    try {
      const [msgRes, listRes] = await Promise.all([
        api.get<Message[]>(`/api/marketplace/${id}/messages`),
        api.get<Listing>(`/api/marketplace/${id}`),
      ]);
      setMessages(msgRes || []);
      setListing(listRes);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [id]));

  const handleSend = async () => {
    if (!input.trim() || sending) return;
    const content = input.trim();
    setInput('');
    setSending(true);
    try {
      const newMsg = await api.post<Message>(`/api/marketplace/${id}/messages`, { content });
      setMessages(prev => [...prev, newMsg]);
    } catch {
      setInput(content);
    } finally {
      setSending(false);
    }
  };

  const groupByDate = (msgs: Message[]) => {
    const groups: { date: string; data: Message[] }[] = [];
    let current = '';
    msgs.forEach(m => {
      const d = new Date(m.created_at).toLocaleDateString();
      if (d !== current) {
        current = d;
        groups.push({ date: d, data: [] });
      }
      groups[groups.length - 1].data.push(m);
    });
    return groups;
  };

  const dateLabel = (d: string) => {
    const today = new Date().toLocaleDateString();
    const yesterday = new Date(Date.now() - 86400000).toLocaleDateString();
    if (d === today) return 'Today';
    if (d === yesterday) return 'Yesterday';
    return d;
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.gray[50] }}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
      </View>
    );
  }

  const groups = groupByDate(messages);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.gray[50] }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      <View style={{
        flexDirection: 'row', alignItems: 'center', padding: spacing.md,
        backgroundColor: colors.primary[600], paddingTop: spacing.lg,
      }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing.sm }}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: spacing.sm }}>
          <Ionicons name="person" size={18} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: '#fff' }} numberOfLines={1}>
            {listing?.seller_name || 'Seller'}
          </Text>
          {listing?.seller_verified && (
            <Text style={{ fontSize: fontSize.xs, color: colors.primary[100] }}>Verified</Text>
          )}
        </View>
      </View>

      {listing && (
        <TouchableOpacity
          onPress={() => router.push(`/marketplace/${id}`)}
          style={{
            flexDirection: 'row', alignItems: 'center', padding: spacing.sm,
            backgroundColor: colors.gray[100], borderBottomWidth: 1, borderBottomColor: colors.gray[200],
          }}
        >
          <View style={{
            width: 40, height: 40, borderRadius: borderRadius.md,
            backgroundColor: colors.gray[200], justifyContent: 'center', alignItems: 'center', marginRight: spacing.sm,
          }}>
            <Ionicons name="phone-portrait-outline" size={18} color={colors.gray[500]} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[900] }} numberOfLines={1}>
              {listing.title}
            </Text>
            <Text style={{ fontSize: fontSize.xs, color: colors.primary[600] }}>
              {listing.currency} {listing.price?.toLocaleString()}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.gray[400]} />
        </TouchableOpacity>
      )}

      <FlatList
        ref={flatListRef}
        data={groups}
        keyExtractor={(_, i) => i.toString()}
        renderItem={({ item: group }) => (
          <View>
            <View style={{ alignItems: 'center', paddingVertical: spacing.md }}>
              <Text style={{ fontSize: fontSize.xs, color: colors.gray[400], backgroundColor: colors.gray[100], paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 }}>
                {dateLabel(group.date)}
              </Text>
            </View>
            {group.data.map((msg: Message, idx: number) => {
              const isMine = msg.sender_id === user?.id;
              const showAvatar = !isMine && (idx === group.data.length - 1 || group.data[idx + 1]?.sender_id === msg.sender_id);
              return (
                <View key={msg.id} style={{
                  flexDirection: 'row', paddingHorizontal: spacing.lg,
                  marginBottom: 2, justifyContent: isMine ? 'flex-end' : 'flex-start',
                  paddingLeft: isMine ? spacing['3xl'] : spacing.lg,
                  paddingRight: isMine ? spacing.lg : spacing['3xl'],
                }}>
                  {!isMine && (
                    <View style={{ width: 28, justifyContent: 'flex-end', marginRight: spacing.xs }}>
                      {showAvatar && (
                        <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: colors.gray[200], justifyContent: 'center', alignItems: 'center' }}>
                          <Ionicons name="person" size={14} color={colors.gray[500]} />
                        </View>
                      )}
                    </View>
                  )}
                  <View style={{
                    maxWidth: '75%',
                    backgroundColor: isMine ? colors.primary[600] : colors.white,
                    borderRadius: borderRadius.lg,
                    borderBottomRightRadius: isMine ? 4 : borderRadius.lg,
                    borderBottomLeftRadius: isMine ? borderRadius.lg : 4,
                    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
                    elevation: 1,
                  }}>
                    <Text style={{ fontSize: fontSize.base, color: isMine ? '#fff' : colors.gray[900] }}>
                      {msg.content}
                    </Text>
                    <Text style={{
                      fontSize: fontSize.xs, color: isMine ? 'rgba(255,255,255,0.7)' : colors.gray[400],
                      textAlign: 'right', marginTop: 2,
                    }}>
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
        ListEmptyComponent={
          <EmptyState icon="chatbubbles-outline" title="Start a conversation" message="Send a message to the seller" />
        }
        contentContainerStyle={{ paddingVertical: spacing.md }}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
      />

      <View style={{
        flexDirection: 'row', alignItems: 'flex-end', padding: spacing.md,
        backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.gray[200],
      }}>
        <TextInput
          style={{
            flex: 1, minHeight: 40, maxHeight: 100,
            borderWidth: 1, borderColor: colors.gray[300],
            borderRadius: borderRadius.xl, paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm, fontSize: fontSize.base,
            color: colors.gray[900], marginRight: spacing.sm,
          }}
          value={input}
          onChangeText={setInput}
          placeholder="Type a message..."
          placeholderTextColor={colors.gray[400]}
          multiline
        />
        <TouchableOpacity
          onPress={handleSend}
          disabled={!input.trim() || sending}
          style={{
            width: 40, height: 40, borderRadius: 20,
            backgroundColor: input.trim() ? colors.primary[600] : colors.gray[200],
            justifyContent: 'center', alignItems: 'center',
          }}
        >
          {sending ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Ionicons name="send" size={18} color={input.trim() ? '#fff' : colors.gray[400]} />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
