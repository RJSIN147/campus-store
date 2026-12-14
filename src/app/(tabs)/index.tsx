import { useEffect, useState } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import StatusView from '@/components/StatusView';
import type { Category } from '@/types/category';
import { supabase, SUPABASE_CONFIG_ERROR } from '../../../utils/supabase';

// Shape of a row returned by .select('id,name,image'); id is a bigint number in the database
type CategoryRow = {
  id: number | string;
  name: string;
  image: string;
};

export default function HomeScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadCount, setReloadCount] = useState(0);

  // Fetch categories once per mount (and again only when "Try again" bumps reloadCount)
  useEffect(() => {
    let active = true; // becomes false in cleanup so a late response is ignored

    async function loadCategories() {
      setLoading(true);
      setError('');

      if (!supabase) {
        setCategoryList([]);
        setError(SUPABASE_CONFIG_ERROR);
        setLoading(false);
        return;
      }

      try {
        const { data, error: requestError } = await supabase
          .from('category')
          .select('id,name,image')
          .order('id', { ascending: true });

        if (!active) return;

        if (requestError) {
          setCategoryList([]);
          setError(requestError.message);
        } else {
          const rows = (data ?? []) as CategoryRow[];
          setCategoryList(
            rows.map((row) => ({
              id: String(row.id), // normalize numeric DB id for route params
              name: row.name,
              image: row.image,
            })),
          );
        }
      } catch (caught) {
        if (!active) return;
        setCategoryList([]);
        setError(caught instanceof Error ? caught.message : 'Could not reach the catalogue.');
      }

      setLoading(false);
    }

    loadCategories();

    return () => {
      active = false;
    };
  }, [reloadCount]);

  const retry = () => {
    setReloadCount((count) => count + 1);
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  const handleCategoryPress = (category: Category) => {
    router.push({
      pathname: '/category/[id]',
      params: { id: category.id },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* HEADER: brand, tagline and pick-up location */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View style={styles.brandBlock}>
            <Text style={styles.brand}>CAMPUSSTORE</Text>
            <Text style={styles.tagline}>Ready for your next class</Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeEmoji}>🎒</Text>
          </View>
        </View>

        <View style={styles.locationRow}>
          <Text style={styles.locationIcon}>📍</Text>
          <View style={styles.locationDetails}>
            <Text style={styles.locationLabel}>Pick up at</Text>
            <Text style={styles.locationText}>Student Centre, North Campus</Text>
          </View>
          <View style={styles.hoursPill}>
            <Text style={styles.hoursText}>Open till 10 PM</Text>
          </View>
        </View>
      </View>

      {/* SEARCH (controlled; preview only, no filtering yet) */}
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search notebooks, snacks, bottles..."
            placeholderTextColor="#8A8F98"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            onSubmitEditing={() => Keyboard.dismiss()}
            accessibilityLabel="Search campus essentials"
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={clearSearch}
              style={styles.clearButton}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Clear search">
              <Text style={styles.clearText}>✕</Text>
            </Pressable>
          )}
        </View>
        {searchQuery.trim().length > 0 && (
          <Text style={styles.searchPreview}>Searching for: {searchQuery.trim()}</Text>
        )}
      </View>

      {/* SCROLLABLE CONTENT */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionIntro}>
            Everything you need between lectures: stationery for notes, snacks for late-night
            study, gear for the lab, bottles for the long day and essentials for your hostel room.
          </Text>

          {loading ? (
            <View style={styles.statusArea}>
              <StatusView loading title="Loading categories…" />
            </View>
          ) : error ? (
            <View style={styles.statusArea}>
              <StatusView
                tone="error"
                emoji="⚠️"
                title="Couldn't load categories"
                message={error}
                actionLabel="Try again"
                onAction={retry}
              />
            </View>
          ) : categoryList.length === 0 ? (
            <View style={styles.statusArea}>
              <StatusView
                emoji="🗂️"
                title="No categories yet"
                message="The campus store hasn't published any categories. Check back soon."
                actionLabel="Refresh"
                onAction={retry}
              />
            </View>
          ) : (
            <View style={styles.categoryGrid}>
              {categoryList.map((category) => (
                <View key={category.id} style={styles.categoryCell}>
                  <CategoryCard category={category} onPress={handleCategoryPress} />
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>Exam week tip</Text>
          <Text style={styles.noticeText}>
            Stock up on pens and highlighters early. The store gets busy before morning papers.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8EC',
  },
  header: {
    backgroundColor: '#1F4E46',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 22,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandBlock: {
    flex: 1,
  },
  brand: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 2,
    color: '#F4C95D',
  },
  tagline: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 4,
  },
  badge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFF8EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  badgeEmoji: {
    fontSize: 24,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
  },
  locationIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  locationDetails: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 12,
    color: '#B9D3CD',
  },
  locationText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 2,
  },
  hoursPill: {
    backgroundColor: '#2C6B60',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginLeft: 8,
  },
  hoursText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  searchSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 4,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8DFCC',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
  },
  searchIcon: {
    fontSize: 17,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1C2321',
    paddingVertical: 0,
  },
  clearButton: {
    padding: 6,
    marginLeft: 4,
  },
  clearText: {
    fontSize: 15,
    color: '#5B6360',
  },
  searchPreview: {
    marginTop: 10,
    fontSize: 14,
    color: '#1F4E46',
    fontWeight: '600',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 120,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: '#1C2321',
    marginBottom: 8,
  },
  sectionIntro: {
    fontSize: 14,
    lineHeight: 21,
    color: '#5B6360',
  },
  statusArea: {
    marginTop: 18,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 18,
    marginHorizontal: -6,
    rowGap: 18,
  },
  categoryCell: {
    width: '33.3333%',
    paddingHorizontal: 6,
  },
  noticeCard: {
    backgroundColor: '#FCE9D4',
    borderLeftWidth: 4,
    borderLeftColor: '#E76F51',
    borderRadius: 12,
    padding: 14,
  },
  noticeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#7A2E1B',
    marginBottom: 4,
  },
  noticeText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#7A2E1B',
  },
});
