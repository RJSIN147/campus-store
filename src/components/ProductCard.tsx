import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

// 60 → "60", 59.5 → "59.50"
function formatPrice(price: number) {
  return Number.isInteger(price) ? String(price) : price.toFixed(2);
}

export default function ProductCard({ product, onAdd }: ProductCardProps) {
  // External image hosts can fail; show a readable fallback instead of a blank box
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.imageFrame}>
        {imageFailed ? (
          <View style={styles.imageFallback}>
            <Text style={styles.fallbackEmoji}>🛍️</Text>
            <Text style={styles.fallbackText}>Image unavailable</Text>
          </View>
        ) : (
          <Image
            source={{ uri: product.image }}
            style={styles.image}
            resizeMode="cover"
            accessibilityLabel={product.name}
            onError={() => setImageFailed(true)}
          />
        )}
      </View>

      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.quantity}>{product.quantity}</Text>

        <View style={styles.footer}>
          <Text style={styles.price}>₹{formatPrice(product.price)}</Text>
          <Pressable
            style={({ pressed }) => [styles.addButton, pressed && styles.addPressed]}
            onPress={() => onAdd(product)}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name}`}>
            <Text style={styles.addText}>ADD</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8DFCC',
    overflow: 'hidden',
  },
  imageFrame: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#EFE6D2',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackEmoji: {
    fontSize: 28,
  },
  fallbackText: {
    marginTop: 4,
    fontSize: 12,
    color: '#5B6360',
  },
  body: {
    flex: 1,
    padding: 12,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 19,
    color: '#1C2321',
    minHeight: 38, // keeps cards aligned when a name fits on one line
  },
  quantity: {
    marginTop: 4,
    fontSize: 12,
    color: '#5B6360',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C2321',
  },
  addButton: {
    borderWidth: 1.5,
    borderColor: '#1F4E46',
    backgroundColor: '#EAF3F1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  addPressed: {
    opacity: 0.7,
  },
  addText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1F4E46',
  },
});
