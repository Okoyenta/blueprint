import db from "../adapters/firebase/firestore.js";
import {  Timestamp } from 'firebase-admin/firestore'

const firestore = db;

class Proxy {
    constructor(proxy_url, status) {
        this.proxy_url = proxy_url;
        this.status = status || 'active'; // 'active', 'dead', etc.
        this.last_used = null;
        this.created_at = Timestamp.now(); // Automatically set to current date
        this.updated_at = Timestamp.now(); // Automatically set to current date
    }

    toPlainObject() {
        return {
            proxy_url: this.proxy_url,
            status: this.status,
            last_used: this.last_used,
            created_at: this.created_at,
            updated_at: this.updated_at,
        };
    }

    async save() {
        const docRef = firestore.collection('proxies').doc();
        await docRef.set(this.toPlainObject());
        return docRef.id;
    }

    static async getById(id) {
        const doc = await firestore.collection('proxies').doc(id).get();
        if (!doc.exists) {
            return null;
        }
        return { id: doc.id, ...doc.data() };
    }
    
    static async update(id, data) {
        const docRef = firestore.collection('proxies').doc(id);
        await docRef.update({ ...data, updated_at: Timestamp.now() });
        return "Proxy updated";
    }

    static async delete(id) {
        await firestore.collection('proxies').doc(id).delete();
        return "Proxy deleted";
    }

    static async getAll() {
        const snapshot = await firestore.collection('proxies').get();
        if (snapshot.empty) {
            return [];
        }
        const proxies = [];
        snapshot.forEach(doc => {
            proxies.push({ id: doc.id, ...doc.data() });
        });
        return proxies;
    }
}

export default Proxy;
