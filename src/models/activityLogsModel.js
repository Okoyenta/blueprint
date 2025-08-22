import db from "../adapters/firebase/firestore.js";
import {  Timestamp } from 'firebase-admin/firestore'

const firestore = db;

class ActivityLog {
    constructor(account_id, type, tweet_id, status, message) {
        this.account_id = account_id;
        this.type = type; // 'like', 'reply', 'tweet', 'retweet'
        this.tweet_id = tweet_id;
        this.status = status; // 'success' or 'failed'
        this.message = message || null; // Optional message for logging
        this.created_at = Timestamp.now();
    }

    toPlainObject() {
        return {
            account_id: this.account_id,
            type: this.type,
            tweet_id: this.tweet_id,
            status: this.status,
            message: this.message,
            created_at: this.created_at,
        };
    }

    async save() {
        const docRef = firestore.collection('activity_logs').doc();
        await docRef.set(this.toPlainObject());
        return docRef.id;
    }

    static async getById(id) {
        const doc = await firestore.collection('activity_logs').doc(id).get();
        if (!doc.exists) {
            return null;
        }
        return { id: doc.id, ...doc.data() };
    }

    static async getByAccountId(account_id) {
        const snapshot = await firestore.collection('activity_logs').where('account_id', '==', account_id).get();
        if (snapshot.empty) {
            return [];
        }
        const logs = [];
        snapshot.forEach(doc => {
            logs.push({ id: doc.id, ...doc.data() });
        });
        return logs;
    }
}

export default ActivityLog;
