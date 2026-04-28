export const DEFAULT_PM = {
  voice: [
    { id: "vq1", question: "You are the Project Manager for a software rollout that is 3 weeks behind schedule. Your client is demanding the original deadline be kept. Walk us through how you would handle this situation.", context: "Describe your approach to stakeholder communication, task reprioritization, and keeping the team motivated. Minimum 30 seconds." },
    { id: "vq2", question: "A key team member has just resigned two weeks before a critical project milestone. How do you respond, and what steps do you take to ensure the project stays on track?", context: "Address your immediate actions, work redistribution, communication with leadership, and team morale management. Minimum 30 seconds." },
  ],
  sections: [
    { id: "grammar", title: "Part 1: Grammar & Structure", questions: [
      { id: "g1", text: "She _____ to the office every day by bus.", options: ["go","goes","going","gone"], answer: 1 },
      { id: "g2", text: "By the time we arrived, the meeting _____ already started.", options: ["has","had","have","having"], answer: 1 },
      { id: "g3", text: "Neither the manager nor the employees _____ aware of the change.", options: ["was","were","is","has been"], answer: 1 },
      { id: "g4", text: "He suggested _____ the project deadline by one week.", options: ["extend","to extend","extending","extended"], answer: 2 },
      { id: "g5", text: "It is essential that every employee _____ the safety protocol.", options: ["follows","follow","following","followed"], answer: 1 },
      { id: "g6", text: "The equipment _____ to headquarters for repairs last week.", options: ["sent","was sent","has sent","is sending"], answer: 1 },
    ]},
    { id: "reading", title: "Part 2: Reading Comprehension", questions: [
      { id: "r1", passage: "GlobalTech now uses a 360-degree feedback system in which peers, subordinates, and supervisors all contribute assessments. HR claims this leads to more balanced feedback.", text: "Who participates in the 360-degree feedback process?", options: ["Only supervisors","Peers, subordinates, and supervisors","External consultants","HR exclusively"], answer: 1 },
      { id: "r2", passage: "The office will be closed on December 22nd for maintenance. Employees who need to work that day may request remote work authorization from their department head by December 20th.", text: "What must employees do to work on December 22nd?", options: ["Come in before maintenance begins","Submit a request to HR","Request remote authorization by December 20th","Wait for CEO approval"], answer: 2 },
      { id: "r3", passage: "Research shows 73% of global consumers would change habits to reduce environmental impact. Companies are investing in biodegradable materials and reducing plastic usage.", text: "What does the research indicate?", options: ["Consumers prefer cheaper packaging","A majority would change habits for the environment","Most are unaware of sustainability","Companies are the primary drivers"], answer: 1 },
      { id: "r4", passage: "Remote work has transformed productivity measurement. Contemporary frameworks emphasize output and goal attainment rather than hours in the office.", text: "How have productivity metrics shifted?", options: ["Focus moved from output to attendance","Emphasis shifted from hours to results","Managers work fewer hours","Technology replaced evaluation"], answer: 1 },
      { id: "r5", passage: "Conference early bird pricing of $299 applies before June 15th. Standard pricing of $450 applies thereafter. Group discounts of 15% apply for five or more attendees.", text: "What is the early bird deadline?", options: ["June 1st","June 15th","June 30th","July 1st"], answer: 1 },
      { id: "r6", passage: "Language immersion shows superior outcomes in listening and pronunciation. Critics argue immersion can initially slow reading and writing acquisition.", text: "What criticism of immersion is mentioned?", options: ["Students feel isolated","It may hinder reading and writing development","Programs are too expensive","Cultural awareness is overemphasized"], answer: 1 },
    ]},
    { id: "vocabulary", title: "Part 3: Vocabulary", questions: [
      { id: "v1", text: "The CEO made a _____ decision to restructure the entire sales department.", options: ["trivial","unilateral","ambiguous","redundant"], answer: 1 },
      { id: "v2", text: "Her presentation was so _____ that the entire board was immediately convinced.", options: ["verbose","compelling","superfluous","tedious"], answer: 1 },
      { id: "v3", text: "The new policy aims to _____ efficiency and reduce unnecessary bureaucracy.", options: ["impede","expedite","exacerbate","obscure"], answer: 1 },
      { id: "v4", text: "The lawyer advised the client not to sign without _____ reviewing the terms.", options: ["hastily","meticulously","arbitrarily","superficially"], answer: 1 },
      { id: "v5", text: "After years of research, the team produced _____ evidence supporting the theory.", options: ["inconclusive","anecdotal","tangible","speculative"], answer: 2 },
      { id: "v6", text: "Due to unforeseen _____, the product launch was postponed indefinitely.", options: ["accolades","circumstances","milestones","frameworks"], answer: 1 },
    ]},
    { id: "error", title: "Part 4: Error Detection", questions: [
      { id: "e1", text: "Identify the error: 'Each of the team members have submitted their individual reports on time.'", options: ["Each of the team members","have submitted","their individual reports","on time"], answer: 1 },
      { id: "e2", text: "Identify the error: 'Despite of the delay, the project was completed successfully.'", options: ["Despite of","the delay","the project was","completed successfully"], answer: 0 },
      { id: "e3", text: "Identify the error: 'All employees must to submit their timesheets before noon every Friday.'", options: ["All employees must to","submit their timesheets","before noon","every Friday"], answer: 0 },
      { id: "e4", text: "Identify the error: 'He has been working at this company since five years now.'", options: ["He has been working","at this company","since five years","now"], answer: 2 },
      { id: "e5", text: "Identify the error: 'The new regulations will effect all businesses operating in the region.'", options: ["The new regulations","will effect","all businesses","operating in the region"], answer: 1 },
      { id: "e6", text: "Identify the error: 'The management team are in full agreement on all major strategic decisions.'", options: ["The management team are","in full agreement","on all major","No error"], answer: 3 },
    ]},
  ],
};

