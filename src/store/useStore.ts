import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  StockIngredient,
  StockIngredientWithStatus,
  ExpiryStatus,
  Recipe,
  MatchedRecipe,
  UserPreferences,
  Ingredient,
  IngredientCategory,
  Family,
  Member,
} from '@/types';
import { MEMBER_AVATARS } from '@/types';
import { INGREDIENTS, INGREDIENT_MAP } from '@/data/ingredients';
import { RECIPES } from '@/data/recipes';

interface StoreState {
  stockIngredients: StockIngredient[];
  preferences: UserPreferences;
  customIngredients: Ingredient[];
  family: Family | null;
  currentMemberId: string | null;

  createFamily: (name: string, myName: string) => void;
  joinFamily: (inviteCode: string, myName: string) => void;
  leaveFamily: () => void;
  addMember: (name: string) => void;
  removeMember: (memberId: string) => void;
  switchMember: (memberId: string) => void;
  getCurrentMember: () => Member | null;
  getMemberById: (memberId: string) => Member | null;

  addStockIngredient: (ingredientId: string, purchaseDate?: string) => void;
  removeStockIngredient: (ingredientId: string) => void;
  canRemoveStockIngredient: (ingredientId: string) => boolean;
  isInStock: (ingredientId: string) => boolean;
  updatePurchaseDate: (ingredientId: string, purchaseDate: string) => void;
  togglePreference: (key: keyof UserPreferences) => void;
  addCustomIngredient: (ingredient: Ingredient) => void;

  getAllIngredients: () => Ingredient[];
  getIngredientsByCategory: (category: IngredientCategory) => Ingredient[];
  getStockWithStatus: () => StockIngredientWithStatus[];
  getStockByStatus: () => {
    urgent: StockIngredientWithStatus[];
    warning: StockIngredientWithStatus[];
    fresh: StockIngredientWithStatus[];
    expired: StockIngredientWithStatus[];
  };
  getStockIds: () => string[];
  getMatchedRecipes: () => MatchedRecipe[];
  getFilteredRecipes: () => MatchedRecipe[];
  getMatchedRecipesForMember: (memberId: string) => MatchedRecipe[];
  reassignOrphanedIngredients: () => void;
}

const today = () => new Date().toISOString().split('T')[0];

const daysBetween = (dateStr1: string, dateStr2: string): number => {
  const d1 = new Date(dateStr1);
  const d2 = new Date(dateStr2);
  const diff = d2.getTime() - d1.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
};

const getExpiryStatus = (remainingDays: number): ExpiryStatus => {
  if (remainingDays < 0) return 'expired';
  if (remainingDays <= 3) return 'urgent';
  if (remainingDays <= 7) return 'warning';
  return 'fresh';
};

const initialPreferences: UserPreferences = {
  onePot: false,
  quickMeal: false,
  lessDishes: false,
  vegetarian: false,
};

const generateId = () => Math.random().toString(36).substring(2, 10);

const generateInviteCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

