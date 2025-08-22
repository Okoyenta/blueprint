import db from "../adapters/firebase/firestore.js";
import { Timestamp } from 'firebase-admin/firestore';

const firestore = db;

class User {
    constructor(id, googleId, email, displayName, profilePictureUrl, role) {
        // this.id = id || null; // Optional ID, can be set later
        if (!email) {
            throw new Error("Email is a required field.");
        }

        
        this.firebaseUid = null; // To store the Firebase Auth UID
        this.googleId = googleId || null;
        this.email = email;
        this.displayName = displayName || null;
        this.profilePictureUrl = profilePictureUrl || null;
        this.accountIds = []; // Array of associated account IDs
        this.createdAt = Timestamp.now();
        this.updatedAt = Timestamp.now();
        this.lastLogin = Timestamp.now();
        this.role = role || 'user'; // Default role is 'user'
    }

    toPlainObject() {
        const obj = {
            firebaseUid: this.firebaseUid,
            googleId: this.googleId,
            email: this.email,
            displayName: this.displayName,
            profilePictureUrl: this.profilePictureUrl,
            accountIds: this.accountIds,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
            lastLogin: this.lastLogin,
            role: this.role,
        };
        // Only include firebaseUid if it's not null
        if (this.firebaseUid === null) {
            delete obj.firebaseUid;
        }
        return obj;
    }

    async save() {
        const docRef = await firestore.collection('users').add(this.toPlainObject());
        this.id = docRef.id; // Set the ID of the instance
        return this.id; // Return the newly generated ID
    }

    static async findByEmail(email) {
        const snapshot = await firestore.collection('users').where('email', '==', email).limit(1).get();
        if (snapshot.empty) {
            return null;
        }
        const doc = snapshot.docs[0];
        return { id: doc.id, ...doc.data() };
    }
    
    static async findByGoogleId(googleId) {
        const snapshot = await firestore.collection('users').where('googleId', '==', googleId).limit(1).get();
        if (snapshot.empty) {
            return null;
        }
        const doc = snapshot.docs[0];
        return { id: doc.id, ...doc.data() };
    }

    static async getById(id) {
        const doc = await firestore.collection('users').doc(id).get();
        if (!doc.exists) {
            return null;
        }
        return { id: doc.id, ...doc.data() };
    }
    
    static async update(id, data) {
        const docRef = firestore.collection('users').doc(id);
        await docRef.update({ ...data, updatedAt: Timestamp.now() });
        return "User updated";
    }

    static async delete(id) {
        await firestore.collection('users').doc(id).delete();
        return "User deleted";
    }
}

export default User;