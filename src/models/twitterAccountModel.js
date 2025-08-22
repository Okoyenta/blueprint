import db from "../adapters/firebase/firestore.js";
import { Timestamp } from 'firebase-admin/firestore';

const firestore = db;

class TwitterAccount {
    constructor(id, userId, username, cookieString, personaId, is_active, stage) {
        // this.id = id || null;
        if (!userId || !username || !cookieString) {
            throw new Error("userId, username, and cookieString are required fields for TwitterAccount.");
        }

        this.userId = userId;
        this.username = username;
        this.cookieString = cookieString; // This should be encrypted in a real application
        this.personaId = personaId || null;
        this.is_active = is_active || true;
        this.stage = stage || null; // 'new' or 'old'
        this.lastUsed = Timestamp.now();
        this.createdAt = Timestamp.now();
        this.updatedAt = Timestamp.now();
    }

    toPlainObject() {
        return {
            userId: this.userId,
            username: this.username,
            cookieString: this.cookieString,
            personaId: this.personaId,
            is_active: this.is_active,
            stage: this.stage,
            lastUsed: this.lastUsed,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
        };
    }

    async save() {
        const docRef = await firestore.collection('twitterAccounts').add(this.toPlainObject());
        this.id = docRef.id;
        return this.id;
    }

    static async getById(id) {
        const doc = await firestore.collection('twitterAccounts').doc(id).get();
        if (!doc.exists) {
            return null;
        }
        return { id: doc.id, ...doc.data() };
    }

    static async findByUserId(userId) {
        const snapshot = await firestore.collection('twitterAccounts').where('userId', '==', userId).get();
        if (snapshot.empty) {
            return [];
        }
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }

    static async update(id, data) {
        const docRef = firestore.collection('twitterAccounts').doc(id);
        await docRef.update({ ...data, updatedAt: Timestamp.now() });
        return "Twitter account updated";
    }

    static async delete(id) {
        await firestore.collection('twitterAccounts').doc(id).delete();
        return "Twitter account deleted";
    }
}

export default TwitterAccount;