const DEFAULT_MEMBER_ID = 'default-member';

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      stockIngredients: [],
      preferences: initialPreferences,
      customIngredients: [],
      family: null,
      currentMemberId: DEFAULT_MEMBER_ID,

      createFamily: (name, myName) => {
        const myMember: Member = {
          id: generateId(),
          name: myName,
          avatar: MEMBER_AVATARS[0],
        };
        const family: Family = {
          id: generateId(),
          name,
          inviteCode: generateInviteCode(),
          members: [myMember],
          createdAt: today(),
        };
        const oldCurrentId = get().currentMemberId;
        const migratedStock = get().stockIngredients.map((s) => ({
          ...s,
          addedByMemberId: s.addedByMemberId || myMember.id,
        }));
        set({
          family,
          currentMemberId: myMember.id,
          stockIngredients: oldCurrentId === DEFAULT_MEMBER_ID ? migratedStock : get().stockIngredients,
        });
      },

      joinFamily: (inviteCode, myName) => {
        const existingFamily = get().family;
        const currentId = get().currentMemberId;
        if (existingFamily && existingFamily.inviteCode === inviteCode) return;

        const newMember: Member = {
          id: generateId(),
          name: myName,
          avatar: MEMBER_AVATARS[existingFamily ? existingFamily.members.length % MEMBER_AVATARS.length : 0],
        };
        if (existingFamily) {
          const migratedStock = get().stockIngredients.map((s) => {
            if (s.addedByMemberId === currentId || s.addedByMemberId === DEFAULT_MEMBER_ID) {
              return { ...s, addedByMemberId: newMember.id };
            }
            return s;
          });
          set({
            family: {
              ...existingFamily,
              members: [...existingFamily.members, newMember],
            },
            currentMemberId: newMember.id,
            stockIngredients: migratedStock,
          });
        } else {
          const family: Family = {
            id: generateId(),
            name: '我的家庭',
            inviteCode,
            members: [newMember],
            createdAt: today(),
          };
          const migratedStock = get().stockIngredients.map((s) => ({
            ...s,
            addedByMemberId: s.addedByMemberId || newMember.id,
          }));
          set({
            family,
            currentMemberId: newMember.id,
            stockIngredients: migratedStock,
          });
        }
      },

      leaveFamily: () => {
        const family = get().family;
        const currentId = get().currentMemberId;
        if (!family) return;

        const remainingMembers = family.members.filter((m) => m.id !== currentId);

        if (remainingMembers.length === 0) {
          const migratedStock = get().stockIngredients.map((s) => ({
            ...s,
            addedByMemberId: DEFAULT_MEMBER_ID,
          }));
          set({
            family: null,
            currentMemberId: DEFAULT_MEMBER_ID,
            stockIngredients: migratedStock,
          });
        } else {
          const firstRemainingId = remainingMembers[0].id;
          const migratedStock = get().stockIngredients.map((s) => {
            if (s.addedByMemberId === currentId) {
              return { ...s, addedByMemberId: firstRemainingId };
            }
            return s;
          });
          set({
            family: { ...family, members: remainingMembers },
            currentMemberId: firstRemainingId,
            stockIngredients: migratedStock,
          });
        }
      },

      addMember: (name) => {
        const family = get().family;
        if (!family) return;
        const newMember: Member = {
          id: generateId(),
          name,
          avatar: MEMBER_AVATARS[family.members.length % MEMBER_AVATARS.length],
        };
        set({
          family: { ...family, members: [...family.members, newMember] },
        });
      },

      removeMember: (memberId) => {
        const family = get().family;
        if (!family) return;
        if (family.members.length <= 1) return;
        const memberExists = family.members.some((m) => m.id === memberId);
        if (!memberExists) return;

        const updatedMembers = family.members.filter((m) => m.id !== memberId);
        const newOwnerId = updatedMembers[0].id;

        const migratedStock = get().stockIngredients.map((s) => {
          if (s.addedByMemberId === memberId) {
            return { ...s, addedByMemberId: newOwnerId };
          }
          return s;
        });

        let newCurrentMemberId = get().currentMemberId;
        if (newCurrentMemberId === memberId) {
          newCurrentMemberId = newOwnerId;
        }

        set({
          family: { ...family, members: updatedMembers },
          stockIngredients: migratedStock,
          currentMemberId: newCurrentMemberId,
        });
      },

      switchMember: (memberId) => {
        const family = get().family;
        if (!family) return;
        if (!family.members.some((m) => m.id === memberId)) return;
        set({ currentMemberId: memberId });
      },

      getCurrentMember: () => {
        const family = get().family;
        const currentId = get().currentMemberId;
        if (!family) return null;
        return family.members.find((m) => m.id === currentId) || null;
      },

      getMemberById: (memberId) => {
        const family = get().family;
        if (!family) return null;
        return family.members.find((m) => m.id === memberId) || null;
      },

      addStockIngredient: (ingredientId, purchaseDate) => {
        const base = INGREDIENT_MAP[ingredientId] ||
          get().customIngredients.find(i => i.id === ingredientId);
        if (!base) return;
        if (get().isInStock(ingredientId)) return;

        const currentMemberId = get().currentMemberId;
        const stock: StockIngredient = {
          ...base,
          purchaseDate: purchaseDate || today(),
          addedByMemberId: currentMemberId,
        };
        set({ stockIngredients: [...get().stockIngredients, stock] });
      },

      removeStockIngredient: (ingredientId) => {
        if (!get().canRemoveStockIngredient(ingredientId)) return;
        set({
          stockIngredients: get().stockIngredients.filter(
            (s) => s.id !== ingredientId
          ),
        });
      },

      canRemoveStockIngredient: (ingredientId) => {
        const stock = get().stockIngredients.find((s) => s.id === ingredientId);
        if (!stock) return false;
        if (!get().family) return true;
        return stock.addedByMemberId === get().currentMemberId;
      },

      isInStock: (ingredientId) => {
        return get().stockIngredients.some((s) => s.id === ingredientId);
      },

      updatePurchaseDate: (ingredientId, purchaseDate) => {
        set({
          stockIngredients: get().stockIngredients.map((s) =>
            s.id === ingredientId ? { ...s, purchaseDate } : s
          ),
        });
      },

      togglePreference: (key) => {
        set({
          preferences: {
            ...get().preferences,
            [key]: !get().preferences[key],
          },
        });
      },

      addCustomIngredient: (ingredient) => {
        set({ customIngredients: [...get().customIngredients, ingredient] });
      },

      getAllIngredients: () => {
        return [...INGREDIENTS, ...get().customIngredients];
      },

      getIngredientsByCategory: (category) => {
        return get().getAllIngredients().filter((i) => i.category === category);
      },

      getStockWithStatus: () => {
        const now = today();
        return get().stockIngredients
          .map((s) => {
            const expiryDate = new Date(s.purchaseDate);
            expiryDate.setDate(expiryDate.getDate() + s.shelfLifeDays);
            const expiryStr = expiryDate.toISOString().split('T')[0];
            const remainingDays = daysBetween(now, expiryStr);
            return {
              ...s,
              remainingDays,
              status: getExpiryStatus(remainingDays),
            };
          })
          .sort((a, b) => a.remainingDays - b.remainingDays);
      },

      getStockByStatus: () => {
        const withStatus = get().getStockWithStatus();
        return {
          urgent: withStatus.filter((s) => s.status === 'urgent'),
          warning: withStatus.filter((s) => s.status === 'warning'),
          fresh: withStatus.filter((s) => s.status === 'fresh'),
          expired: withStatus.filter((s) => s.status === 'expired'),
        };
      },

      getStockIds: () => {
        return get().stockIngredients.map((s) => s.id);
      },

      getMatchedRecipes: () => {
        const stockIngredients = get().stockIngredients;
        const stockIds = stockIngredients.map((s) => s.id);
        const ingredientOwnerMap = new Map<string, string>();
        stockIngredients.forEach((s) => {
          ingredientOwnerMap.set(s.id, s.addedByMemberId);
        });

        const matched: MatchedRecipe[] = [];

        for (const recipe of RECIPES) {
          const matchedIds = recipe.requiredIngredients.filter((id) =>
            stockIds.includes(id)
          );
          if (matchedIds.length === 0) continue;

          const matchPercentage = Math.round(
            (matchedIds.length / recipe.requiredIngredients.length) * 100
          );
          const missingIds = recipe.requiredIngredients.filter(
            (id) => !stockIds.includes(id)
          );

          const ownerIds = [...new Set(
            matchedIds.map((id) => ingredientOwnerMap.get(id)!).filter(Boolean)
          )];

          matched.push({
            ...recipe,
            matchPercentage,
            matchedIngredients: matchedIds,
            missingIngredients: missingIds,
            ownerMemberIds: ownerIds,
          });
        }

        return matched.sort((a, b) => {
          if (b.matchPercentage !== a.matchPercentage) {
            return b.matchPercentage - a.matchPercentage;
          }
          return a.cookTimeMinutes - b.cookTimeMinutes;
        });
      },

      getFilteredRecipes: () => {
        const { preferences } = get();
        let recipes = get().getMatchedRecipes();

        const prefEntries = Object.entries(preferences) as [keyof UserPreferences, boolean][];
        const activePrefs = prefEntries.filter(([, v]) => v);

        if (activePrefs.length === 0) return recipes;

        return recipes.filter((r) =>
          activePrefs.every(([key]) => {
            switch (key) {
              case 'onePot':
                return r.tags.onePot;
              case 'quickMeal':
                return r.tags.quickMeal;
              case 'lessDishes':
                return r.tags.lessDishes;
              case 'vegetarian':
                return r.tags.vegetarian;
              default:
                return true;
            }
          })
        );
      },

      getMatchedRecipesForMember: (memberId) => {
        const allRecipes = get().getMatchedRecipes();
        const stockIngredients = get().stockIngredients;
        const memberIngredientIds = stockIngredients
          .filter((s) => s.addedByMemberId === memberId)
          .map((s) => s.id);

        if (memberIngredientIds.length === 0) return allRecipes;

        return [...allRecipes].sort((a, b) => {
          const aHasOwner = a.ownerMemberIds.includes(memberId) ? 1 : 0;
          const bHasOwner = b.ownerMemberIds.includes(memberId) ? 1 : 0;
          if (bHasOwner !== aHasOwner) return bHasOwner - aHasOwner;

          const aOwnerCount = a.matchedIngredients.filter((id) =>
            memberIngredientIds.includes(id)
          ).length;
          const bOwnerCount = b.matchedIngredients.filter((id) =>
            memberIngredientIds.includes(id)
          ).length;
          if (bOwnerCount !== aOwnerCount) return bOwnerCount - aOwnerCount;

          if (b.matchPercentage !== a.matchPercentage) {
            return b.matchPercentage - a.matchPercentage;
          }
          return a.cookTimeMinutes - b.cookTimeMinutes;
        });
      },

      reassignOrphanedIngredients: () => {
        const family = get().family;
        if (!family) return;
        const memberIds = new Set(family.members.map((m) => m.id));
        const firstMemberId = family.members[0]?.id;
        if (!firstMemberId) return;

        const hasOrphans = get().stockIngredients.some(
          (s) => !memberIds.has(s.addedByMemberId) && s.addedByMemberId !== DEFAULT_MEMBER_ID
        );
        if (!hasOrphans) return;

        const migratedStock = get().stockIngredients.map((s) => {
          if (!memberIds.has(s.addedByMemberId)) {
            return { ...s, addedByMemberId: firstMemberId };
          }
          return s;
        });
        set({ stockIngredients: migratedStock });
      },
    }),
    {
      name: 'kitchen-rescue-storage',
      partialize: (state) => ({
        stockIngredients: state.stockIngredients,
        preferences: state.preferences,
        customIngredients: state.customIngredients,
        family: state.family,
        currentMemberId: state.currentMemberId,
      }),
      onRehydrateStorage: () => (state) => {
        if (state && state.family && state.family.members.length > 0) {
          try {
            state.reassignOrphanedIngredients();
          } catch (e) {
            // ignore
          }
        }
      },
    }
  )
);

export { RECIPES as RECIPE_DATA };
export const getIngredientById = (id: string): Ingredient | undefined => {
  return INGREDIENT_MAP[id];
};
