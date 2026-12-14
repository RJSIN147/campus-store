import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

type StatusViewProps = {
  title: string;
  message?: string;
  emoji?: string;
  loading?: boolean;
  tone?: 'neutral' | 'error';
  actionLabel?: string;
  onAction?: () => void;
};

// Shared loading / error / empty / not-found message block.
export default function StatusView({
  title,
  message,
  emoji,
  loading = false,
  tone = 'neutral',
  actionLabel,
  onAction,
}: StatusViewProps) {
  return (
    <View
      style={[styles.box, tone === 'error' && styles.errorBox]}
      accessibilityRole={tone === 'error' ? 'alert' : undefined}>
      {loading ? (
        <ActivityIndicator size="large" color="#1F4E46" />
      ) : (
        emoji && <Text style={styles.emoji}>{emoji}</Text>
      )}
      <Text style={[styles.title, tone === 'error' && styles.errorTitle]}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}>
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8DFCC',
    paddingVertical: 28,
    paddingHorizontal: 24,
  },
  errorBox: {
    backgroundColor: '#FDF0EC',
    borderColor: '#F2C4B6',
  },
  emoji: {
    fontSize: 36,
  },
  title: {
    marginTop: 10,
    fontSize: 17,
    fontWeight: '700',
    color: '#1C2321',
    textAlign: 'center',
  },
  errorTitle: {
    color: '#9A3412',
  },
  message: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: '#5B6360',
    textAlign: 'center',
  },
  button: {
    marginTop: 16,
    backgroundColor: '#1F4E46',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  pressed: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
