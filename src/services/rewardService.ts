import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  runTransaction,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { deductPoints } from './childService';
import { ChildProfile, Reward } from '../types';

const demoRewards: Reward[] = [];

export async function createReward(
  parentId: string,
  childId: string,
  title: string,
  pointsRequired: number,
): Promise<Reward> {
  const reward: Omit<Reward, 'id'> = {
    parentId,
    childId,
    title,
    pointsRequired,
    redeemed: false,
  };

  if (!isFirebaseConfigured || !db) {
    const created = { id: `reward-${Date.now()}`, ...reward };
    demoRewards.push(created);
    return created;
  }

  const ref = await addDoc(collection(db, 'rewards'), reward);
  return { id: ref.id, ...reward };
}

export async function getRewardsForChild(childId: string): Promise<Reward[]> {
  if (!isFirebaseConfigured || !db) {
    return demoRewards.filter((r) => r.childId === childId);
  }

  const q = query(collection(db, 'rewards'), where('childId', '==', childId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Reward));
}

export async function redeemReward(
  rewardId: string,
  childId: string,
  pointsRequired: number,
): Promise<number> {
  if (!isFirebaseConfigured || !db) {
    const reward = demoRewards.find((r) => r.id === rewardId);
    if (!reward || reward.redeemed) {
      throw new Error('Reward not available.');
    }
    return deductPoints(childId, pointsRequired).then((pts) => {
      reward.redeemed = true;
      return pts;
    });
  }

  const childRef = doc(db, 'children', childId);
  const rewardRef = doc(db, 'rewards', rewardId);

  return runTransaction(db, async (transaction) => {
    const childSnap = await transaction.get(childRef);
    const rewardSnap = await transaction.get(rewardRef);

    if (!childSnap.exists() || !rewardSnap.exists()) {
      throw new Error('Reward or child not found.');
    }

    const child = childSnap.data() as ChildProfile;
    const reward = rewardSnap.data() as Reward;

    if (reward.redeemed) {
      throw new Error('Reward already claimed.');
    }
    if (reward.childId !== childId) {
      throw new Error('Reward does not belong to this child.');
    }
    if (child.points < pointsRequired) {
      throw new Error('Not enough points.');
    }

    const nextPoints = child.points - pointsRequired;
    transaction.update(childRef, { points: nextPoints });
    transaction.update(rewardRef, { redeemed: true });
    return nextPoints;
  });
}