export const DEFAULT_DEV = {
  voice: [
    { id: "dv1", question: "Describe a complex technical problem you have solved. Walk us through how you identified the root cause, your approach to solving it, and what you learned.", context: "Speak clearly and use technical terms where appropriate. Explain your thought process step by step. Minimum 30 seconds." },
    { id: "dv2", question: "A production system you are responsible for goes down unexpectedly during peak hours. Walk us through your incident response process — from detection to resolution and post-mortem.", context: "Cover your immediate actions, how you communicate with stakeholders, how you diagnose and fix the issue, and how you prevent recurrence. Minimum 30 seconds." },
  ],
  sections: [
    { id: "grammar", title: "Part 1: Grammar & Structure", questions: [
      { id: "dg1", text: "The new feature _____ deployed to production last Friday.", options: ["is","was","were","been"], answer: 1 },
      { id: "dg2", text: "If the tests _____ passing, we would have merged the pull request.", options: ["are","were","had been","would be"], answer: 2 },
      { id: "dg3", text: "Neither the frontend nor the backend engineers _____ aware of the breaking change.", options: ["was","were","is","has been"], answer: 1 },
      { id: "dg4", text: "She recommended _____ the codebase before adding new features.", options: ["refactor","to refactor","refactoring","refactored"], answer: 2 },
      { id: "dg5", text: "It is critical that every pull request _____ reviewed by at least two engineers.", options: ["is","be","being","been"], answer: 1 },
      { id: "dg6", text: "The bug _____ to QA for verification after the fix was applied.", options: ["sent","was sent","has sent","is sending"], answer: 1 },
    ]},
    { id: "reading", title: "Part 2: Reading Comprehension", questions: [
      { id: "dr1", passage: "CI/CD pipelines automate the process of building, testing, and deploying code. Teams that adopt CI/CD report significantly reduced deployment times and fewer production incidents.", text: "What is a key benefit of CI/CD pipelines?", options: ["Increased manual testing requirements","Reduced deployment times and fewer incidents","More complex codebases","Higher infrastructure costs"], answer: 1 },
      { id: "dr2", passage: "A code review policy states: All pull requests must have at least two approvals before merging. Requests open for more than 5 business days without review must be escalated to the team lead.", text: "What happens to PRs open for more than 5 days without review?", options: ["They are automatically merged","They are closed","They must be escalated to the team lead","They require three approvals"], answer: 2 },
      { id: "dr3", passage: "Microservices architecture breaks an application into small, independently deployable services. While this increases deployment flexibility, it also introduces challenges in service discovery and inter-service communication.", text: "What challenge does microservices architecture introduce?", options: ["Reduced deployment flexibility","Simpler codebases","Challenges in service discovery and communication","Fewer moving parts"], answer: 2 },
      { id: "dr4", passage: "Technical debt refers to the implied cost of rework caused by choosing an easy short-term solution. Left unaddressed, technical debt compounds over time and slows future development.", text: "What happens to unaddressed technical debt?", options: ["It resolves itself","It compounds and slows development","It improves performance","It reduces deployment frequency"], answer: 1 },
      { id: "dr5", passage: "REST APIs use HTTP methods such as GET, POST, PUT, and DELETE. A GET request retrieves data, a POST request creates a resource, a PUT request updates it, and DELETE removes it.", text: "Which HTTP method is used to create a new resource?", options: ["GET","POST","PUT","DELETE"], answer: 1 },
      { id: "dr6", passage: "Agile sprints typically last 1–4 weeks. At the end of each sprint, the team holds a retrospective to discuss what went well, what could be improved, and what action items to carry forward.", text: "What is the purpose of a sprint retrospective?", options: ["To plan the next sprint's features","To discuss improvements and carry forward action items","To deploy code to production","To review the product backlog"], answer: 1 },
    ]},
    { id: "vocabulary", title: "Part 3: Technical Vocabulary", questions: [
      { id: "dv1t", text: "A _____ is a design pattern where a single instance of a class is shared across the entire application.", options: ["factory","singleton","observer","decorator"], answer: 1 },
      { id: "dv2t", text: "The process of converting an object into a format that can be stored or transmitted is called _____.", options: ["compilation","serialization","abstraction","polymorphism"], answer: 1 },
      { id: "dv3t", text: "In version control, a _____ is a copy of the repository that allows independent development without affecting the main codebase.", options: ["commit","merge","branch","tag"], answer: 2 },
      { id: "dv4t", text: "A _____ test verifies that individual units of code work correctly in isolation.", options: ["integration","end-to-end","unit","regression"], answer: 2 },
      { id: "dv5t", text: "_____ is the practice of gradually rolling out a feature to a small subset of users before a full release.", options: ["Hotfixing","Feature flagging","Canary deployment","Blue-green deployment"], answer: 2 },
      { id: "dv6t", text: "An API that follows _____ constraints is stateless, meaning each request contains all the information needed to process it.", options: ["SOAP","GraphQL","REST","gRPC"], answer: 2 },
    ]},
    { id: "error", title: "Part 4: Error Detection", questions: [
      { id: "de1", text: "Identify the error: 'The developer should of reviewed the documentation before submitting the pull request.'", options: ["The developer","should of reviewed","the documentation","before submitting"], answer: 1 },
      { id: "de2", text: "Identify the error: 'Each of the microservices have their own database schema.'", options: ["Each of the microservices","have their own","database schema","No error"], answer: 1 },
      { id: "de3", text: "Identify the error: 'The API endpoint returns a 404 error when the resource cannot be found.'", options: ["The API endpoint","returns a 404 error","when the resource cannot be found","No error"], answer: 3 },
      { id: "de4", text: "Identify the error: 'The team leaded the migration effort and completed it under budget.'", options: ["The team leaded","the migration effort","and completed it","under budget"], answer: 0 },
      { id: "de5", text: "Identify the error: 'Despite of the high complexity, the refactor was completed on schedule.'", options: ["Despite of","the high complexity","the refactor was","completed on schedule"], answer: 0 },
      { id: "de6", text: "Identify the error: 'He has been working on this codebase since three years and knows it well.'", options: ["He has been working","on this codebase","since three years","and knows it well"], answer: 2 },
    ]},
  ],
};

export function getLevel(pct) {
  if (pct >= 90) return "C2 — Mastery";
  if (pct >= 80) return "C1 — Advanced";
  if (pct >= 70) return "B2 — Upper Intermediate";
  if (pct >= 60) return "B1 — Intermediate";
  if (pct >= 45) return "A2 — Elementary";
  return "A1 — Beginner";
}

export function getRisk(sw, away) {
  if (sw >= 5 || away >= 120) return "HIGH";
  if (sw >= 2 || away >= 30) return "MEDIUM";
  return "LOW";
}

export function calcFinal(writtenPct, v1c, v1cnt, v2c, v2cnt) {
  const writtenScore = writtenPct * 0.8;
  if (v1c == null || v2c == null) return { writtenScore, voiceScore: null, final: null };
  const v1Score = ((v1c + v1cnt) / 20) * 10;
  const v2Score = ((v2c + v2cnt) / 20) * 10;
  const voiceScore = (v1Score + v2Score) / 2;
  return { writtenScore, voiceScore, final: Math.round(writtenScore + voiceScore) };
}
