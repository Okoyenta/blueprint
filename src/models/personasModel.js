import db from "../adapters/firebase/firestore.js";
import {  Timestamp } from 'firebase-admin/firestore'


const firestore = db;

class Persona {
    constructor(userId, accountId, name, description, tone_and_style, core_topics, engagement_strategy, system_prompts, is_active = true) {
        this.userId = userId; // New: Link to the user who owns this persona
        this.accountId = accountId; // Foreign key to the 'accounts' collection
        this.name = name; // e.g., "Tech Enthusiast"
        this.description = description || null; // Optional description of the persona"";
        this.tone_and_style = tone_and_style || []; // e.g., ["friendly", "informative"]
        this.core_topics = core_topics || []; // e.g., ["AI", "Web3"]
        this.engagement_strategy = engagement_strategy || { follow_back: true, like_mentioning_tweets: true };
        this.system_prompts = system_prompts || { generate_tweet: "", reply_to_mention: "" };
        this.is_active = is_active;
        this.created_at = Timestamp.now(); // Automatically set to current date
        this.updated_at = Timestamp.now(); // Automatically set to current date
    }

    toPlainObject() {
        return {
            userId: this.userId, // New: Include userId in plain object
            accountId: this.accountId,
            name: this.name,
            description: this.description,
            tone_and_style: this.tone_and_style,
            core_topics: this.core_topics,
            engagement_strategy: this.engagement_strategy,
            system_prompts: this.system_prompts,
            is_active: this.is_active,
            created_at: this.created_at,
            updated_at: this.updated_at,
        };
    }

    async save() {
        const docRef = firestore.collection('personas').doc();
        await docRef.set(this.toPlainObject());
        return docRef.id;
    }

    static async getById(id) {
        const doc = await firestore.collection('personas').doc(id).get();
        if (!doc.exists) {
            return null;
        }
        return { id: doc.id, ...doc.data() };
    }

    static async getByAccountId(accountId) {
        const snapshot = await firestore.collection('personas').where('accountId', '==', accountId).get();
        if (snapshot.empty) {
            return [];
        }
        const personas = [];
        snapshot.forEach(doc => {
            personas.push({ id: doc.id, ...doc.data() });
        });
        return personas;
    }

    static async findByUserId(userId) {
        const snapshot = await firestore.collection('personas').where('userId', '==', userId).get();
        if (snapshot.empty) {
            return [];
        }
        const personas = [];
        snapshot.forEach(doc => {
            personas.push({ id: doc.id, ...doc.data() });
        });
        return personas;
    }

    static async update(id, data) {
        const docRef = firestore.collection('personas').doc(id);
        await docRef.update({ ...data, updated_at: Timestamp.now() });
        return "Persona updated";
    }

    static async delete(id) {
        await firestore.collection('personas').doc(id).delete();
        return "Persona deleted";
    }

    static async getAll() {
        const snapshot = await firestore.collection('personas').get();
        if (snapshot.empty) {
            return [];
        }
        const personas = [];
        snapshot.forEach(doc => {
            personas.push({ id: doc.id, ...doc.data() });
        });
        return personas;
    }
}

export default Persona;
