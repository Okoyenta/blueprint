# Project Roadmap

This document outlines the development milestones for The Blueprint project.

---

### Phase 1: Core AI Engagement Framework (Completed)

-   [x] **Initial Scaffolding**: Set up project structure, dependencies, and basic models.
-   [x] **Time-Based Scheduler**: Implemented a job runner that executes tasks at specific, scheduled times.
-   [x] **AI Agent Implementation**: Developed the `twitterEngagementAgent` using OpenAI's GPT-4 Turbo with JSON mode.
-   [x] **Structured Data Validation**: Integrated `zod` to validate the AI-generated engagement plan, ensuring robustness.
-   [x] **Scheduling Integration**: Connected the AI agent to the scheduling system to save the generated engagement plan to the database.

---

### Phase 2: User Authentication & Management

-   [ ] **User Registration**: Implement a secure user registration and login system.
-   [ ] **Account Association**: Link user accounts to their corresponding Twitter profiles and AI personas.
-   [ ] **Credential Management**: Securely store and manage authentication tokens and cookies for each user.
-   [ ] **Session Management**: Implement session handling to keep users logged in and manage their access.

---

### Phase 3: Action Execution (Next Steps)

-   [ ] **Implement Twitter API Calls**: Replace the placeholder logic in `src/scheduler/taskHandlers.js` with actual calls to the Twitter API for the following actions:
    -   [ ] `like`
    -   [ ] `retweet`
    -   [ ] `quote`
    -   [ ] `reply`
-   [ ] **Error Handling**: Implement robust error handling for the Twitter API calls (e.g., handling deleted tweets, protected accounts).

---

### Phase 4: Data Pipeline & Automation

-   [ ] **Create Master Service**: Develop a high-level service or script that orchestrates the entire engagement cycle:
    -   [ ] Fetch tweets from a user's home timeline.
    -   [ ] Pass the tweets to the `runEngagementCycle` agent.
    -   [ ] Schedule this master service to run periodically for all active users.
-   [ ] **User & Persona Management**: Build out the services to manage user accounts and their associated AI personas.

---


### Phase 5: Testing and Refinement

-   [ ] **Unit & Integration Tests**: Add comprehensive tests for the AI agent, scheduling services, and task handlers.
-   [ ] **Prompt Engineering**: Refine the master prompt in `twitterEngagementAgent.js` based on real-world performance to improve the quality of AI-generated content and decisions.
-   [ ] **Logging and Monitoring**: Enhance logging to provide better insight into the agent's decisions and actions.
