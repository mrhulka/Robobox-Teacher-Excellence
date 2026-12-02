"use strict";
// Feedback form spec (from Robobox Teacher Visit & Feedback Form) + RAG config.
// Classic script: CONFIG is a global shared with the other scripts.
const CONFIG = {
    geofenceMeters: 200,
    overtimeGraceMin: 15, // signing out more than this many minutes after her out time asks why she worked late
    fenceBySchool: {}, // per-school radius, e.g. { s21: 300 }, where a campus needs more than geofenceMeters
    expectedStart: '08:00', // school reporting time; lateness is measured from here. Per-school if timings vary.
    opsSlaDays: 3, // ponytail: target days from request to fulfilment for the Operations KPI — confirm with Robobox.
    workDays: [1, 2, 3, 4, 5], // Mon–Fri (0 = Sunday). Saturdays are worked only when assigned (Saturday work). Days outside this are never counted as absent.
    ayStart: '2026-06-15',
    visitsFrom: '2026-11', // first month the 1-visit-per-school target is tracked; earlier months never ask for a reason // Monday of 'Week 1' when lesson plans are numbered by week — confirm the AY start.
    leaders: [
        { name: 'Parth', title: 'CEO', top: true, full: true, profiles: true, backup: true, posts: true },
        { name: 'Manish', title: 'Head, Teacher Network', top: true, full: true, posts: true },
        // Outsight team: Parth's full view, but no approvals or decisions.
        { name: 'Sajesh', title: 'Outsight team', top: false, full: true, profiles: true, tester: true, posts: true },
        { name: 'Yash', title: 'Outsight team', top: false, full: true, profiles: true },
    ],
    // Live project kits — from Robobox_Kits.xlsx, sheet 'ROBOBOX KIT'. [component, standard kit qty]
    kits: [
        { id: "CGA", name: "Crawler + Gear + Aarti", items: [
                ["P5", 8],
                ["P11", 4],
                ["CT2", 18],
                ["P7X11", 4],
                ["CT3", 14],
                ["CL2", 17],
                ["CH2", 10],
                ["TW1", 15],
                ["G60", 5],
                ["G20(+)", 6],
                ["G20(o)", 2],
                ["WHEEL", 4],
                ["SH60", 3],
                ["SH100", 2],
                ["SH170", 3],
                ["PU5X13", 2],
                ["RUBBER", 2],
                ["PC3", 2],
                ["P3(+)", 2],
                ["CT(1X2)", 2],
                ["P7", 3],
                ["PU5X7", 2],
                ["MOTOR", 1],
                ["BATTERY BOX", 1],
            ] },
        { id: "CBT", name: "Cars + Buddy + Tangram", items: [
                ["TW1", 8],
                ["CH2", 10],
                ["CT2", 14],
                ["CL2", 10],
                ["CT3", 10],
                ["P3", 4],
                ["P5", 5],
                ["P11", 2],
                ["WHEELS", 4],
                ["SUSPENSION", 2],
                ["STEERING", 1],
                ["SPOILER", 1],
                ["MUDGUARD", 2],
                ["SH60", 2],
                ["SH100", 2],
                ["REMOVER", 1],
                ["G20(o)", 1],
                ["G20(+)", 1],
                ["G60", 2],
                ["P7", 2],
                ["P5X7", 1],
                ["P7X11", 1],
                ["TANGRAM", 1],
            ] },
        { id: "RA", name: "RC + Amusement", items: [
                ["TW1", 40],
                ["CH2", 45],
                ["CT2", 70],
                ["CL2", 12],
                ["P3", 24],
                ["CT3", 65],
                ["P5", 25],
                ["P11", 30],
                ["G20(+)", 6],
                ["G20(o)", 6],
                ["G60", 4],
                ["WHEELS", 8],
                ["P7X11", 3],
                ["SH170", 2],
                ["SH60", 5],
                ["REMOVER", 1],
                ["P3C2", 4],
                ["P3(+)", 4],
                ["P7", 6],
                ["PU5X7", 1],
                ["PU5X13", 1],
                ["MOTOR", 2],
                ["BATTERY BOX", 1],
                ["TRANSMITTER", 1],
                ["RECIEVER", 1],
            ] },
        { id: "RK", name: "Robotics Kit", items: [
                ["Mercury Board", 1],
                ["Battery Box", 1],
                ["Ultrasonic Sensor", 1],
                ["Ultrasonic Holder", 1],
                ["Ir Sensor", 2],
                ["Servo sg90", 1],
                ["Jumper Wire FF", 15],
                ["Chasis", "1 Pair"],
                ["Bo Motors", 4],
                ["Wheel", 4],
                ["Screwdriver", 1],
                ["Mercury Cable", 1],
                ["Lithium ion Battery", 1],
            ] },
    ], // rows are [component, qty] tuples
    grades: ['Grade 1-2', 'Grade 3-4', 'Grade 5-6', 'Grade 7-8', 'Grade 9-10', 'Mixed batch'],
    modules: ['Intro to Robotics', 'Electronics & Circuits', 'Coding Basics', 'Sensors & Automation', 'AI & ML Basics', 'Project Build'],
    ratingScale: [
        { v: 1, label: 'Significantly below expectation' },
        { v: 2, label: 'Partially meets expectation' },
        { v: 3, label: 'Meets expected standard' },
        { v: 4, label: 'Strong' },
        { v: 5, label: 'Excellent' },
    ],
    pillars: [
        { id: 'A', name: 'Academic & Syllabus', q: [
                ['A1', 'Teacher is prepared and understands the lesson topic.'],
                ['A2', 'The class follows the prescribed syllabus/module.'],
                ['A3', 'The key learning objective is covered.'],
                ['A4', 'Concepts are explained correctly and clearly.'],
                ['A5', 'Teacher checks whether students understand (questions, recap, short assessment).'],
                ['A6', 'Students can explain the key idea they learnt.'],
                ['A7', 'Lesson is completed as planned, or any change is handled appropriately.'],
            ] },
        { id: 'B', name: 'Practical Learning', q: [
                ['P1', 'Required kits and materials are ready before the activity.'],
                ['P2', 'Teacher demonstrates the activity/process when needed.'],
                ['P3', 'Students get meaningful hands-on time.'],
                ['P4', 'Students participate actively in the practical activity.'],
                ['P5', 'Students can explain or demonstrate what they built/did.'],
                ['P6', 'Teacher helps students troubleshoot without taking over the task.'],
                ['P7', 'Safety instructions are followed during the activity.'],
            ] },
        { id: 'C', name: 'Overall Experience', q: [
                ['O1', 'Teacher manages the classroom respectfully and effectively.'],
                ['O2', 'Teacher encourages questions and curiosity.'],
                ['O3', 'Teacher is punctual and professionally presented.'],
                ['O4', 'Teacher communicates professionally with school staff.'],
                ['O5', 'Teacher responds constructively to feedback and support.'],
                ['O6', 'Overall, how well did the class meet the Robobox standard?'],
            ] },
    ],
    critical: [
        ['N1', 'Correct module being taught', ['Yes', 'No', 'N/A']],
        ['N2', 'Learning objective covered', ['Yes', 'No', 'N/A']],
        ['N3', 'Hands-on activity conducted where required', ['Yes', 'No', 'N/A']],
        ['N4', 'Students actively participated', ['Yes', 'No', 'N/A']],
        ['N5', 'Correct technical process followed', ['Yes', 'No', 'N/A']],
        ['N6', 'Class ended with recap / assessment', ['Yes', 'No', 'N/A']],
        ['N7', 'No major deviation from prescribed curriculum', ['Yes', 'No']],
        ['N8', 'No major classroom management issue', ['Yes', 'No']],
        ['N9', 'Safety concern observed?', ['Yes', 'No']],
    ], // rows are [id, label, options] tuples
    judgement: {
        independence: ['Yes — independently', 'Yes — with some support', 'No — intervention needed'],
        improvement: ['No immediate action', 'Academic/syllabus support', 'Practical/technical training', 'Classroom management', 'Student engagement', 'School communication', 'Safety follow-up', 'Other'],
        action: ['No action — continue normal monitoring', 'Share positive practice', 'Coaching by coordinator', 'Technical refresher', 'Academic/syllabus support', 'Follow-up classroom observation', 'Immediate escalation', 'Other'],
    },
    rag: { green: 'Green — on track', amber: 'Amber — coaching/support needed', red: 'Red — urgent or repeated/significant concern' },
    leaveTypes: ['Casual', 'Sick', 'Earned', 'Unpaid'],
    eventTypes: ['Exhibition', 'PTA meeting', 'Exams', 'Annual day', 'Sports day', 'School holiday', 'Workshop', 'Other'],
};
// Test accounts (keep in step with TEST_ACCOUNTS in api.php). Sajesh signs in as each to see what that role sees.
// They get their own school, so no real coordinator's schools or teachers move. Password = the name, as for everyone.
// Test accounts use simulated GPS (always "at the school"), and the test teachers get their own lesson schedule.
const TEST_NAMES = ['Test Teacher', 'Test Teacher 2', 'Test Coordinator', 'Test Operations', 'Test Leader'];
CONFIG.leaders.push({ name: 'Test Leader', title: 'Leadership (test)', top: true, full: true, profiles: true, posts: true });
SEED.moderators.push('Test Coordinator');
SEED.schools.push({ id: 'test', name: 'ROBOBOX TEST SCHOOL', mod: 'Test Coordinator', mapLink: '', locNote: 'Test only', lat: 19.0760, lng: 72.8777, teachers: [] }, { id: 'test2', name: 'ROBOBOX TEST SCHOOL 2', mod: 'Test Coordinator', mapLink: '', locNote: 'Test only', lat: 19.0822, lng: 72.8851, teachers: [] });
SEED.teachers.push({ name: 'Test Teacher', mod: 'Test Coordinator', schools: ['test'], grades: ['Grade 3', 'Grade 4'] }, { name: 'Test Teacher 2', mod: 'Test Coordinator', schools: ['test2', 'test'], grades: ['Grade 5'] });
