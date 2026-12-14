import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import StatusView from '@/components/StatusView';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';
import { supabase, SUPABASE_CONFIG_ERROR } from '../../../utils/supabase';

// Rows as the Data API returns them (bigint ids are numbers, numeric price may be a string)
type CategoryRow = { id: number | string; name: string; image: string };
type ProductRow = {
  id: number | string;
  name: string;
  image: string;
  category_id: number | string;
  quantity: string;
  price: number | string;
};

type ScreenStatus = 'loading' | 'error' | 'not-found' | 'ready';

// One FlatList cell: a real product, or null for the layout-only filler cell
type GridCell = { key: string; product: Product | null };

export default function CategoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const routeId = String(id ?? '').trim();

  const [status, setStatus] = useState<ScreenStatus>('loading');
  const [error, setError] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [categoryProducts, setCategoryProducts] = useState<Product[]>([]);
  const [reloadCount, setReloadCount] = useState(0);

  // Re-runs whenever the route id changes (or Try again is pressed)
  useEffect(() => {
    let active = true; // false after cleanup → ignore late responses from an old id

    async function loadCategory() {
      // Reset everything from the previous category first
      setStatus('loading');
      setError('');
      setCategory(null);
      setCategoryProducts([]);

      if (!supabase) {
        setError(SUPABASE_CONFIG_ERROR);
        setStatus('error');
        return;
      }

      // Database ids are positive integers; anything else cannot exist
      if (!/^\d+$/.test(routeId)) {
        setStatus('not-found');
        return;
      }

      try {
        // Two independent requests, sent at the same time
        const [categoryResult, productResult] = await Promise.all([
          supabase.from('category').select('id,name,image').eq('id', routeId).maybeSingle(),
          supabase
            .from('products')
            .select('id,name,image,category_id,quantity,price')
            .eq('category_id', routeId)
            .order('id', { ascending: true }),
        ]);

        if (!active) return;

        if (categoryResult.error) {
          setError(categoryResult.error.message);
          setStatus('error');
          return;
        }

        // maybeSingle gives null (not an error) when no row matches
        if (!categoryResult.data) {
          setStatus('not-found');
          return;
        }

        if (productResult.error) {
          setError(productResult.error.message);
          setStatus('error');
          return;
        }

        const categoryRow = categoryResult.data as CategoryRow;
        const productRows = (productResult.data ?? []) as ProductRow[];

        setCategory({
          id: String(categoryRow.id),
          name: categoryRow.name,
          image: categoryRow.image,
        });
        setCategoryProducts(
          productRows.map((row) => ({
            id: String(row.id),
            name: row.name,
            image: row.image,
            category_id: String(row.category_id),
            quantity: row.quantity,
            price: Number(row.price),
          })),
        );
        setStatus('ready');
      } catch (caught) {
        if (!active) return;
        setError(caught instanceof Error ? caught.message : 'Could not reach the catalogue.');
        setStatus('error');
      }
    }

    loadCategory();

    return () => {
      active = false;
    };
  }, [routeId, reloadCount]);

  const handleAdd = (product: Product) => {
    Alert.alert('Cart coming soon', `${product.name} can't be added yet. The cart is coming soon!`);
  };

  const retry = () => {
    setReloadCount((count) => count + 1);
  };

  const goHome = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  // Layout-only filler: an odd count gets one invisible cell so the last real
  // card keeps the same width. It is never a product and never counted.
  const gridCells: GridCell[] = categoryProducts.map((product) => ({
    key: `product-${product.id}`,
    product,
  }));
  if (gridCells.length % 2 !== 0) {
    gridCells.push({ key: 'layout-filler', product: null });
  }

  const title =
    category?.name ?? (status === 'not-found' ? 'Not found' : status === 'loading' ? '' : 'Category');

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title }} />

      {status === 'loading' && (
        <View style={styles.centered}>
          <StatusView loading title="Loading products…" />
        </View>
      )}

      {status === 'error' && (
        <View style={styles.centered}>
          <StatusView
            tone="error"
            emoji="⚠️"
            title="Couldn't load this category"
            message={error}
            actionLabel="Try again"
            onAction={retry}
          />
        </View>
      )}

      {status === 'not-found' && (
        <View style={styles.centered}>
          <StatusView
            emoji="🧭"
            title="Category not found"
            message={`We could not find a category with ID “${routeId}”.`}
            actionLabel="Back to Home"
            onAction={goHome}
          />
        </View>
      )}

      {status === 'ready' && category && (
        <FlatList
          data={gridCells}
          keyExtractor={(item) => item.key}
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
              <Text style={styles.heading}>{category.name}</Text>
              <Text style={styles.meta}>
                {categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'items'}{' '}
                available
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View
              style={styles.cell}
              importantForAccessibility={item.product ? 'auto' : 'no-hide-descendants'}>
              {item.product ? <ProductCard product={item.product} onAdd={handleAdd} /> : null}
            </View>
          )}
          ListEmptyComponent={
            <StatusView
              emoji="📦"
              title="Nothing on the shelf yet"
              message={`${category.name} has no products right now. Check back after the next restock.`}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8EC',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 16,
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
  heading: {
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
  row: {
    gap: 12,
    marginBottom: 12,
  },
  // Every cell (real or filler) takes an equal share of the row
  cell: {
    flex: 1,
    minWidth: 0,
  },
});
