import { firestore } from "@/config/firebase";
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  getDocs,
  Timestamp,
  onSnapshot,
} from "firebase/firestore";

export const listenBudgets = (uid: string, callback: (data: any[]) => void) => {
  const q = query(
    collection(firestore, "budgets"),
    where("uid", "==", uid),
    orderBy("created", "desc")
  );

  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(data);
  });
};

export const createOrUpdateBudget = async (data: any) => {
  try {
    const q = query(
      collection(firestore, "budgets"),
      where("uid", "==", data.uid),
      where("title", "==", data.title),
      where("category", "==", data.category),
      where("walletId", "==", data.walletId)
    );

    const existing = await getDocs(q);

    existing.forEach((docSnap) => {
      const b = docSnap.data();
      const isSame = data.id && docSnap.id === data.id; // If editing → ignore this document
      if (isSame) return;

      const overlaps =
        b.startDate.toDate() <= data.endDate &&
        b.endDate.toDate() >= data.startDate;

      if (overlaps) {
        throw new Error("A budget already exists for this time period.");
      }
    });

    const ref = data.id
      ? doc(firestore, "budgets", data.id)
      : doc(collection(firestore, "budgets"));

    await setDoc(
      ref,
      {
        ...data,
        startDate: Timestamp.fromDate(data.startDate),
        endDate: Timestamp.fromDate(data.endDate),
        created: data.id ? data.created || Timestamp.now() : Timestamp.now(),
      },
      { merge: true }
    );

    return { success: true };
  } catch (err: any) {
    return { success: false, msg: err.message };
  }
};

export const deleteBudget = async (id: string) => {
  try {
    await deleteDoc(doc(firestore, "budgets", id));
    return { success: true };
  } catch {
    return { success: false, msg: "Failed to delete budget." };
  }
};

/**
 * ✅ NEW: Calculate total spent (expenses only) in this budget period
 */
export const getBudgetSpent = async ({
  uid,
  category,
  walletId,
  startDate,
  endDate,
}: {
  uid: string;
  category: string;
  walletId: string;
  startDate: Date;
  endDate: Date;
}) => {
  try {
    const q = query(
      collection(firestore, "transactions"),
      where("uid", "==", uid),
      where("category", "==", category),
      where("walletId", "==", walletId)
    );

    const snap = await getDocs(q);

    let spent = 0;

    snap.forEach((docSnap) => {
      const t = docSnap.data();
      if (t.type !== "expense") return; // Only expenses count

      const date = t.date?.toDate ? t.date.toDate() : new Date(t.date);

      if (date >= startDate && date <= endDate) {
        spent += Number(t.amount || 0);
      }
    });

    return { success: true, spent };
  } catch (err) {
    return { success: false, spent: 0 };
  }
};

