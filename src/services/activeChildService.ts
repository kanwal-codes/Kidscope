import AsyncStorage from '@react-native-async-storage/async-storage';

const ACTIVE_CHILD_KEY = 'kidscope_active_child_id';

export async function getActiveChildId(): Promise<string | null> {
  return AsyncStorage.getItem(ACTIVE_CHILD_KEY);
}

export async function setActiveChildId(childId: string): Promise<void> {
  await AsyncStorage.setItem(ACTIVE_CHILD_KEY, childId);
}

export async function clearActiveChildId(): Promise<void> {
  await AsyncStorage.removeItem(ACTIVE_CHILD_KEY);
}
