import db from "../adapters/firebase/firestore.js";
import {  Timestamp } from 'firebase-admin/firestore'

const firestore = db;

class Interaction {
    constructor(user_id, twitter_post_id, type, target_user, content, status) {
        this.user_id = user_id;
        this.twitter_post_id = twitter_post_id;
        this.type = type; // like, retweet, reply, post, etc
        this.target_user = target_user || null; // Optional, for replies or mentions
        this.content = content || null; // Optional content for the interaction
        this.status = status; // success/fail
        this.timestamp = Timestamp.now();
    }

    toPlainObject() {
        return {
            user_id: this.user_id,
            twitter_post_id: this.twitter_post_id,
            type: this.type,
            target_user: this.target_user,
            content: this.content,
            status: this.status,
            timestamp: this.timestamp,
        };
    }

    async save() {
        const docRef = firestore.collection('interactions').doc();
        await docRef.set(this.toPlainObject());
        return docRef.id;
    }

    static async getById(id) {
        const doc = await firestore.collection('interactions').doc(id).get();
        if (!doc.exists) {
            return null;
        }
        return { id: doc.id, ...doc.data() };
    }

    static async getByUserId(userId) {
        const snapshot = await firestore.collection('interactions').where('user_id', '==', userId).get();
        if (snapshot.empty) {
            return [];
        }
        const interactions = [];
        snapshot.forEach(doc => {
            interactions.push({ id: doc.id, ...doc.data() });
        });
        return interactions;
    }
}

export default Interaction;
