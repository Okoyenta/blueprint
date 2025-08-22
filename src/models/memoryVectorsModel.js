import db from "../adapters/firebase/firestore.js";
import {  Timestamp } from 'firebase-admin/firestore'

const firestore = db;

class MemoryVector {
    constructor(user_id, embedding, original_text, type) {
        this.user_id = user_id;
        this.embedding = embedding;
        this.original_text = original_text;
        this.type = type; // reply, tweet, etc
        this.timestamp = Timestamp.now();
    }

    toPlainObject() {
        return {
            user_id: this.user_id,
            embedding: this.embedding,
            original_text: this.original_text,
            type: this.type,
            timestamp: this.timestamp,
        };
    }

    async save() {
        const docRef = firestore.collection('memory_vectors').doc();
        await docRef.set(this.toPlainObject());
        return docRef.id;
    }

    static async getById(id) {
        const doc = await firestore.collection('memory_vectors').doc(id).get();
        if (!doc.exists) {
            return null;
        }
        return { id: doc.id, ...doc.data() };
    }
}

export default MemoryVector;
