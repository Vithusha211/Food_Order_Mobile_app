import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../../theme';
import { socketService } from '../../services/socketService';

export function ConnectionStatus() {
  const connected = socketService.isConnected();

  return (
    <View style={[styles.container, connected ? styles.online : styles.offline]}>
      <Ionicons
        name={connected ? 'wifi' : 'wifi-outline'}
        size={12}
        color={connected ? colors.success : colors.textSecondary}
      />
      <Text style={[styles.text, connected ? styles.textOnline : styles.textOffline]}>
        {connected ? 'Live' : 'Offline'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  online: { backgroundColor: '#E8F5E9' },
  offline: { backgroundColor: colors.border },
  text: { ...typography.caption, fontWeight: '600' },
  textOnline: { color: colors.success },
  textOffline: { color: colors.textSecondary },
});
