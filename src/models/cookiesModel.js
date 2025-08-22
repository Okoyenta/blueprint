import db from "../adapters/firebase/firestore.js";
import {  Timestamp } from 'firebase-admin/firestore'

const firestore = db;

class Cookie {
    constructor(account_id, data) {
        this.account_id = account_id;
        this.data = data; // JSON cookie data
        this.updated_at = Timestamp.now();
    }

    toPlainObject() {
        return {
            account_id: this.account_id,
            data: this.data,
            updated_at: this.updated_at,
        };
    }

    async save() {
        const docRef = firestore.collection('cookies').doc();
        await docRef.set(this.toPlainObject());
        return docRef.id;
    }

    static async getByAccountId(account_id) {
        const snapshot = await firestore.collection('cookies').where('account_id', '==', account_id).limit(1).get();
        if (snapshot.empty) {
            return null;
        }
        const doc = snapshot.docs[0];
        return { id: doc.id, ...doc.data() };
    }

    static async update(id, data) {
        const docRef = firestore.collection('cookies').doc(id);
        await docRef.update({ ...data, updated_at: Timestamp.now() });
        return "Cookie updated";
    }

    static async delete(id) {
        await firestore.collection('cookies').doc(id).delete();
        return "Cookie deleted";
    }
}

export default Cookie;
