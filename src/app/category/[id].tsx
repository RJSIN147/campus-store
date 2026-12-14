import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { categories } from '@/data/categories';
import { products, type Product } from '@/data/products';

export default function CategoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  // find returns the first matching Category, or undefined for an unknown id
  const category = categories.find((item) => item.id === id);

  // filter returns every product linked to this category (possibly none)
  const categoryProducts = products.filter((product) => product.categoryId === id);

  const handleAdd = (product: Product) => {
    Alert.alert('Cart coming soon', `${product.name} can't be added yet. The cart is coming soon!`);
  };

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
        <FlatList
          data={categoryProducts}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.header}>
              <View style={styles.banner}>
                <Image
                  source={{ uri: category.image }}
                  style={styles.bannerImage}
                  resizeMode="cover"
                  accessibilityLabel={`${category.name} category photo`}
                />
              </View>
              <Text style={styles.title}>{category.name}</Text>
              <Text style={styles.meta}>
                {categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'items'}{' '}
                available
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.productCell}>
              <ProductCard product={item} onAdd={handleAdd} />
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>📦</Text>
              <Text style={styles.emptyTitle}>Nothing on the shelf yet</Text>
              <Text style={styles.emptyText}>
                {category.name} has no products right now. Check back after the next restock.
              </Text>
            </View>
          }
        />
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
    paddingBottom: 32,
  },
  banner: {
    width: '100%',
    aspectRatio: 21 / 9,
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
  header: {
    marginBottom: 16,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  // Fixed half-width cells keep every card the same size, including a lone last card
  productCell: {
    width: '48.5%',
  },
  emptyBox: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8DFCC',
    borderStyle: 'dashed',
    paddingVertical: 32,
    paddingHorizontal: 24,
  },
  emptyEmoji: {
    fontSize: 36,
  },
  emptyTitle: {
    marginTop: 10,
    fontSize: 17,
    fontWeight: '700',
    color: '#1C2321',
  },
  emptyText: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: '#5B6360',
    textAlign: 'center',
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
