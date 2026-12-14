import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { categories } from '@/data/categories';

export default function CategoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  // find returns the first matching Category, or undefined for an unknown id
  const category = categories.find((item) => item.id === id);

  const goHome = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <View style={styles.content}>
          <View style={styles.banner}>
            <Image
              source={{ uri: category.image }}
              style={styles.bannerImage}
              resizeMode="cover"
              accessibilityLabel={`${category.name} category photo`}
            />
          </View>
          <Text style={styles.title}>{category.name}</Text>
          <Text style={styles.meta}>Category ID: {category.id}</Text>

          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderTitle}>Products coming next</Text>
            <Text style={styles.placeholderText}>
              {category.name} items will be listed here in the next milestone.
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.centered}>
          <Text style={styles.notFoundEmoji}>🧭</Text>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.notFoundText}>
            We could not find a category with ID “{id ?? ''}”.
          </Text>
          <Pressable
            style={styles.button}
            onPress={goHome}
            accessibilityRole="button"
            accessibilityLabel="Back to Home">
            <Text style={styles.buttonText}>Back to Home</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8EC',
  },
  content: {
    padding: 20,
  },
  banner: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#EFE6D2',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  title: {
    marginTop: 18,
    fontSize: 26,
    fontWeight: '700',
    color: '#1C2321',
  },
  meta: {
    marginTop: 4,
    fontSize: 13,
    color: '#5B6360',
  },
  placeholderCard: {
    marginTop: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8DFCC',
    padding: 16,
  },
  placeholderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F4E46',
  },
  placeholderText: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: '#5B6360',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  notFoundEmoji: {
    fontSize: 44,
  },
  notFoundTitle: {
    marginTop: 12,
    fontSize: 22,
    fontWeight: '700',
    color: '#1C2321',
  },
  notFoundText: {
    marginTop: 8,
    fontSize: 14,
    color: '#5B6360',
    textAlign: 'center',
  },
  button: {
    marginTop: 20,
    backgroundColor: '#1F4E46',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
