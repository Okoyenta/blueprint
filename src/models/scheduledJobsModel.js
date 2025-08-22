import db from "../adapters/firebase/firestore.js";
import {  Timestamp } from 'firebase-admin/firestore'


const firestore = db;

class ScheduledJob {
    constructor(user_id, job_type, payload, run_at, status) {
        this.user_id = user_id;
        this.job_type = job_type; // like, post, comment, etc
        this.payload = payload || {};
        this.run_at = run_at; // Timestamp
        this.status = status || 'pending'; // pending, completed, failed
        this.created_at = Timestamp.now(); // Automatically set to current date
        this.updated_at = Timestamp.now(); // Automatically set to current date
    }

    toPlainObject() {
        return {
            user_id: this.user_id,
            job_type: this.job_type,
            payload: this.payload,
            run_at: this.run_at,
            status: this.status,
            created_at: this.created_at,
            updated_at: this.updated_at,
        };
    }

    async save() {
        const docRef = firestore.collection('scheduled_jobs').doc();
        await docRef.set(this.toPlainObject());
        return docRef.id;
    }

    static async getById(id) {
        const doc = await firestore.collection('scheduled_jobs').doc(id).get();
        if (!doc.exists) {
            return null;
        }
        return { id: doc.id, ...doc.data() };
    }

    static async update(id, data) {
        const docRef = firestore.collection('scheduled_jobs').doc(id);
        await docRef.update({ ...data, updated_at: Timestamp.now() });
        return "ScheduledJob updated";
    }
    
    static async getDueJobs() {
        const snapshot = await firestore.collection('scheduled_jobs')
            .where('status', '==', 'pending')
            .where('run_at', '<=', new Date())
            .get();
            
        if (snapshot.empty) {
            return [];
        }

        const jobs = [];
        snapshot.forEach(doc => {
            jobs.push({ id: doc.id, ...doc.data() });
        });
        return jobs;
    }
}

export default ScheduledJob;
