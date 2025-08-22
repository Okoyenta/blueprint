import db from "../adapters/firebase/firestore.js";
import {  Timestamp } from 'firebase-admin/firestore'

const firestore = db;

class Account {
    constructor(username, password, email, proxy, is_active, stage, personaId = null, userId = null) {
        // if (!username || !password) {
        //     throw new Error("Username and password are required");
        // }

        // if (username.length < 3 || username.length > 15) {
        //     throw new Error("Username must be between 3 and 15 characters");
        // }

        this.username = username;
        this.password = password    ; // Should be encrypted
        this.email = email || null; // Optional email for account
        this.proxy = proxy || null; // Optional proxy for account
        this.is_active = is_active || true; this.stage = stage || null; // 'new' or 'old'
        this.personaId = personaId; // Link to the 'personas' collection
        this.userId = userId; // Link to the 'users' collection
        this.created_at = Timestamp.now(); // Automatically set to current date
        this.updated_at = Timestamp.now(); // Automatically set to current date
        this.last_login_at = null;
    }

    toPlainObject() {
        return {
            username: this.username,
            password: this.password,
            email: this.email,
            proxy: this.proxy,
            is_active: this.is_active,
            stage: this.stage,
            personaId: this.personaId,
            userId: this.userId,
            created_at: this.created_at,
            updated_at: this.updated_at,
            last_login_at: this.last_login_at,
        };
    }

    async save() {
        const docRef = firestore.collection('accounts').doc();
        await docRef.set(this.toPlainObject());
        return docRef.id;
    }

    static async getById(id) {
        const doc = await firestore.collection('accounts').doc(id).get();
        if (!doc.exists) {
            return null;
        }
        return { id: doc.id, ...doc.data() };
    }

    static async getByUserId(userId) {
        const snapshot = await firestore.collection('accounts').where('userId', '==', userId).get();
        if (snapshot.empty) {
            return [];
        }
        const accounts = [];
        snapshot.forEach(doc => {
            accounts.push({ id: doc.id, ...doc.data() });
        });
        return accounts;
    }

//       const testData = {
//     username: `testuser_${Date.now()}`, // Unique username to avoid collisions
//     password: 'password123',
//     email: `test_${Date.now()}@example.com`,
//     proxy: 'http://proxy.test.com',
//     is_active: true,
//     stage: 'new',
//     personaId: null,
//   };

    static async update(id, data) {
        const docRef = firestore.collection('accounts').doc(id);
        await docRef.update({...data, updated_at: Timestamp.now() });
        return "Account updated";
    }

    static async delete(id) {
        await firestore.collection('accounts').doc(id).delete();
        return "Account deleted";
    }

    static async getAll() {
        const snapshot = await firestore.collection('accounts').get();
        if (snapshot.empty) {
            return [];
        }
        const accounts = [];
        snapshot.forEach(doc => {
            accounts.push({ id: doc.id, ...doc.data() });
        });
        return accounts;
    }
}

export default Account;
