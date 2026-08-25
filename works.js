/* Interview-defensible work catalog. No invented metrics. */
(function (global) {
  "use strict";
  var WORKS = {
    s2: { chapter: "mech", title: "Design of Propeller using S2 Glass Fiber Reinforced Aluminum Composite", did: "Design of Propeller using S2 Glass Fiber Reinforced Aluminum Composite. NIT Rourkela, July 27-29 2018.", stack: "S2 glass fiber, aluminum composite" },
    bagasse: { chapter: "mech", title: "Analysis on Tribological Behavior of Sugarcane Bagasse Ash Reinforced AA6063 Composite", did: "Analysis on Tribological Behavior of Sugarcane Bagasse Ash Reinforced AA6063 Composite. Same conference, NIT Rourkela, July 27-29 2018. The publication title is AA6063.", stack: "AA6063, sugarcane bagasse ash, tribology" },
    cghb: { chapter: "tcs", title: "CGHB Sales Cloud", did: "Supported Sales Cloud on Cigna Global Health Benefits. Account, Contact, Lead, Opportunity, Quote. Data Loader, Workbench, sandbox tests.", stack: "Sales Cloud" },
    trucare: { chapter: "tcs", title: "TruCare", did: "Production support for IFP care-management.", stack: "TruCare, IFP" },
    ccms: { chapter: "tcs", title: "CCMS", did: "Production support for IFP. CCMS (CareEnhance).", stack: "CCMS, IFP" },
    icms: { chapter: "tcs", title: "ICMS", did: "Production support for IFP. Troubleshot and administered.", stack: "ICMS, IFP" },
    l2: { chapter: "tcs", title: "L2 production", did: "System Engineer, TCS / Cigna, Hyderabad, August 2019 to July 2023. ServiceNow tickets, batch watches, SOAP interface errors. Troubleshot.", stack: "L2 production support" },
    iui: { chapter: "ds", title: "IUI MS", did: "Indiana University Indianapolis, M.S. Applied Data Science, May 2025, GPA 3.9/4.0.", stack: "Applied Data Science", metric: "GPA 3.9 / 4.0" },
    gra: { chapter: "ds", title: "GRA NLP", did: "Graduate Research Assistant, Multicultural Identification NLP. GRA, August 2023 to May 2025. Separate from the TA role.", stack: "NLP" },
    ta: { chapter: "ds", title: "TA PM", did: "Teaching Assistant, Project Management. TA, August 2023 to May 2025. Separate from the GRA role.", stack: "Project Management" },
    python: { chapter: "ds", title: "Python", did: "Python on the M.S. Applied Data Science path, including GRA work.", stack: "Python" },
    sql: { chapter: "ds", title: "SQL", did: "SQL as method, including the Electric Vehicle Swap Rental Service Database.", stack: "SQL" },
    php: { chapter: "ds", title: "PHP", did: "PHP only on the Electric Vehicle Swap Rental Service Database (SQL + phpMyAdmin).", stack: "PHP, phpMyAdmin" },
    matter: { chapter: "oag", title: "Matter Management", did: "AdvoLogix Matter Management on the legal org. About 450 users, mostly Force.com app licenses.", stack: "AdvoLogix, Salesforce", metric: "~450 Force.com app licenses" },
    advologix: { chapter: "oag", title: "Matter Management", did: "AdvoLogix Matter Management in the legal org. About 450 users, mostly Force.com app licenses.", stack: "AdvoLogix, Force.com app licenses", metric: "~450 users" },
    "matter-transfer": { chapter: "oag", title: "Matter transfer", did: "ContentDocumentLink was not publishing into the library. Pointed files at a Content Distribution link so any department can complete the transfer. Blocked about 1.5 years.", stack: "Flow, ContentDocumentLink, Content Distribution", metric: "1.5 years blocked" },
    atg: { chapter: "oag", title: "ATG Kanban", did: "Separate from matter transfer. Custom Tracker / Iteration objects, a time tracker, and an LWC Kanban. Estimated 10-15 hours per week.", stack: "Custom objects, LWC Kanban", metric: "10-15 hrs / week" },
    "address-history": { chapter: "oag", title: "Address History", did: "Address history work in Flow on confidential Matters. Apex only when the record model needs it.", stack: "Salesforce Flow" },
    premerger: { chapter: "oag", title: "Pre-Merger Notice Portal", did: "Pre-Merger Notice Portal on Experience Cloud.", stack: "Experience Cloud" },
    "formstack-restore": { chapter: "oag", title: "Formstack restore", did: "Recovered files into Salesforce Files with batch and queueable Apex. SAMPLE overlay stripped with OpenCV, NumPy, and PyMuPDF.", stack: "Salesforce Files, batch / queueable Apex, OpenCV, NumPy, PyMuPDF" },
    apex: { chapter: "oag", title: "Apex / LWC / Trigger", did: "Apex, Lightning Web Components, and triggers when the record model needs it. Matter transfer and ATG are their own stories.", stack: "Apex, LWC, Trigger" },
    agentforce: { chapter: "oag", title: "Agentforce", did: "Last. Co-built with the lead. Unclaimed Property Division claims. Topics, conversation path, and Salesforce write-back.", stack: "Agentforce, co-built" }
  };
  var ORDER = ["s2","bagasse","cghb","trucare","ccms","icms","l2","iui","gra","ta","python","sql","php","matter-transfer","matter","atg","formstack-restore","premerger","address-history","apex","agentforce"];
  var CHAPTER = { mech: "Mechanical", tcs: "TCS / Cigna", ds: "Data", oag: "OAG" };
  global.WorkCatalog = { WORKS: WORKS, ORDER: ORDER, CHAPTER: CHAPTER };
})(window);
